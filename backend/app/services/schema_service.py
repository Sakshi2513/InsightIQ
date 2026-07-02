from sqlalchemy import text

from app.core.database import engine


def get_columns(table_name):

    query = text(f"""
    SELECT column_name
    FROM information_schema.columns
    WHERE table_name = '{table_name}'
    """)

    with engine.connect() as conn:

        result = conn.execute(query)

        return [row[0] for row in result.fetchall()]