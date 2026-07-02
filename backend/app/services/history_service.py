from sqlalchemy import text

from app.core.database import engine


def save_query(question, sql_query):

    with engine.connect() as conn:

        conn.execute(
            text("""
            INSERT INTO query_history
            (question, sql_query)
            VALUES
            (:question, :sql)
            """),
            {
                "question": question,
                "sql": sql_query
            }
        )

        conn.commit()
        