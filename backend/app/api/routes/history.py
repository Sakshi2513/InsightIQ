from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine

router = APIRouter()


@router.get("/history")
def history():

    with engine.connect() as conn:

        result = conn.execute(
            text("""
            SELECT *
            FROM query_history
            ORDER BY created_at DESC
            LIMIT 50
            """)
        ).mappings().all()

    return [dict(row) for row in result]