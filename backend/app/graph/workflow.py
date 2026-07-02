from langgraph.graph import StateGraph, END

from app.graph.state import GraphState

from app.graph.nodes import (
    schema_node,
    sql_generation_node,
    sql_validation_node,
    execute_sql_node,
    insight_node
)


def build_workflow():

    workflow = StateGraph(GraphState)

    workflow.add_node(
        "schema",
        schema_node
    )

    workflow.add_node(
        "sql_generation",
        sql_generation_node
    )

    workflow.add_node(
        "sql_validation",
        sql_validation_node
    )

    workflow.add_node(
        "execution",
        execute_sql_node
    )

    workflow.add_node(
        "insight",
        insight_node
    )

    workflow.set_entry_point("schema")

    workflow.add_edge(
        "schema",
        "sql_generation"
    )

    workflow.add_edge(
        "sql_generation",
        "sql_validation"
    )

    workflow.add_edge(
        "sql_validation",
        "execution"
    )

    workflow.add_edge(
        "execution",
        "insight"
    )

    workflow.add_edge(
        "insight",
        END
    )

    return workflow.compile()