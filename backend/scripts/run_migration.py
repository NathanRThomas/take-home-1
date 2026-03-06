"""Run the UUID migration SQL script against the database."""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from app.database import engine


def main():
    script_path = os.path.join(os.path.dirname(__file__), "migrate_to_uuid.sql")
    with open(script_path) as f:
        sql = f.read()

    # Execute each statement (SQLAlchemy executes one at a time)
    statements = [s.strip() for s in sql.split(";") if s.strip()]
    with engine.connect() as conn:
        for stmt in statements:
            conn.execute(text(stmt))
        conn.commit()

    print("Migration complete. Run: python scripts/seed_data.py")


if __name__ == "__main__":
    main()
