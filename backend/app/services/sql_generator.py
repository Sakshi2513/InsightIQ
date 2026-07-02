from openai import OpenAI
import os

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)


def generate_sql(
    question,
    table_name,
    columns
):

    prompt = f"""
You are a PostgreSQL SQL generator.

Table Name:
{table_name}

Columns:
{columns}

Return ONLY valid PostgreSQL SQL.

Question:
{question}
"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response.choices[0].message.content.strip()