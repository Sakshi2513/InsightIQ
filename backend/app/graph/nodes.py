from app.services.schema_reader import get_table_schema
from app.services.sql_generator import generate_sql
from app.services.sql_executor import run_sql
from app.services.insight_generator import generate_insight
from app.utils.sql_safety import is_safe_sql


def schema_node(state):
    state["schema"] = get_table_schema(
        state["table_name"]
    )
    return state


def sql_generation_node(state):
    state["sql"] = generate_sql(
        state["question"],
        state["schema"],
        state["table_name"]
    )
    return state


def sql_validation_node(state):

    if not is_safe_sql(state["sql"]):
        state["error"] = "Unsafe SQL detected"

    return state


def execute_sql_node(state):

    if state.get("error"):
        return state

    state["data"] = run_sql(
        state["sql"]
    )

    return state


def insight_node(state):

    if state.get("error"):
        return state

    state["insight"] = generate_insight(
        state["question"],
        state["data"]
    )

    return state