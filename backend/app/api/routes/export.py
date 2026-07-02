from fastapi import APIRouter
from fastapi.responses import FileResponse
import pandas as pd
from app.services.metadata_service import get_latest_dataset
from app.core.database import engine

router = APIRouter()


@router.get("/export/csv")
def export_csv():
    dataset = get_latest_dataset()
    if dataset:
        table_name = dataset["table_name"]
        df = pd.read_sql(f'SELECT * FROM {table_name}', engine)
    else:
        sample_data = [
            {"Country": "USA", "Sales": 1000},
            {"Country": "France", "Sales": 900},
            {"Country": "UK", "Sales": 800}
        ]
        df = pd.DataFrame(sample_data)

    file_path = "export.csv"
    df.to_csv(
        file_path,
        index=False
    )

    return FileResponse(
        file_path,
        media_type="text/csv",
        filename="insightiq_export.csv"
    )


@router.get("/export/excel")
def export_excel():
    dataset = get_latest_dataset()
    if dataset:
        table_name = dataset["table_name"]
        df = pd.read_sql(f'SELECT * FROM {table_name}', engine)
    else:
        sample_data = [
            {"Country": "USA", "Sales": 1000},
            {"Country": "France", "Sales": 900},
            {"Country": "UK", "Sales": 800}
        ]
        df = pd.DataFrame(sample_data)

    file_path = "export.xlsx"
    df.to_excel(
        file_path,
        index=False
    )

    return FileResponse(
        file_path,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename="insightiq_export.xlsx"
    )