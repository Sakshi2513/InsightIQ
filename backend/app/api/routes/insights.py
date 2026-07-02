from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine
from app.services.analytics_resolver import get_latest_dataset_analytics, quote_identifier

router = APIRouter()


def _top_group_row(conn, table_name, group_column, measure_column):
    group_col = quote_identifier(group_column)
    measure_col = quote_identifier(measure_column)
    return conn.execute(
        text(
            f'''
            SELECT {group_col},
                   SUM({measure_col}) AS total_sales
            FROM {table_name}
            WHERE {group_col} IS NOT NULL
            GROUP BY {group_col}
            ORDER BY total_sales DESC NULLS LAST
            LIMIT 1
            '''
        )
    ).fetchone()


@router.get("/insights")
def generate_insights():
    analytics = get_latest_dataset_analytics()

    if not analytics:
        return {
            "error": "No dataset uploaded"
        }

    table_name = analytics.table_name
    measure = analytics.primary_measure
    dimension = analytics.primary_dimension
    secondary_dimension = analytics.secondary_dimension
    time_column = analytics.primary_time

    insights = []

    with engine.connect() as conn:
        total_sales = 0.0
        if measure:
            total_sales = conn.execute(
                text(
                    f'''
                    SELECT SUM({quote_identifier(measure)})
                    FROM {table_name}
                    '''
                )
            ).scalar() or 0

        if dimension and measure:
            top_country = _top_group_row(conn, table_name, dimension, measure)
            if top_country and top_country[0] is not None:
                insights.append(
                    f"Top revenue country is {top_country[0]} with sales of {round(float(top_country[1] or 0), 2)}"
                )
            else:
                insights.append(
                    "No categorical dimension available for regional analysis."
                )
        elif dimension:
            top_country = conn.execute(
                text(
                    f'''
                    SELECT {quote_identifier(dimension)}, COUNT(*) AS total_sales
                    FROM {table_name}
                    WHERE {quote_identifier(dimension)} IS NOT NULL
                    GROUP BY {quote_identifier(dimension)}
                    ORDER BY total_sales DESC
                    LIMIT 1
                    '''
                )
            ).fetchone()
            if top_country and top_country[0] is not None:
                insights.append(
                    f"Top revenue country is {top_country[0]} with sales of {round(float(top_country[1] or 0), 2)}"
                )
            else:
                insights.append(
                    "No categorical dimension available for regional analysis."
                )
        else:
            insights.append(
                "No categorical dimension available for regional analysis."
            )

        if secondary_dimension and measure:
            top_product = _top_group_row(
                conn, table_name, secondary_dimension, measure
            )
            if top_product and top_product[0] is not None:
                insights.append(
                    f"Highest selling product line is {top_product[0]} with sales of {round(float(top_product[1] or 0), 2)}"
                )
            else:
                insights.append(
                    "No secondary dimension available for product-level analysis."
                )
        else:
            insights.append(
                "No secondary dimension available for product-level analysis."
            )

        if time_column and measure:
            top_year = conn.execute(
                text(
                    f'''
                    SELECT {quote_identifier(time_column)},
                           SUM({quote_identifier(measure)}) AS total_sales
                    FROM {table_name}
                    GROUP BY {quote_identifier(time_column)}
                    ORDER BY total_sales DESC
                    LIMIT 1
                    '''
                )
            ).fetchone()
            if top_year and top_year[0] is not None:
                insights.append(
                    f"Best performing year is {top_year[0]} with sales of {round(float(top_year[1] or 0), 2)}"
                )
        else:
            insights.append(
                "No time column available for period-based analysis."
            )

    return {
        "total_sales": float(total_sales),
        "insights": insights,
    }
