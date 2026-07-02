from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine
from app.services.analytics_resolver import get_latest_dataset_analytics, quote_identifier

router = APIRouter()


@router.get("/charts/sales-by-country")
def sales_by_country():
    analytics = get_latest_dataset_analytics()

    if not analytics:
        return {
            "chart_type": "bar",
            "data": [],
        }

    table_name = analytics.table_name
    measure = analytics.primary_measure
    dimension = analytics.primary_dimension

    if not dimension or not measure:
        return {
            "chart_type": "bar",
            "data": [],
        }

    dimension_col = quote_identifier(dimension)
    measure_col = quote_identifier(measure)

    with engine.connect() as conn:
        result = conn.execute(
            text(
                f'''
                SELECT
                    {dimension_col} AS "COUNTRY",
                    SUM({measure_col}) as total_sales
                FROM {table_name}
                WHERE {dimension_col} IS NOT NULL
                GROUP BY {dimension_col}
                ORDER BY total_sales DESC NULLS LAST
                LIMIT 10
                '''
            )
        ).mappings().all()

    return {
        "chart_type": "bar",
        "data": [dict(row) for row in result],
    }
