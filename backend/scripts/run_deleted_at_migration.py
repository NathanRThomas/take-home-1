"""Run the deleted_at migration SQL script."""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from app.database import engine


def main():
    script_path = os.path.join(os.path.dirname(__file__), "migrate_add_deleted_at.sql")
    with open(script_path) as f:
        sql = f.read()

    statements = [s.strip() for s in sql.split(";") if s.strip()]
    with engine.connect() as conn:
        for stmt in statements:
            conn.execute(text(stmt))
        conn.commit()

    print("deleted_at migration complete.")


if __name__ == "__main__":
    main()
