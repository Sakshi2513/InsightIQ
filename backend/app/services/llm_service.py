import requests
import re


def generate_sql(question, table_name):

    prompt = f"""
You are a PostgreSQL SQL generator.

Table Name:
{table_name}

Columns:
"ORDERNUMBER"
"QUANTITYORDERED"
"PRICEEACH"
"ORDERLINENUMBER"
"SALES"
"ORDERDATE"
"STATUS"
"QTR_ID"
"MONTH_ID"
"YEAR_ID"
"PRODUCTLINE"
"MSRP"
"PRODUCTCODE"
"CUSTOMERNAME"
"PHONE"
"ADDRESSLINE1"
"ADDRESSLINE2"
"CITY"
"STATE"
"POSTALCODE"
"COUNTRY"
"TERRITORY"
"CONTACTLASTNAME"
"CONTACTFIRSTNAME"
"DEALSIZE"

Rules:
1. Return ONLY SQL.
2. No markdown.
3. No explanations.
4. Always wrap column names in double quotes.
5. Use exact column names above.
6. Use PostgreSQL syntax.

Question:
{question}
"""

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "phi3",
            "prompt": prompt,
            "stream": False
        }
    )

    sql = response.json()["response"].strip()

    sql = re.sub(r"```sql", "", sql)
    sql = re.sub(r"```", "", sql)

    return sql.strip()