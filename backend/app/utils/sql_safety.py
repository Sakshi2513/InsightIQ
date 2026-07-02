import re

def is_safe_sql(query: str):
    banned = ["delete", "drop", "update", "insert", "alter", "truncate"]

    q = query.lower()

    if any(word in q for word in banned):
        return False

    if not q.strip().startswith("select"):
        return False

    return True