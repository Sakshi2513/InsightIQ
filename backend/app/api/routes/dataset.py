from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine

router = APIRouter()


@router.get("/datasets")
def get_datasets():

    with engine.connect() as conn:

        result = conn.execute(
            text("""
                SELECT
                    dataset_name,
                    table_name,
                    row_count,
                    created_at
                FROM datasets
                ORDER BY created_at DESC
            """)
        )

        rows = result.mappings().all()

    return rows