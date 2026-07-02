# InsightIQ: AI-Powered Analytics & Business Intelligence Engine

InsightIQ is an intelligent, self-service business intelligence (BI) web application that automates the pipeline from raw CSV data uploading to analytical discovery. Users can upload raw CSV datasets, and InsightIQ will automatically profile, clean, and ingest the rows into a PostgreSQL database. An AI-powered conversational interface translates natural language queries into valid PostgreSQL queries, executes them against the ingested dataset, creates interactive charts, and displays business-focused text insights.

---

## 🚀 Key Features

*   **Automated Ingestion & Cleaning**: Intelligent parser handling currency symbols, custom date format conversions, and numeric formatting before ingesting records.
*   **Dynamic Data Profiling**: Automatically determines database columns, infers statistical roles (`measure`, `dimension`, `time`, `identifier`), and parses schema shapes dynamically.
*   **AI-Assisted Natural Language Querying (NLQ)**: Generates and executes valid SQL queries based on natural language questions using local models (e.g., Ollama's `phi3`) with a rule-based quick-fallback mechanism.
*   **Automated Chart & Visualization Engine**: Auto-detects ideal visualization forms (`Bar`, `Line`, `Pie`, `Area`) from user queries and dynamically renders them using React charts.
*   **Instant KPI & Summary Dashboard**: Computes aggregate metrics such as total sales, total transaction count, average order value, top performing categories, and regions out of the box.
*   **Business Insight Summarizer**: Generates business explanations for query outputs using generative text models (`qwen2.5:3b`) or rule-based templates.
*   **Data Export Pipeline**: Download filtered query tables and processed datasets directly as CSV or Microsoft Excel spreadsheets.

---

## 🛠️ Technology Stack

### Frontend
*   **Core**: React 19, Vite (Fast build system)
*   **Routing**: React Router v7
*   **Styling**: Styled-components, Emotion, Vanilla CSS
*   **Visualizations**: Recharts, Chart.js, React-ChartJS-2
*   **UI Assets**: Lucide React, React Icons, Framer Motion (for smooth transitions & loading animations)
*   **State & Networking**: Axios, React Hot Toast

### Backend
*   **Framework**: FastAPI (Python 3.10+)
*   **ORM / Query Execution**: SQLAlchemy, Psycopg2
*   **Analytics**: Pandas (Data cleaning, profiling, type inference, dynamic database ingestion)
*   **Database**: PostgreSQL
*   **Local AI Models**: Ollama (`phi3` for SQL generation, `qwen2.5:3b` for natural language business insights)

---

## 📂 Project Architecture

```
InsightIQ/
├── backend/                # FastAPI application
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/     # Router definitions (chat, upload, charts, history)
│   │   ├── core/           # Configuration, database connection
│   │   ├── services/       # Column profiling, CSV loader, SQL generation, AI services
│   │   └── main.py         # App entry point & middleware configurations
│   ├── requirements.txt    # Python package dependencies
│   └── .env                # Backend environment configuration
├── frontend/               # React client-side application (Vite-based)
│   ├── src/
│   │   ├── api/            # API client configurations (Axios wrappers)
│   │   ├── components/     # UI elements (Chatbot, Sidebar, Header)
│   │   ├── routes/         # Page components (DashboardPage, ChatPage, etc.)
│   │   ├── App.jsx         # App router setup
│   │   └── main.jsx        # React root registration
│   ├── package.json        # Frontend NPM configurations
│   └── .env                # Frontend environment configuration
├── database/               # Database initialization SQL scripts
└── docs/                   # Developer documentation & system architecture
```

---

## ⚙️ Local Development Setup

### Prerequisites
Make sure you have the following installed on your workspace:
*   [Python 3.10+](https://www.python.org/downloads/)
*   [Node.js (v18+)](https://nodejs.org/)
*   [PostgreSQL (v14+)](https://www.postgresql.org/)
*   [Ollama](https://ollama.com/) (running locally)

---

### Step 1: Clone and Configure Database
1. Create a PostgreSQL database named `insightiq`:
   ```sql
   CREATE DATABASE insightiq;
   ```
2. Initialize tables by executing the schema query in [init.sql](file:///c:/Users/dell/OneDrive/Desktop/InsightIQ/backend/database/init.sql):
   ```bash
   psql -U postgres -d insightiq -f database/init.sql
   ```

---

### Step 2: Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # Windows (PowerShell)
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   
   # Linux/macOS
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install package dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Verify or create the environment file [backend/.env](file:///c:/Users/dell/OneDrive/Desktop/InsightIQ/backend/.env):
   ```env
   DATABASE_URL=postgresql+psycopg2://postgres:12345@localhost:5432/insightiq
   OPENAI_API_KEY="your-optional-openai-key"
   ```
5. Run the initialization script to configure standard tables:
   ```bash
   python create_history_table.py
   ```
 6. Start the FastAPI development server:

    ```bash
    # Recommended: run from the `backend` directory
    uvicorn app.main:app --reload --port 8000

    # Alternative: run from the project root
    uvicorn backend.app.main:app --reload --port 8000
    ```

    > [!NOTE]
    > If you see `ModuleNotFoundError: No module named 'backend'`, ensure you are **inside the `backend` folder** when using the short form (`uvicorn app.main:app`). The full module path works from the project root but requires the `backend` package to be importable.

---

### Step 3: Frontend Setup
1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install npm package dependencies:
   ```bash
   npm install
   ```
3. Verify or create the environment file [frontend/.env](file:///c:/Users/dell/OneDrive/Desktop/InsightIQ/frontend/.env):
   ```env
   VITE_API_BASE=http://127.0.0.1:8000
   ```
4. Run the Vite development server:
   ```bash
   npm run dev
   ```
   *The React web UI will be running at [http://localhost:5173](http://localhost:5173)*

---

### Step 4: Run Local LLMs (Ollama)
For the full AI analytics chatbot experience, start Ollama locally and download the required open-weight models:
```bash
# Pull model for natural language SQL translation
ollama run phi3

# Pull model for dynamic business insight explanation
ollama run qwen2.5:3b
```
*(If Ollama is offline or unavailable, the backend automatically cascades to standard heuristics and structured query templates, guaranteeing zero UI downtime.)*

---

## 📊 Sample Workflow Walkthrough

1. **Upload**: Drop any business dataset (such as standard sales data or e-commerce lists) in the **Upload** page.
2. **Dashboard**: Navigate to the **Dashboard** to see the system-computed totals (Total Sales, Orders count, Top Country, etc.).
3. **Chat**: Ask questions in natural English:
   *   *"Show total sales"*
   *   *"Show sales by Country as a bar chart"*
   *   *"Top 5 Productline by sales"*
   *   *"Show dataset row count"*
4. **Export**: Filter the data and download custom CSV/Excel reports via the **Export** view.
