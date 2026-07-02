import pandas as pd

MEASURE_KEYWORDS = (
    "sales", "revenue", "amount", "price", "cost", "profit",
    "quantity", "total", "value", "msrp",
)
DIMENSION_KEYWORDS = (
    "country", "region", "category", "product", "line", "type",
    "status", "city", "state", "territory", "segment", "brand",
    "department", "name",
)
TIME_KEYWORDS = (
    "date", "time", "year", "month", "day", "quarter",
    "timestamp", "period",
)
IDENTIFIER_KEYWORDS = (
    "id", "number", "code", "key", "uuid", "sku", "ordernumber",
)


def _normalize_name(name: str) -> str:
    return name.lower().replace("_", "").replace(" ", "")


def _detect_dtype(series: pd.Series) -> str:
    if pd.api.types.is_datetime64_any_dtype(series):
        return "datetime"
    if pd.api.types.is_bool_dtype(series):
        return "boolean"
    if pd.api.types.is_integer_dtype(series):
        return "integer"
    if pd.api.types.is_float_dtype(series):
        return "float"
    if pd.api.types.is_numeric_dtype(series):
        return "number"
    return "string"


def _name_matches(name: str, keywords: tuple[str, ...]) -> bool:
    normalized = _normalize_name(name)
    return any(keyword in normalized for keyword in keywords)


def _detect_role(name: str, series: pd.Series, dtype: str) -> str:
    normalized = _normalize_name(name)
    row_count = max(len(series.dropna()), 1)
    unique_ratio = series.nunique(dropna=True) / row_count

    if _name_matches(name, MEASURE_KEYWORDS) and dtype in ("integer", "float", "number"):
        return "measure"
    if _name_matches(name, TIME_KEYWORDS):
        return "time"
    if normalized.endswith("id") or _name_matches(name, IDENTIFIER_KEYWORDS):
        return "identifier"
    if _name_matches(name, DIMENSION_KEYWORDS):
        return "dimension"

    if dtype == "datetime":
        return "time"
    if dtype in ("integer", "float", "number"):
        if unique_ratio > 0.9 and dtype == "integer":
            return "identifier"
        return "measure"
    if dtype == "string":
        if unique_ratio > 0.9:
            return "identifier"
        return "dimension"
    return "unknown"


def profile_columns(df: pd.DataFrame) -> list[dict]:
    profiles = []
    for column in df.columns:
        series = df[column]
        data_type = _detect_dtype(series)
        role = _detect_role(column, series, data_type)
        profiles.append(
            {
                "name": column,
                "data_type": data_type,
                "role": role,
            }
        )
    return profiles
