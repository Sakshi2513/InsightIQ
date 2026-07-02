from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine
from app.services.analytics_resolver import get_latest_dataset_analytics, quote_identifier

router = APIRouter()


def _top_group_value(conn, table_name, group_column, measure_column=None):
    group_col = quote_identifier(group_column)
    if measure_column:
        measure_col = quote_identifier(measure_column)
        query = f'''
            SELECT {group_col}
            FROM {table_name}
            WHERE {group_col} IS NOT NULL
            GROUP BY {group_col}
            ORDER BY SUM({measure_col}) DESC NULLS LAST
            LIMIT 1
        '''
    else:
        query = f'''
            SELECT {group_col}
            FROM {table_name}
            WHERE {group_col} IS NOT NULL
            GROUP BY {group_col}
            ORDER BY COUNT(*) DESC
            LIMIT 1
        '''
    return conn.execute(text(query)).scalar()


@router.get("/kpi")
def get_kpis():
    analytics = get_latest_dataset_analytics()

    if not analytics:
        return {
            "message": "No dataset uploaded"
        }

    table_name = analytics.table_name
    measure = analytics.primary_measure
    identifier = analytics.identifier
    dimension = analytics.primary_dimension
    secondary_dimension = analytics.secondary_dimension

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
            ).scalar()

        if identifier:
            total_orders = conn.execute(
                text(
                    f'''
                    SELECT COUNT(DISTINCT {quote_identifier(identifier)})
                    FROM {table_name}
                    '''
                )
            ).scalar()
            avg_order_value = (
                conn.execute(
                    text(
                        f'''
                        SELECT SUM({quote_identifier(measure)}) /
                               NULLIF(COUNT(DISTINCT {quote_identifier(identifier)}), 0)
                        FROM {table_name}
                        '''
                    )
                ).scalar()
                if measure
                else 0
            )
        else:
            total_orders = conn.execute(
                text(f"SELECT COUNT(*) FROM {table_name}")
            ).scalar()
            avg_order_value = (
                float(total_sales or 0) / total_orders
                if total_orders and measure
                else 0
            )

        top_country = (
            _top_group_value(conn, table_name, dimension, measure)
            if dimension
            else None
        )
        top_product = (
            _top_group_value(conn, table_name, secondary_dimension, measure)
            if secondary_dimension
            else None
        )

    return {
        "total_sales": float(total_sales or 0),
        "total_orders": total_orders,
        "average_order_value": round(
            float(avg_order_value or 0),
            2
        ),
        "top_country": top_country,
        "top_product": top_product,
    }
