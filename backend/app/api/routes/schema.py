from fastapi import APIRouter

from app.services.schema_service import get_table_schema

router = APIRouter()


@router.get("/schema/{table_name}")
def schema(table_name: str):

    return get_table_schema(table_name)