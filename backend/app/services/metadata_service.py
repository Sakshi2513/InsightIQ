import json

from sqlalchemy import text

from app.core.database import engine
from app.services.analytics_resolver import parse_columns_json


def get_latest_dataset():

    with engine.connect() as conn:

        row = conn.execute(
            text("""
            SELECT *
            FROM datasets
            ORDER BY created_at DESC
            LIMIT 1
            """)
        ).mappings().first()

    if not row:
        return None

    raw_columns = json.loads(row["columns_json"])
    column_meta = parse_columns_json(raw_columns)
    column_names = [column.name for column in column_meta]

    return {
        "table_name": row["table_name"],
        "columns": column_names,
        "column_meta": column_meta,
    }