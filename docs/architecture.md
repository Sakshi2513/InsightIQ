# InsightIQ Architecture Overview

## System Diagram

```mermaid
flowchart TD
    subgraph Frontend[React Frontend]
        UI[User Interface] -->|REST API Calls| API[FastAPI Backend]
        UI -->|WebSocket (optional)| WS[Realtime Updates]
    end
    subgraph Backend[FastAPI Backend]
        API -->|SQL Generation| AI[AI Services (Ollama)]
        API -->|Data Access| DB[(PostgreSQL)]
        AI -->|SQL Prompt| LLM[Local LLM (phi3)]
        AI -->|Insight Prompt| LLM2[Local LLM (qwen2.5:3b)]
    end
    DB -->|Schema & Data| CSV[CSV Loader]
    CSV -->|Profiles & Ingest| DB
    classDef external fill:#f9f,stroke:#333,stroke-width:2px;
    class WS external;
```

---

## Frontend Architecture

- **Entry Point**: `src/App.jsx` sets up the primary layout with a `Header`, `Sidebar`, and routing via **React Router v7**.
- **Routes**: Individual pages (`UploadPage.jsx`, `ChatPage.jsx`, `DashboardPage.jsx`, etc.) live under `src/routes/` and are lazy‑loaded.
- **Styling**: Uses **styled‑components** for component‑scoped theming combined with a dark‑mode gradient background. Fonts are loaded from **@fontsource/inter** for a modern look.
- **State Management**: Minimal global state – each page manages its own data fetching via the `apiRequest` wrapper (Axios). The `Chatbot` component handles conversational flow and dynamic chart rendering with **Recharts**.
- **Visualization**: `ChartRenderer` abstracts chart types (Bar, Line, Pie, Area) and applies a consistent glass‑morphism card style.

---

## Backend Architecture

| Layer | Responsibility |
|-------|-----------------|
| **API Router** (`app/api/routes/*.py`) | Exposes REST endpoints (`/api/upload`, `/api/chat`, `/api/kpi`, `/api/charts/*`, `/api/export/*`). Handles request validation, error handling, and response shaping. |
| **Core Services** (`app/services/`) | • **csv_loader** – reads CSV, cleans data, creates a dynamic table (`dataset_<hash>`). <br>• **column_profiler** – infers column roles using keyword heuristics and data‑type analysis.<br>• **ai_service** – generates SQL via Ollama (`phi3`) with fallback to simple SELECT‑LIMIT.<br>• **insight_service** – produces concise business insights using deterministic templates or LLM (`qwen2.5:3b`).<br>• **chart_service** – determines appropriate chart type based on the question. |
| **Database Layer** (`app/core/database.py`) | Configures SQLAlchemy engine, creates a `SessionLocal`, and prints a connection confirmation. |
| **Metadata Service** (`app/services/metadata_service.py`) | Retrieves the most recent dataset entry and parses stored column metadata JSON. |
| **Analytics Resolver** (`app/services/analytics_resolver.py`) | Resolves primary/secondary measures/dimensions using priority lists, enabling KPI calculations and chart queries. |

---

## Database Schema

```sql
CREATE TABLE IF NOT EXISTS datasets (
    id SERIAL PRIMARY KEY,
    dataset_name VARCHAR(255),
    table_name VARCHAR(255) UNIQUE,
    columns_json TEXT,
    row_count INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS query_history (
    id SERIAL PRIMARY KEY,
    question TEXT,
    sql_query TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

- **datasets** stores a reference to each uploaded CSV, the generated PostgreSQL table name, and a JSON representation of column profiles.
- **query_history** logs user questions and the generated SQL for audit and troubleshooting.

---

## Core Pipelines

### 1. CSV Ingestion & Profiling
1. User uploads CSV via `/api/upload`.
2. `csv_loader.load_csv_to_postgres` reads the file with **pandas**, cleans empty rows/columns, normalises column names, and attempts numeric conversion.
3. The cleaned DataFrame is written to a new table (`dataset_<uid>`).
4. `column_profiler.profile_columns` analyses each column:
   - Detects data type (`integer`, `float`, `datetime`, `boolean`, `string`).
   - Applies heuristics (`MEASURE_KEYWORDS`, `DIMENSION_KEYWORDS`, etc.) to assign a **role** (measure, dimension, time, identifier, unknown).
5. Column metadata is stored as JSON in the `datasets` table.

### 2. Natural‑Language to SQL
1. Frontend sends a question to `/api/chat`.
2. `metadata_service.get_latest_dataset` provides table name and column list.
3. `ai_service.generate_sql` builds a prompt with table schema and question, calls Ollama (`phi3`).
4. Returned SQL is sanitized (`clean_sql`) – removes backticks, trailing semicolons.
5. `sql_validator.validate_sql` (not shown) ensures the query is safe before execution.
6. Result set is fetched, converted to JSON‑serialisable format, and returned.

### 3. Insight & Visualization
- `insight_service.generate_insight` first checks for simple patterns (total sales, top category) and otherwise queries Ollama (`qwen2.5:3b`) with a concise prompt.
- `chart_service.detect_chart` maps keywords (`sales by country`, `trend`, `distribution`) to a chart type (bar, line, pie, area).
- Frontend renders the chart using `ChartRenderer` and shows the insight text.

---

## Extensibility Guidelines
- **Add New Routes**: Create a router file under `app/api/routes/`, register with the main FastAPI app in `backend/app/main.py`.
- **Add New Column Roles**: Extend `MEASURE_KEYWORDS`, `DIMENSION_KEYWORDS`, etc., and adjust the priority logic in `analytics_resolver.py`.
- **Swap LLM Models**: Update `OLLAMA_URL` or model name constants in `ai_service.py` / `insight_service.py`.
- **Custom Charts**: Implement additional chart types in `ChartRenderer` and update `detect_chart` heuristics.

---

## Development & Testing
- Run unit tests with `pytest` inside the `backend` directory.
- Frontend component tests (if any) can be run with `npm run test`.
- Use the Swagger UI at `/docs` to manually explore API endpoints.

---

*For any architectural changes, remember to update this document to keep the design knowledge alive.*