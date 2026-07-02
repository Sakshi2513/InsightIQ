from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine

router = APIRouter()


@router.get("/summary")
def get_summary():

    with engine.connect() as conn:

        latest_dataset = conn.execute(
            text("""
            SELECT table_name
            FROM datasets
            ORDER BY created_at DESC
            LIMIT 1
            """)
        ).scalar()

        if not latest_dataset:

            return {
                "error": "No dataset uploaded"
            }

        row_count = conn.execute(
            text(f'''
            SELECT COUNT(*)
            FROM {latest_dataset}
            ''')
        ).scalar()

        columns = conn.execute(
            text(f"""
            SELECT column_name, data_type
            FROM information_schema.columns
            WHERE table_name = '{latest_dataset}'
            """)
        ).fetchall()

    numeric_types = [
        "integer",
        "bigint",
        "smallint",
        "numeric",
        "double precision",
        "real"
    ]

    numeric_columns = 0
    categorical_columns = 0

    for column in columns:

        if column[1] in numeric_types:
            numeric_columns += 1
        else:
            categorical_columns += 1

    return {
        "table_name": latest_dataset,
        "row_count": row_count,
        "column_count": len(columns),
        "numeric_columns": numeric_columns,
        "categorical_columns": categorical_columns
    }