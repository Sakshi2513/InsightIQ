from app.services.chart_generator import (
    create_bar_chart
)

def chart_node(state):

    state["chart"] = create_bar_chart(
        state["data"]
    )

    return state