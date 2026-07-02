def validate_sql(sql_query: str):

    sql_query = sql_query.strip()

    blocked_keywords = [
        "DROP",
        "DELETE",
        "UPDATE",
        "INSERT",
        "ALTER",
        "TRUNCATE",
        "CREATE",
        "GRANT",
        "REVOKE"
    ]

    upper_sql = sql_query.upper()

    for keyword in blocked_keywords:

        if keyword in upper_sql:

            raise Exception(
                f"Blocked SQL operation detected: {keyword}"
            )

    if not upper_sql.startswith("SELECT"):

        raise Exception(
            "Only SELECT queries are allowed."
        )

    return sql_query