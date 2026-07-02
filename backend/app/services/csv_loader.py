import pandas as pd
import uuid

from app.core.database import engine
from app.services.column_profiler import profile_columns


def load_csv_to_postgres(file_path, original_filename):
    try:
        df = pd.read_csv(file_path, encoding="utf-8")
    except UnicodeDecodeError:
        try:
            df = pd.read_csv(file_path, encoding="latin1")
        except:
            df = pd.read_csv(file_path, encoding="cp1252")

    # 1. Clean empty rows and columns
    df = df.dropna(axis=1, how="all")
    df = df.dropna(axis=0, how="all")

    # 2. Clean column names
    df.columns = [c.strip() for c in df.columns]
    df = df.loc[:, ~df.columns.str.contains("^Unnamed")]

    # 3. Clean currency symbols and commas, try to parse as float
    for col in df.columns:
        if df[col].dtype == 'object':
            non_null_samples = df[col].dropna().head(10).astype(str)
            if len(non_null_samples) > 0 and non_null_samples.str.match(r'^\s*[\$-]?[0-9,]+(?:\.[0-9]+)?\s*$').all():
                try:
                    df[col] = df[col].astype(str).str.replace(r'[\$,]', '', regex=True).astype(float)
                    continue
                except:
                    pass

            # Try to parse date strings into datetime
            if any(k in col.lower() for k in ["date", "time", "timestamp"]):
                try:
                    df[col] = pd.to_datetime(df[col], errors='coerce')
                except:
                    pass

    table_name = f"dataset_{uuid.uuid4().hex[:8]}"

    df.to_sql(
        table_name,
        engine,
        if_exists="replace",
        index=False
    )

    column_profiles = profile_columns(df)

    return {
        "table_name": table_name,
        "columns": df.columns.tolist(),
        "column_profiles": column_profiles,
        "row_count": len(df)
    }