from fastapi import APIRouter, UploadFile, File, HTTPException
import traceback
import os

from app.services.csv_loader import load_csv_to_postgres
from app.services.dataset_service import register_dataset

router = APIRouter()

UPLOAD_DIR = "uploads"

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)


@router.post("/upload")
async def upload_csv(
    file: UploadFile = File(...)
):

    try:

        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail="No filename provided."
            )

        filename = os.path.basename(file.filename)

        if not filename.lower().endswith(".csv"):
            raise HTTPException(
                status_code=400,
                detail="Only CSV files are allowed."
            )

        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        file_path = os.path.join(
            UPLOAD_DIR,
            filename
        )

        with open(file_path, "wb") as buffer:
            buffer.write(content)

        result = load_csv_to_postgres(
            file_path,
            filename
        )

        if not result.get("columns"):
            raise HTTPException(
                status_code=400,
                detail="CSV file contains no usable columns."
            )

        if result.get("row_count", 0) == 0:
            raise HTTPException(
                status_code=400,
                detail="CSV file contains no data rows."
            )

        register_dataset(
            dataset_name=filename,
            table_name=result["table_name"],
            columns=result["column_profiles"],
            row_count=result["row_count"]
        )

        return {
            "message": "Upload successful",
            "table_name": result["table_name"],
            "columns": result["columns"],
            "row_count": result["row_count"],
        }

    except HTTPException:
        raise

    except Exception as e:

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
