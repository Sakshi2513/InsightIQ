from sqlalchemy import inspect
from app.core.database import engine

def get_table_schema(table_name: str):
    inspector = inspect(engine)

    columns = inspector.get_columns(table_name)

    schema = []
    for col in columns:
        schema.append({
            "name": col["name"],
            "type": str(col["type"])
        })

    return schema