from typing import TypedDict, List, Dict, Any

class GraphState(TypedDict):
    question: str
    table_name: str

    schema: List[Dict]

    sql: str

    data: List[Dict]

    insight: str

    error: str