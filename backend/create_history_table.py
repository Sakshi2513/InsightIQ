from sqlalchemy import text

from app.core.database import engine

with engine.connect() as conn:

    conn.execute(
        text("""
        CREATE TABLE IF NOT EXISTS query_history (

            id SERIAL PRIMARY KEY,

            question TEXT,

            sql_query TEXT,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        )
        """)
    )

    conn.commit()

print("✅ query_history table created")