import json

from sqlalchemy import text
from app.core.database import engine


def register_dataset(
    dataset_name,
    table_name,
    columns,
    row_count
):

    query = text("""
        INSERT INTO datasets
        (
            dataset_name,
            table_name,
            columns_json,
            row_count
        )
        VALUES
        (
            :dataset_name,
            :table_name,
            :columns_json,
            :row_count
        )
    """)

    with engine.begin() as conn:

        conn.execute(
            query,
            {
                "dataset_name": dataset_name,
                "table_name": table_name,
                "columns_json": json.dumps(columns),
                "row_count": row_count
            }
        )