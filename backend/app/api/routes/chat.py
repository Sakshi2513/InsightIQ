from datetime import date, datetime
from decimal import Decimal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import text

from app.core.database import engine
from app.services.metadata_service import get_latest_dataset
from app.services.ai_service import generate_sql
from app.services.sql_validator import validate_sql
from app.services.insight_service import generate_insight
from app.services.chart_service import detect_chart
from app.services.history_service import save_query

router = APIRouter()


class ChatRequest(BaseModel):
    question: str


def make_json_safe(value):
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return float(value)
    return value


@router.post("/chat")
def chat(request: ChatRequest):

    try:
        question = request.question.strip()

        if not question:
            raise HTTPException(400, "Question cannot be empty")

        dataset = get_latest_dataset()

        if not dataset:
            return {"answer": "No dataset uploaded"}

        table_name = dataset["table_name"]
        columns = dataset["column_meta"]

        sql_query = generate_sql(question, table_name, columns)

        sql_query = validate_sql(sql_query)

        print("\nSQL GENERATED:\n", sql_query)

        # 🔥 FIX: prevent crash
        try:
            with engine.connect() as conn:
                result = conn.execute(text(sql_query)).mappings().all()
        except Exception as e:
            raise HTTPException(400, f"SQL Execution Error: {str(e)}")

        result_data = [
            {k: make_json_safe(v) for k, v in dict(row).items()}
            for row in result
        ]

        # Save to query history
        try:
            save_query(question, sql_query)
        except Exception as e:
            print("Failed to save history:", str(e))

        insight = generate_insight(question, result_data)
        chart_type = detect_chart(question)

        # Generate follow-up suggestions dynamically
        suggestions = []
        col_names_upper = [c.name.upper() for c in columns] if hasattr(columns, "__iter__") else []
        if "SALES" in col_names_upper:
            if "COUNTRY" in col_names_upper:
                suggestions.append("Show sales by Country")
            if "PRODUCTLINE" in col_names_upper:
                suggestions.append("Top 5 Productline by sales")
            if "YEAR_ID" in col_names_upper:
                suggestions.append("Show sales by Year")
            suggestions.append("What is total sales?")
        else:
            suggestions.append("Show dataset row count")
            if len(col_names_upper) > 0:
                suggestions.append(f"Show sales by {columns[0].name}")
        suggestions = list(dict.fromkeys(suggestions))[:3]

        return {
            "question": question,
            "generated_sql": sql_query,
            "result": result_data,
            "insight": insight,
            "chart_type": chart_type,
            "rows_returned": len(result_data),
            "suggestions": suggestions
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(500, str(e))