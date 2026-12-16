"""
Seed the DemogAlx admin account.

Usage:
    python seed_users.py

Credentials default to the demo account and can be overridden with:
    DEMOGALX_ADMIN_EMAIL, DEMOGALX_ADMIN_PASSWORD, DEMOGALX_ADMIN_NAME
"""

import os
import re

from werkzeug.security import generate_password_hash

from db import db_connection, init_db

# ----------------------------------------------------------------------

DEFAULT_ADMIN_EMAIL = 'admin@demogalx.local'
DEFAULT_ADMIN_PASSWORD = 'DemogAlx#2026'
DEFAULT_ADMIN_NAME = 'Admin'

EMAIL_PATTERN = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')


def seed_user(email, password, display_name):
    normalized_email = (email or '').strip().lower()
    normalized_name = (display_name or '').strip() or DEFAULT_ADMIN_NAME

    if not EMAIL_PATTERN.match(normalized_email):
        raise ValueError('DEMOGALX_ADMIN_EMAIL must be a valid email address')
    if not password:
        raise ValueError('DEMOGALX_ADMIN_PASSWORD must not be empty')

    password_hash = generate_password_hash(password)
    init_db()

    with db_connection() as connection:
        connection.execute(
            '''
            INSERT INTO users (email, display_name, password_hash)
            VALUES (?, ?, ?)
            ON CONFLICT(email) DO UPDATE SET
                display_name = excluded.display_name,
                password_hash = excluded.password_hash
            ''',
            (normalized_email, normalized_name, password_hash),
        )
        connection.commit()

    return normalized_email, normalized_name


def main():
    email = os.environ.get('DEMOGALX_ADMIN_EMAIL', DEFAULT_ADMIN_EMAIL)
    password = os.environ.get('DEMOGALX_ADMIN_PASSWORD', DEFAULT_ADMIN_PASSWORD)
    display_name = os.environ.get('DEMOGALX_ADMIN_NAME', DEFAULT_ADMIN_NAME)

    normalized_email, normalized_name = seed_user(email, password, display_name)
    print(f'Seeded DemogAlx user: {normalized_email} ({normalized_name})')

    if password == DEFAULT_ADMIN_PASSWORD:
        print('Using the default demo password. Set DEMOGALX_ADMIN_PASSWORD to change it.')


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        raise SystemExit(f'Could not seed user: {error}') from error
