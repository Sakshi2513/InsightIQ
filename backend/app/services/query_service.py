from sqlalchemy import text
from app.core.database import engine


def execute_sql(sql_query):

    with engine.connect() as conn:

        result = conn.execute(
            text(sql_query)
        )

        rows = result.mappings().all()

    return rows