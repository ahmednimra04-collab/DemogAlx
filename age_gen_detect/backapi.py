import logging
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from functools import wraps

from flask import Flask, jsonify, request, session
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash

from db import db_connection, init_db

# ----------------------------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def load_secret_key():
    secret_key = os.environ.get('DEMOGALX_SECRET_KEY')
    if secret_key:
        return secret_key

    logger.warning(
        'DEMOGALX_SECRET_KEY is not set; using an ephemeral key. '
        'Set it in production so sessions survive restarts.'
    )
    return secrets.token_hex(32)


def load_cors_origins():
    configured = os.environ.get(
        'DEMOGALX_CORS_ORIGINS',
        'http://localhost:3030,http://127.0.0.1:3030',
    )
    return [origin.strip() for origin in configured.split(',') if origin.strip()]


app = Flask(__name__)
app.config.update(
    SECRET_KEY=load_secret_key(),
    SESSION_COOKIE_NAME='demogalx_session',
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Lax',
    SESSION_COOKIE_SECURE=os.environ.get('DEMOGALX_COOKIE_SECURE', '0').lower()
    in {'1', 'true', 'yes', 'on'},
    PERMANENT_SESSION_LIFETIME=timedelta(days=7),
    SESSION_REFRESH_EACH_REQUEST=True,
)

CORS(app, origins=load_cors_origins(), supports_credentials=True)

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    default_limits=[],
    storage_uri=os.environ.get('DEMOGALX_RATELIMIT_STORAGE_URI', 'memory://'),
)

DATE_ONLY_PATTERN = re.compile(r'^\d{4}-\d{2}-\d{2}$')

init_db()

# ----------------------------------------------------------------------


def serialize_user(row):
    return {
        'id': row['id'],
        'email': row['email'],
        'displayName': row['display_name'],
    }


def load_session_user():
    user_id = session.get('user_id')
    if not user_id:
        return None

    with db_connection() as connection:
        user = connection.execute(
            'SELECT id, email, display_name FROM users WHERE id = ?',
            (user_id,),
        ).fetchone()

    if user is None:
        session.clear()
        return None

    return user


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        user = load_session_user()
        if user is None:
            return jsonify(error='Authentication required'), 401
        return view(user, *args, **kwargs)

    return wrapped


def parse_filter_timestamp(raw_value, *, end_of_day, field_name):
    value = raw_value.strip()
    if not value:
        raise ValueError(f'The "{field_name}" filter must not be empty')

    normalized = value[:-1] + '+00:00' if value.endswith('Z') else value
    is_date_only = bool(DATE_ONLY_PATTERN.match(value))

    try:
        parsed = datetime.fromisoformat(normalized)
    except ValueError as error:
        raise ValueError(
            f'Invalid "{field_name}" filter; use ISO 8601 (YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS)'
        ) from error

    if parsed.tzinfo is not None:
        parsed = parsed.astimezone(timezone.utc).replace(tzinfo=None)

    if is_date_only and end_of_day:
        parsed = parsed.replace(hour=23, minute=59, second=59)

    return parsed.strftime('%Y-%m-%d %H:%M:%S')


# ----------------------------------------------------------------------


@app.errorhandler(HTTPException)
def handle_http_exception(error):
    return jsonify(error=error.description), error.code


@app.errorhandler(429)
def handle_rate_limit(_error):
    return jsonify(error='Too many login attempts. Please try again later.'), 429


@app.errorhandler(500)
def handle_internal_error(error):
    logger.exception('Unhandled server error: %s', error)
    return jsonify(error='Internal server error'), 500


# ----------------------------------------------------------------------


@app.route('/api/auth/login', methods=['POST'])
@limiter.limit('5 per minute')
def login():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error='Email and password are required'), 400

    email = str(payload.get('email') or '').strip().lower()
    password = payload.get('password')

    if not email or not isinstance(password, str) or not password:
        return jsonify(error='Email and password are required'), 400

    with db_connection() as connection:
        user = connection.execute(
            'SELECT id, email, display_name, password_hash FROM users WHERE email = ?',
            (email,),
        ).fetchone()

    if user is None or not check_password_hash(user['password_hash'], password):
        return jsonify(error='Invalid email or password'), 401

    session.clear()
    session.permanent = True
    session['user_id'] = user['id']

    return jsonify(user=serialize_user(user))


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify(message='Logged out')


@app.route('/api/auth/me', methods=['GET'])
def current_user():
    user = load_session_user()
    if user is None:
        return jsonify(error='Authentication required'), 401
    return jsonify(user=serialize_user(user))


@app.route('/api/predictions/aggregated', methods=['GET'])
@login_required
def get_aggregated_predictions(_user):
    from_filter = (request.args.get('from') or '').strip()
    to_filter = (request.args.get('to') or '').strip()

    where_clauses = []
    query_params = []

    try:
        if from_filter:
            from_timestamp = parse_filter_timestamp(
                from_filter, end_of_day=False, field_name='from'
            )
        else:
            from_timestamp = None

        if to_filter:
            to_timestamp = parse_filter_timestamp(to_filter, end_of_day=True, field_name='to')
        else:
            to_timestamp = None
    except ValueError as error:
        return jsonify(error=str(error)), 400

    if from_timestamp and to_timestamp and from_timestamp > to_timestamp:
        return jsonify(error='The "from" filter must be before or equal to the "to" filter'), 400

    if from_timestamp:
        where_clauses.append('created_at >= ?')
        query_params.append(from_timestamp)

    if to_timestamp:
        where_clauses.append('created_at <= ?')
        query_params.append(to_timestamp)

    where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ''

    query = f'''
        SELECT
            gender,
            CASE
                WHEN age IS NULL THEN NULL
                WHEN age <= 10 THEN '0-10'
                WHEN age <= 20 THEN '11-20'
                WHEN age <= 30 THEN '21-30'
                WHEN age <= 40 THEN '31-40'
                WHEN age <= 50 THEN '41-50'
                WHEN age <= 60 THEN '51-60'
                ELSE '61+'
            END AS age_range,
            COUNT(*) AS count
        FROM predictions
        {where_sql}
        GROUP BY gender, age_range
    '''

    with db_connection() as connection:
        rows = connection.execute(query, query_params).fetchall()

    aggregated_predictions = {}
    for row in rows:
        if row['age_range'] is None:
            continue
        aggregated_predictions.setdefault(row['gender'], {})[row['age_range']] = row['count']

    return jsonify(aggregated_predictions)


if __name__ == '__main__':
    debug_enabled = os.environ.get('FLASK_DEBUG', '').strip().lower() in {'1', 'true', 'yes', 'on'}
    app.run(
        host=os.environ.get('DEMOGALX_HOST', '127.0.0.1'),
        port=int(os.environ.get('DEMOGALX_PORT', '5000')),
        debug=debug_enabled,
    )
