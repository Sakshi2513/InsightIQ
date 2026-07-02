from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine

router = APIRouter()


@router.get("/dashboard")
def dashboard():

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
                "message": "No dataset uploaded"
            }

        row_count = conn.execute(
            text(
                f'''
                SELECT COUNT(*)
                FROM {latest_dataset}
                '''
            )
        ).scalar()

    return {
        "dataset": latest_dataset,
        "rows": row_count
    }