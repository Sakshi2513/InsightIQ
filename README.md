<div align="center">

# 🚀 InsightIQ

### **AI-Powered Analytics & Business Intelligence Engine**

Transform raw CSV datasets into intelligent dashboards, AI-powered insights, SQL analytics, interactive visualizations, and business reports — all in one modern platform.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-LLM-orange?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-success?style=for-the-badge)

<img src="https://readme-typing-svg.herokuapp.com?font=Poppins&weight=600&size=24&pause=1000&color=4F8EF7&center=true&vCenter=true&width=900&lines=Upload+CSV+%E2%9E%9C+Analyze+%E2%9E%9C+Visualize+%E2%9E%9C+Ask+Questions+%E2%9E%9C+Export+Reports;AI-Powered+Business+Intelligence+Platform;Natural+Language+to+SQL+Analytics;Interactive+Dashboards+%7C+Charts+%7C+KPIs+%7C+Insights" />

</div>

---

# 🚀 Overview

**InsightIQ** is an AI-powered Business Intelligence platform that transforms raw CSV datasets into meaningful business insights within seconds. Instead of writing SQL queries or manually creating dashboards, users simply upload a dataset and interact with it using natural language.

The platform automatically profiles and cleans incoming data, stores it in PostgreSQL, generates SQL queries using AI, executes them securely, visualizes results through interactive dashboards and charts, and provides business-focused insights—all from a single modern web interface.

Designed as a self-service analytics solution, InsightIQ combines Artificial Intelligence, Data Engineering, Business Intelligence, and Data Visualization into one seamless workflow, making data analysis faster, smarter, and more accessible for everyone.

---

# ✨ Key Features

### 📂 Smart Dataset Upload
- Upload CSV datasets with drag-and-drop support
- Automatic validation and preprocessing
- Dynamic schema detection
- Intelligent data cleaning and type conversion

### 🤖 AI-Powered Analytics Chat
- Ask questions in plain English
- AI converts natural language into optimized PostgreSQL queries
- Automatic SQL validation before execution
- Context-aware responses with business insights

### 📊 Executive Dashboard
- Real-time KPI cards
- Revenue and sales analytics
- Interactive business charts
- Performance overview generated from uploaded datasets

### 📈 Intelligent Data Visualization
- Automatic chart recommendation
- Bar Charts
- Pie Charts
- Line Charts
- Area Charts
- Interactive dashboards powered by Recharts

### 💡 Business Insight Generation
- AI-generated summaries
- Trend detection
- Revenue analysis
- Decision-support insights
- Natural language explanations

### 🗄 Dataset Management
- Dynamic dataset registration
- Automatic metadata generation
- Dataset profiling
- Schema discovery

### 📑 Export & Reporting
- Export processed data
- CSV download
- Excel export
- Query result export

### 📜 Query History
- Stores previous AI queries
- SQL history tracking
- Reusable analytics workflow

### ⚡ Performance
- FastAPI backend
- React + Vite frontend
- PostgreSQL database
- Optimized SQL execution
- Responsive modern UI

---

# 🛠️ Technology Stack

## Frontend

- **React 19**
- **Vite**
- **React Router DOM**
- **Axios**
- **Framer Motion**
- **Recharts**
- **React Hot Toast**
- **Lucide React**
- **Emotion**
- **CSS3**

---

## Backend

- **FastAPI**
- **Python 3.10+**
- **SQLAlchemy**
- **Pandas**
- **Pydantic**
- **Uvicorn**

---

## Database

- **PostgreSQL**

---

## Artificial Intelligence

- **Ollama**
- **Phi-3** (Natural Language → SQL Generation)
- **Qwen2.5:3B** (Business Insight Generation)
- **Rule-Based SQL Validation**
- **Automatic Chart Recommendation Engine**

---

## Data Processing

- CSV Parsing
- Automatic Data Cleaning
- Dynamic Schema Detection
- Metadata Profiling
- Statistical Analysis

---

## Development Tools

- Git
- GitHub
- VS Code
- Postman
- Swagger UI

---

# 🏗️ Project Architecture

```text
InsightIQ/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── core/
│   │   ├── services/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   │
│   ├── uploads/
│   ├── tests/
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── docs/
├── assets/
├── README.md
└── LICENSE
```

### Architecture Overview

- **Frontend:** Modern React application built with Vite for high performance and responsive UI.
- **Backend:** FastAPI REST APIs responsible for data ingestion, AI processing, analytics, and business logic.
- **Database:** PostgreSQL stores uploaded datasets, metadata, query history, and analytics.
- **AI Engine:** Ollama-powered LLMs generate SQL queries and business insights from natural language.
- **Visualization:** Interactive dashboards and charts are rendered using Recharts.
- **Export Engine:** Supports exporting processed data and query results in CSV and Excel formats.

---

# ⚙️ Installation & Setup

## Prerequisites

Before running InsightIQ, make sure you have the following installed:

- Python 3.10+
- Node.js (v18 or above)
- PostgreSQL
- Git
- Ollama (for local AI models)

---

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/Sakshi2513/InsightIQ.git
cd InsightIQ
```

---

## 2️⃣ Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

### Windows

```bash
python -m venv venv
venv\Scripts\activate
```

### Linux / macOS

```bash
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a **.env** file inside the backend folder:

```env
DATABASE_URL=postgresql+psycopg2://postgres:YOUR_PASSWORD@localhost:5432/insightiq
OPENAI_API_KEY=your_api_key_if_required
```

Start the backend server:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend will be available at:

```
http://localhost:8000
```

Swagger Documentation:

```
http://localhost:8000/docs
```

---

## 3️⃣ Frontend Setup

Open another terminal.

Navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend will be available at:

```
http://localhost:5173
```

---

## 4️⃣ PostgreSQL Setup

Create a PostgreSQL database named:

```sql
CREATE DATABASE insightiq;
```

Update the connection string inside your `.env` file with your PostgreSQL credentials.

---

## 5️⃣ Ollama Setup

Install Ollama and pull the required models:

```bash
ollama pull phi3
```

```bash
ollama pull qwen2.5:3b
```

Start Ollama before running the backend.

---

## ✅ You're Ready!

1. Upload a CSV dataset.
2. Explore KPIs and dashboards.
3. Ask questions using natural language.
4. View AI-generated SQL queries.
5. Analyze business insights.
6. Export results as CSV or Excel.

---

# 💬 Example AI Queries

Once a dataset is uploaded, users can interact with InsightIQ using natural language.

### 📈 Sales Analysis

```text
Show total sales
```

```text
Show monthly sales trend
```

```text
Which region generated the highest revenue?
```

```text
Top 10 customers by sales
```

---

### 📊 Business Intelligence

```text
Show average order value
```

```text
Which product category performs the best?
```

```text
Find products with declining sales
```

```text
Compare sales between 2024 and 2025
```

---

### 📉 Data Exploration

```text
How many rows are there?
```

```text
Show unique product categories
```

```text
List all countries in the dataset
```

```text
Show missing values
```

---

### 🤖 AI Generated Analytics

```text
Generate a business summary
```

```text
What insights can you find from this dataset?
```

```text
Suggest areas where revenue can improve
```

```text
Identify unusual trends in the data
```

---

### 📊 Automatic Visualizations

Simply ask:

```text
Show sales by region as a bar chart
```

```text
Display monthly revenue as a line chart
```

```text
Create a pie chart of product categories
```

```text
Show quarterly profits as an area chart
```

InsightIQ automatically:

- Generates SQL from natural language
- Executes the query securely
- Detects the most suitable visualization
- Produces business-friendly insights
- Displays interactive charts instantly

---

# 🔄 Application Workflow

InsightIQ follows a complete end-to-end AI analytics pipeline that transforms raw datasets into meaningful business intelligence.

```text
                📂 Upload CSV
                      │
                      ▼
      🧹 Data Cleaning & Validation
                      │
                      ▼
      🗄 Dynamic Schema Detection
                      │
                      ▼
       🐘 Store Dataset in PostgreSQL
                      │
                      ▼
        📊 Generate Dataset Metadata
                      │
                      ▼
      🤖 Ask Questions in Natural Language
                      │
                      ▼
      🧠 AI Converts Question → SQL Query
                      │
                      ▼
        ✅ SQL Validation & Execution
                      │
                      ▼
          📈 Interactive Visualizations
                      │
                      ▼
      💡 AI Business Insights & KPIs
                      │
                      ▼
        📄 Export Results (CSV / Excel)
```

### Workflow Breakdown

### 📂 Step 1 — Upload Dataset

Users upload any CSV dataset through the drag-and-drop interface. InsightIQ automatically validates the file and prepares it for analysis.

---

### 🧹 Step 2 — Data Cleaning

The platform intelligently cleans the dataset by handling:

- Missing values
- Currency symbols
- Date formatting
- Numeric conversions
- Invalid records

---

### 🗄 Step 3 — Dynamic Database Creation

InsightIQ automatically:

- Detects columns
- Infers data types
- Creates database tables
- Stores data in PostgreSQL
- Generates metadata

---

### 🤖 Step 4 — AI Analytics Chat

Users simply ask questions like:

> "Show total sales by region."

The AI engine converts natural language into optimized PostgreSQL queries.

---

### ⚡ Step 5 — SQL Execution

Generated SQL is validated for safety before execution against the uploaded dataset.

---

### 📊 Step 6 — Visualization Engine

InsightIQ automatically recommends the best visualization, including:

- Bar Charts
- Line Charts
- Pie Charts
- Area Charts

using interactive dashboards.

---

### 💡 Step 7 — Business Intelligence

The platform generates easy-to-understand business insights, helping users identify trends, opportunities, and key performance indicators.

---

### 📤 Step 8 — Export Results

Users can export processed datasets and query results as:

- CSV
- Microsoft Excel

making it easy to share reports and continue analysis.

---

# 🌟 Why InsightIQ?

Most Business Intelligence tools require users to have prior knowledge of SQL, dashboards, or data visualization. InsightIQ removes this barrier by combining Artificial Intelligence with modern Business Intelligence techniques, allowing users to interact with data naturally.

Unlike traditional analytics platforms, InsightIQ automates the complete analytics pipeline—from dataset ingestion to business insight generation—through an intuitive and intelligent interface.

### 🚀 What Makes InsightIQ Unique?

- 🤖 **Natural Language to SQL** – Ask questions in plain English and let AI generate optimized SQL queries automatically.

- 📂 **One-Click CSV Analytics** – Upload a CSV file and instantly begin exploring your data without manual preprocessing.

- 🧠 **AI-Generated Business Insights** – Receive meaningful summaries and actionable insights instead of just raw numbers.

- 📊 **Automatic Data Visualization** – The platform intelligently recommends and generates the most suitable charts for your queries.

- 🗄️ **Dynamic Dataset Profiling** – Automatically detects schemas, data types, and metadata while preparing datasets for analysis.

- 📈 **Executive KPI Dashboard** – View essential business metrics through an interactive and responsive dashboard.

- ⚡ **High Performance Backend** – Powered by FastAPI and PostgreSQL for fast, scalable, and reliable analytics.

- 🎨 **Modern User Experience** – Glassmorphism-inspired interface with responsive layouts and smooth animations for an intuitive experience.

- 📤 **Export-Ready Reports** – Easily export processed datasets and query results in CSV or Excel formats.

- 🔒 **Secure Query Execution** – AI-generated SQL is validated before execution to ensure safe and reliable database interactions.

---

## 🎯 Use Cases

InsightIQ can be used across multiple industries and domains, including:

- 📈 Sales & Revenue Analysis
- 🛒 Retail & E-commerce Analytics
- 💰 Financial Reporting
- 📦 Inventory Management
- 📊 Business Intelligence Dashboards
- 📚 Academic Data Analysis
- 🏥 Healthcare Analytics
- 🏭 Manufacturing Insights
- 🚚 Supply Chain Monitoring
- 📑 Operational Reporting

Whether you're a student, data analyst, researcher, or business professional, InsightIQ simplifies data analysis by transforming raw datasets into meaningful insights with the power of AI.

---

<div align="center">

## ⭐ If you found this project useful, consider giving it a star!

**Made with ❤️ by Sakshi Sheogekar**

</div>













































