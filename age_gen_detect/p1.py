import math
import os
import sys
import time
from collections import Counter, deque
from statistics import median

import cv2
import numpy as np
from tensorflow.keras.models import load_model

from db import get_db_connection, init_db

# ----------------------------------------------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.environ.get(
    'DEMOGALX_MODEL_PATH',
    os.path.join(BASE_DIR, '..', 'age_gender_detection_model.h5'),
)

GENDER_LABELS = {0: 'Male', 1: 'Female'}
INPUT_SIZE = (128, 128)
SMOOTHING_WINDOW = 100
INFERENCE_INTERVAL_SECONDS = 0.5
WRITE_INTERVAL_SECONDS = 10
MIN_FACE_SIZE = (30, 30)
TRACK_MATCH_FACTOR = 0.9
MIN_TRACK_DISTANCE = 60.0
RECONNECT_ATTEMPTS = 5
RECONNECT_DELAY_SECONDS = 0.5
MAX_RECONNECT_CYCLES = 10
STABLE_FRAMES_BEFORE_RESET = 100


def preprocess_image(image):
    """Convert a BGR face crop into the model's float32 grayscale input."""
    if image is None or image.size == 0:
        raise ValueError('Cannot preprocess an empty face crop')

    if image.ndim == 3:
        gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray_image = image

    resized_image = cv2.resize(gray_image, INPUT_SIZE)
    normalized_image = resized_image.astype(np.float32) / 255.0
    return normalized_image.reshape(1, 128, 128, 1)


def predict_age_and_gender(model, image):
    processed_image = preprocess_image(image)
    pred_gender, pred_age = model([processed_image], training=False)

    gender_score = float(np.asarray(pred_gender, dtype=np.float32).reshape(-1)[0])
    age_prediction = float(np.asarray(pred_age, dtype=np.float32).reshape(-1)[0])

    gender_label = GENDER_LABELS[int(round(gender_score))]
    age = int(np.clip(round(age_prediction), 0, 120))
    return gender_label, age


def create_track(center, frame_index):
    return {
        'center': center,
        'last_seen': frame_index,
        'last_inference': None,
        'genders': deque(maxlen=SMOOTHING_WINDOW),
        'ages': deque(maxlen=SMOOTHING_WINDOW),
        'gender': None,
        'age': None,
    }


def find_track(tracks, center, face_size, frame_index):
    """Find the nearest unmatched track for a face in the current frame."""
    match_threshold = max(MIN_TRACK_DISTANCE, TRACK_MATCH_FACTOR * face_size)
    best_track = None
    best_distance = None

    for track in tracks:
        if track['last_seen'] == frame_index:
            continue

        distance = math.hypot(center[0] - track['center'][0], center[1] - track['center'][1])
        if distance <= match_threshold and (best_distance is None or distance < best_distance):
            best_track = track
            best_distance = distance

    return best_track


def update_smoothed_prediction(track, gender, age):
    track['genders'].append(gender)
    track['ages'].append(age)
    track['gender'] = Counter(track['genders']).most_common(1)[0][0]
    track['age'] = max(0, int(round(float(median(track['ages'])))))


def get_camera_backends():
    configured = os.environ.get('DEMOGALX_CAMERA_BACKEND', '').strip().lower()
    backend_options = {
        'any': cv2.CAP_ANY,
        'dshow': getattr(cv2, 'CAP_DSHOW', cv2.CAP_ANY),
        'msmf': getattr(cv2, 'CAP_MSMF', cv2.CAP_ANY),
        'v4l2': getattr(cv2, 'CAP_V4L2', cv2.CAP_ANY),
    }

    if configured:
        return [backend_options.get(configured, cv2.CAP_ANY)]

    # DirectShow is more tolerant of MSMF stream drops on Windows.
    if os.name == 'nt':
        return [getattr(cv2, 'CAP_DSHOW', cv2.CAP_ANY), cv2.CAP_ANY]
    return [cv2.CAP_ANY]


def open_camera(camera_index):
    for backend in get_camera_backends():
        cap = cv2.VideoCapture(camera_index, backend)
        if cap.isOpened():
            for _ in range(3):
                ret, frame = cap.read()
                if ret and frame is not None:
                    return cap
                time.sleep(0.05)
        cap.release()
    return None


def run_detector():
    model_path = os.path.abspath(MODEL_PATH)
    if not os.path.exists(model_path):
        print(f'Error: model file not found at {model_path}', file=sys.stderr)
        return 1

    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    )
    if face_cascade.empty():
        print('Error: OpenCV could not load the face detection cascade.', file=sys.stderr)
        return 1

    init_db()
    model = load_model(model_path, compile=False)

    camera_index = int(os.environ.get('DEMOGALX_CAMERA_INDEX', '0'))
    cap = None
    connection = None
    window_created = False

    try:
        cap = open_camera(camera_index)
        if cap is None:
            print(
                f'Error: could not open webcam at index {camera_index}. '
                'Check that a camera is connected and not in use by another app.',
                file=sys.stderr,
            )
            return 1

        connection = get_db_connection()
        tracks = []
        frame_index = 0
        last_log_time = None
        reconnect_cycles = 0
        frames_since_reconnect = 0

        while True:
            ret, frame = cap.read()
            if not ret or frame is None:
                cap.release()
                cap = None

                if reconnect_cycles >= MAX_RECONNECT_CYCLES:
                    print(
                        'Warning: the webcam stream ended unexpectedly and could not be '
                        'reconnected. Check that the camera is still connected and not in '
                        'use by another app.',
                        file=sys.stderr,
                    )
                    break

                for _attempt in range(RECONNECT_ATTEMPTS):
                    time.sleep(RECONNECT_DELAY_SECONDS)
                    cap = open_camera(camera_index)
                    if cap is not None:
                        break

                if cap is None:
                    print(
                        'Warning: the webcam stream ended unexpectedly and could not be '
                        'reconnected. Check that the camera is still connected and not in '
                        'use by another app.',
                        file=sys.stderr,
                    )
                    break

                reconnect_cycles += 1
                frames_since_reconnect = 0
                print('Warning: webcam stream interrupted; reconnected.', file=sys.stderr)
                continue

            frames_since_reconnect += 1
            if frames_since_reconnect >= STABLE_FRAMES_BEFORE_RESET:
                reconnect_cycles = 0

            gray_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(
                gray_frame,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=MIN_FACE_SIZE,
            )

            for (x, y, w, h) in faces:
                face = frame[y : y + h, x : x + w]
                center = (x + (w / 2.0), y + (h / 2.0))
                track = find_track(tracks, center, max(w, h), frame_index)

                if track is None:
                    track = create_track(center, frame_index)
                    tracks.append(track)
                else:
                    track['center'] = center
                    track['last_seen'] = frame_index

                now = time.monotonic()
                should_infer = (
                    track['last_inference'] is None
                    or now - track['last_inference'] >= INFERENCE_INTERVAL_SECONDS
                )

                if should_infer:
                    try:
                        gender, age = predict_age_and_gender(model, face)
                    except (cv2.error, ValueError) as error:
                        print(f'Warning: skipping a face frame: {error}', file=sys.stderr)
                        track['last_seen'] = frame_index
                        continue

                    update_smoothed_prediction(track, gender, age)
                    track['last_inference'] = now

                cv2.rectangle(frame, (x, y), (x + w, y + h), (216, 40, 84), 2)
                cv2.putText(
                    frame,
                    f'{track["gender"]}, age {track["age"]}',
                    (x, max(20, y - 10)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.75,
                    (36, 179, 34),
                    2,
                )

                if last_log_time is None or now - last_log_time >= WRITE_INTERVAL_SECONDS:
                    connection.execute(
                        '''
                        INSERT INTO predictions (gender, age, created_at)
                        VALUES (?, ?, CURRENT_TIMESTAMP)
                        ''',
                        (track['gender'], track['age']),
                    )
                    connection.commit()
                    last_log_time = now

            # Drop tracks that were not seen this frame. This resets smoothing
            # after the face leaves, and also clears all buffers on no-face frames.
            tracks = [track for track in tracks if track['last_seen'] == frame_index]

            if not window_created:
                window_created = True

            cv2.imshow('DemogAlx - Age and Gender Detection', frame)

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

            frame_index += 1

        return 0
    finally:
        if connection is not None:
            connection.close()
        if cap is not None:
            cap.release()
        if window_created:
            try:
                cv2.destroyAllWindows()
            except cv2.error:
                pass


if __name__ == '__main__':
    sys.exit(run_detector())
