import requests
import re

OLLAMA_URL = "http://localhost:11434/api/generate"


def clean_sql(sql: str) -> str:
    sql = sql.replace("```sql", "").replace("```", "")
    sql = sql.strip()

    # FIX CRITICAL BUG: remove trailing semicolons
    sql = re.sub(r";+\s*$", "", sql)

    return sql


def generate_sql(question, table_name, columns):
    import re
    col_names = []
    for c in columns:
        if isinstance(c, str):
            col_names.append(c)
        elif hasattr(c, "name"):
            col_names.append(c.name)
        elif isinstance(c, dict) and "name" in c:
            col_names.append(c["name"])

    def quote(col):
        return f'"{col}"'

    q = question.lower().strip()

    # 1. Total sales or revenue
    if "total sales" in q or "total revenue" in q:
        sales_col = next((c for c in col_names if c.upper() == "SALES"), None)
        if sales_col:
            return f'SELECT SUM({quote(sales_col)}) AS total_sales FROM {table_name}'

    # 2. Count / Row count
    if "row count" in q or "how many rows" in q or "total rows" in q or "number of rows" in q or "count" in q:
        return f'SELECT COUNT(*) AS total_rows FROM {table_name}'

    # 3. Average order value or Average sales
    if "average order value" in q or "avg order value" in q or "aov" in q or "average sales" in q:
        sales_col = next((c for c in col_names if c.upper() == "SALES"), None)
        id_col = next((c for c in col_names if c.upper() in ["ORDERNUMBER", "ORDERID", "ID"]), None)
        if sales_col and id_col:
            return f'SELECT SUM({quote(sales_col)}) / NULLIF(COUNT(DISTINCT {quote(id_col)}), 0) AS average_order_value FROM {table_name}'
        elif sales_col:
            return f'SELECT AVG({quote(sales_col)}) AS average_sales FROM {table_name}'

    # 4. Top N by Sales (e.g. top 5 countries, top 10 products)
    top_match = re.search(r'top\s+(\d+)\s+([a-zA-Z0-9_]+)(?:\s+by\s+sales?)?', q)
    if top_match:
        limit_val = top_match.group(1)
        target = top_match.group(2).upper()
        col_match = None
        for col in col_names:
            col_upper = col.upper()
            if target in col_upper or col_upper in target or (target == "PRODUCTS" and "PRODUCT" in col_upper) or (target == "COUNTRIES" and "COUNTRY" in col_upper) or (target == "REGIONS" and "TERRITORY" in col_upper):
                col_match = col
                break
        
        if not col_match:
            col_match = next((c for c in col_names if c.upper() in ["COUNTRY", "TERRITORY", "PRODUCTLINE", "CUSTOMERNAME"]), col_names[0])
            
        sales_col = next((c for c in col_names if c.upper() == "SALES"), None)
        if sales_col:
            return f'SELECT {quote(col_match)} AS category, SUM({quote(sales_col)}) AS total_sales FROM {table_name} GROUP BY {quote(col_match)} ORDER BY total_sales DESC LIMIT {limit_val}'

    # 5. Group by dimension (e.g. sales by product line, sales by country)
    by_match = re.search(r'sales\s+by\s+([a-zA-Z0-9_]+)', q)
    if by_match:
        target = by_match.group(1).upper()
        col_match = None
        for col in col_names:
            col_upper = col.upper()
            if target in col_upper or col_upper in target or (target == "PRODUCT" and "PRODUCT" in col_upper) or (target == "COUNTRY" and "COUNTRY" in col_upper):
                col_match = col
                break
        if col_match:
            sales_col = next((c for c in col_names if c.upper() == "SALES"), None)
            if sales_col:
                return f'SELECT {quote(col_match)} AS category, SUM({quote(sales_col)}) AS total_sales FROM {table_name} GROUP BY {quote(col_match)} ORDER BY total_sales DESC'

    # 6. Sales trends over time (e.g. sales by year, sales by month)
    for time_term in ["year", "month", "quarter"]:
        if f"by {time_term}" in q or f"sales by {time_term}" in q:
            time_col = next((c for c in col_names if time_term in c.lower()), None)
            sales_col = next((c for c in col_names if c.upper() == "SALES"), None)
            if time_col and sales_col:
                return f'SELECT {quote(time_col)} AS time_period, SUM({quote(sales_col)}) AS total_sales FROM {table_name} GROUP BY {quote(time_col)} ORDER BY {quote(time_col)} ASC'

    # AI fallback
    prompt = f"""
You are a PostgreSQL SQL generator.

Table: {table_name}
Columns: {columns}

Rules:
- ONLY SQL
- NO semicolon
- NO markdown

Question: {question}
"""

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": "phi3",
                "prompt": prompt,
                "stream": False
            },
            timeout=5
        )
        sql = response.json()["response"]
        return clean_sql(sql)
    except Exception:
        # Fallback to standard top 10 row preview
        return f"SELECT * FROM {table_name} LIMIT 10"