import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "InsightIQ backend running"}

def test_datasets_empty():
    response = client.get("/api/datasets")
    assert response.status_code == 200
    # Should return either an empty list or the records in the test DB
    assert isinstance(response.json(), list)

def test_profile_empty():
    response = client.get("/api/profile")
    assert response.status_code == 200
    data = response.json()
    assert "error" in data or "table_name" in data

def test_kpi_empty():
    response = client.get("/api/kpi")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data or "total_sales" in data
