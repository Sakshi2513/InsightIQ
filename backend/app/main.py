import app.core.config
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.upload import router as upload_router
from app.api.routes.chat import router as chat_router
from app.api.routes.dataset import router as dataset_router
from app.api.routes.summary import router as summary_router
from app.api.routes.chart import router as chart_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.kpi import router as kpi_router
from app.api.routes.history import router as history_router
from app.api.routes import export


app = FastAPI(
    title="InsightIQ",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "InsightIQ backend running"}


app.include_router(
    upload_router,
    prefix="/api",
    tags=["Upload"]
)

app.include_router(
    chat_router,
    prefix="/api",
    tags=["Chat"]
)

app.include_router(
    dataset_router,
    prefix="/api",
    tags=["Datasets"]
)


from app.api.routes.profile import router as profile_router
app.include_router(
    profile_router,
    prefix="/api",
    tags=["Profile"]
)


from app.api.routes.insights import router as insights_router
app.include_router(
    insights_router,
    prefix="/api",
    tags=["Insights"]
)


app.include_router(
    summary_router,
    prefix="/api",
    tags=["Summary"]
)

app.include_router(
    chart_router,
    prefix="/api",
    tags=["Charts"]
)

app.include_router(
    dashboard_router,
    prefix="/api",
    tags=["Dashboard"]
)


app.include_router(
    kpi_router,
    prefix="/api",
    tags=["KPI"]
)


app.include_router(
    history_router,
    prefix="/api",
    tags=["History"]
)


app.include_router(
    export.router,
    prefix="/api",
    tags=["Export"]
)