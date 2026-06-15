import pytest
from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "FastAPI service is running"}


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "fastapi"}


def test_list_items():
    response = client.get("/items")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 2


def test_read_existing_item():
    response = client.get("/items/1")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == 1
    assert data["name"] == "Report Template"


def test_read_missing_item():
    response = client.get("/items/999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Item not found"


def test_create_item():
    new_item = {
        "id": 3,
        "name": "New Custom Report",
        "description": "Created during test",
        "price": 9.99,
        "available": True,
    }
    response = client.post("/items", json=new_item)
    assert response.status_code == 201
    assert response.json() == new_item

    # verify item is persisted in the in-memory fake DB for this test session
    response = client.get("/items/3")
    assert response.status_code == 200
    assert response.json()["name"] == "New Custom Report"


def test_create_duplicate_item():
    duplicate_item = {
        "id": 1,
        "name": "Duplicate Report",
        "description": "Should fail",
        "price": 1.0,
        "available": False,
    }
    response = client.post("/items", json=duplicate_item)
    assert response.status_code == 400
    assert response.json()["detail"] == "Item already exists"
