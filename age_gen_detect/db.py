import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

# ----------------------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / 'predictions.db'


def get_db_path():
    """Resolve the SQLite path from the environment or next to this script."""
    configured_path = os.environ.get('DEMOGALX_DB_PATH')
    if configured_path:
        return Path(configured_path).expanduser().resolve()
    return DEFAULT_DB_PATH


def get_db_connection():
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(db_path, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute('PRAGMA journal_mode=WAL')
    connection.execute('PRAGMA busy_timeout=5000')
    return connection


@contextmanager
def db_connection():
    """Yield a connection and always close it, even when a query fails."""
    connection = get_db_connection()
    try:
        yield connection
    finally:
        connection.close()


def init_db():
    """Create the tables needed by the API and detector, migrating older DBs."""
    with db_connection() as connection:
        connection.execute(
            '''
            CREATE TABLE IF NOT EXISTS predictions (
                gender TEXT NOT NULL,
                age INTEGER NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            '''
        )

        prediction_columns = {
            row['name'] for row in connection.execute('PRAGMA table_info(predictions)').fetchall()
        }

        if 'created_at' not in prediction_columns:
            # SQLite cannot add a column with a non-constant default, so add it
            # as nullable and backfill existing rows once.
            connection.execute('ALTER TABLE predictions ADD COLUMN created_at TEXT')
            connection.execute(
                "UPDATE predictions SET created_at = datetime('now') WHERE created_at IS NULL"
            )

        connection.execute(
            'CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions (created_at)'
        )

        connection.execute(
            '''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL COLLATE NOCASE UNIQUE,
                display_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            '''
        )
        connection.commit()
