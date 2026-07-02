from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine

router = APIRouter()


@router.get("/profile")
def profile_dataset():

    with engine.connect() as conn:

        table_name = conn.execute(
            text("""
            SELECT table_name
            FROM datasets
            ORDER BY created_at DESC
            LIMIT 1
            """)
        ).scalar()

        if not table_name:
            return {
                "error": "No dataset uploaded"
            }

        row_count = conn.execute(
            text(f'''
            SELECT COUNT(*)
            FROM {table_name}
            ''')
        ).scalar()

        columns = conn.execute(
            text(f"""
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name='{table_name}'
            """)
        ).fetchall()

    return {
        "table_name": table_name,
        "row_count": row_count,
        "column_count": len(columns),
        "columns": [c[0] for c in columns]
    }