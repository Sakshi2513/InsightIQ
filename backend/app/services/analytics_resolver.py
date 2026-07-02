import json
from dataclasses import dataclass

from sqlalchemy import text

from app.core.database import engine
from app.services.column_profiler import (
    DIMENSION_KEYWORDS,
    IDENTIFIER_KEYWORDS,
    MEASURE_KEYWORDS,
    TIME_KEYWORDS,
    _name_matches,
)


ROLES = ("measure", "dimension", "time", "identifier", "unknown")

MEASURE_PRIORITY = (
    "sales", "revenue", "amount", "total", "value", "quantity", "price",
)
DIMENSION_PRIORITY = (
    "country", "region", "category", "productline", "product", "type",
    "status", "city", "state", "territory",
)
TIME_PRIORITY = (
    "year", "date", "month", "quarter", "time", "period",
)
IDENTIFIER_PRIORITY = (
    "ordernumber", "orderid", "id", "number", "code", "key",
)


@dataclass
class ColumnMeta:
    name: str
    data_type: str
    role: str


@dataclass
class ResolvedAnalytics:
    table_name: str
    columns: list[ColumnMeta]
    primary_measure: str | None
    primary_dimension: str | None
    secondary_dimension: str | None
    primary_time: str | None
    identifier: str | None


def _normalize_name(name: str) -> str:
    return name.lower().replace("_", "").replace(" ", "")


def _priority_score(name: str, keywords: tuple[str, ...]) -> int:
    normalized = _normalize_name(name)
    for index, keyword in enumerate(keywords):
        if keyword in normalized:
            return index
    return len(keywords)


def _pick_column(
    columns: list[ColumnMeta],
    role: str,
    keywords: tuple[str, ...],
    exclude: set[str] | None = None,
) -> str | None:
    exclude = exclude or set()
    candidates = [
        column for column in columns
        if column.role == role and column.name not in exclude
    ]
    if not candidates:
        return None
    candidates.sort(key=lambda column: _priority_score(column.name, keywords))
    return candidates[0].name


def _infer_role_from_name(name: str) -> str:
    normalized = _normalize_name(name)

    if _name_matches(name, MEASURE_KEYWORDS):
        return "measure"
    if _name_matches(name, TIME_KEYWORDS) or normalized.endswith("id") and "year" in normalized:
        return "time"
    if normalized.endswith("id") or _name_matches(name, IDENTIFIER_KEYWORDS):
        return "identifier"
    if _name_matches(name, DIMENSION_KEYWORDS):
        return "dimension"
    return "unknown"


def _infer_columns_from_names(column_names: list[str]) -> list[ColumnMeta]:
    return [
        ColumnMeta(
            name=name,
            data_type="unknown",
            role=_infer_role_from_name(name),
        )
        for name in column_names
    ]


def parse_columns_json(raw_columns) -> list[ColumnMeta]:
    if not raw_columns:
        return []

    if isinstance(raw_columns, list) and raw_columns:
        if isinstance(raw_columns[0], str):
            return _infer_columns_from_names(raw_columns)
        if isinstance(raw_columns[0], dict):
            return [
                ColumnMeta(
                    name=item.get("name", ""),
                    data_type=item.get("data_type", "unknown"),
                    role=item.get("role", "unknown"),
                )
                for item in raw_columns
                if item.get("name")
            ]

    return []


def resolve_columns(columns: list[ColumnMeta]) -> ResolvedAnalytics:
    primary_measure = _pick_column(columns, "measure", MEASURE_PRIORITY)
    primary_dimension = _pick_column(columns, "dimension", DIMENSION_PRIORITY)
    secondary_dimension = _pick_column(
        columns,
        "dimension",
        DIMENSION_PRIORITY,
        exclude={primary_dimension} if primary_dimension else set(),
    )
    primary_time = _pick_column(columns, "time", TIME_PRIORITY)
    identifier = _pick_column(columns, "identifier", IDENTIFIER_PRIORITY)

    return ResolvedAnalytics(
        table_name="",
        columns=columns,
        primary_measure=primary_measure,
        primary_dimension=primary_dimension,
        secondary_dimension=secondary_dimension,
        primary_time=primary_time,
        identifier=identifier,
    )


def get_latest_dataset_analytics() -> ResolvedAnalytics | None:
    with engine.connect() as conn:
        row = conn.execute(
            text("""
            SELECT table_name, columns_json
            FROM datasets
            ORDER BY created_at DESC
            LIMIT 1
            """)
        ).mappings().first()

    if not row:
        return None

    raw_columns = json.loads(row["columns_json"])
    columns = parse_columns_json(raw_columns)
    resolved = resolve_columns(columns)
    resolved.table_name = row["table_name"]
    return resolved


def quote_identifier(column_name: str) -> str:
    return f'"{column_name}"'
