import cv2
import numpy as np
from tensorflow.keras.models import load_model
from collections import deque
import sqlite3
import time
import os

# Load model from the project root directory (one level up from this script)
script_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(script_dir, '..', 'age_gender_detection_model.h5')
model = load_model(model_path)

gender_labels = {0: 'Male', 1: 'Female'}

age_predictions = deque(maxlen=100)
gender_predictions = deque(maxlen=100)

face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

conn = sqlite3.connect('predictions.db')
cursor = conn.cursor()


cursor.execute('''CREATE TABLE IF NOT EXISTS predictions
                  (gender TEXT, age INTEGER)''')
conn.commit()


threshold_seconds = 10
previous_detection_time = None

def preprocess_image(image):
    resized_image = cv2.resize(image, (128, 128))
    gray_image = cv2.cvtColor(resized_image, cv2.COLOR_BGR2GRAY)
    normalized_image = gray_image / 255.0
    processed_image = normalized_image.reshape(1, 128, 128, 1)
    return processed_image

def predict_age_and_gender(image):
    processed_image = preprocess_image(image)
    pred_gender, pred_age = model.predict(processed_image)
    gender_label = gender_labels[int(round(pred_gender[0][0]))]
    age_prediction = pred_age[0][0]
    return gender_label, age_prediction

def get_smoothed_predictions(predictions, new_prediction):
    predictions.append(new_prediction)
    smoothed_prediction = max(set(predictions), key=predictions.count) 
    return smoothed_prediction

cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()
    if not ret:
        break

    gray_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray_frame, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))

    for (x, y, w, h) in faces:
        face = frame[y:y+h, x:x+w]

        gender, age = predict_age_and_gender(face)

        smoothed_gender = get_smoothed_predictions(gender_predictions, gender)
        smoothed_age = get_smoothed_predictions(age_predictions, int(round(age)))

        cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)
        cv2.putText(frame, f'Gender: {smoothed_gender}, Age: {smoothed_age}', (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (36, 255, 12), 2)

        current_time = time.time()
        if previous_detection_time is None or current_time - previous_detection_time >= threshold_seconds:
            cursor.execute("INSERT INTO predictions (gender, age) VALUES (?, ?)", (smoothed_gender, smoothed_age))
            conn.commit()
            previous_detection_time = current_time

    cv2.imshow('Age and Gender Detection', frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

conn.close()