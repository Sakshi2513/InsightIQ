def generate_insight(question, data):

    if not data:
        return "No records found."

    row_count = len(data)

    return f"""
Query executed successfully.

Rows returned: {row_count}

Insight:
The query was processed and the requested data has been retrieved successfully.
"""