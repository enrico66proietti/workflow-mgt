"""
Unit tests for workflow API endpoints.
Tests all CRUD operations with valid and invalid data.
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from database import Base, get_db
from models.workflow import WorkflowItem, WorkflowState
from auth.dependencies import get_current_user_id


# Test database setup
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    """Override database dependency for testing"""
    try:
        db = TestSessionLocal()
        yield db
    finally:
        db.close()


def mock_get_current_user_id():
    """Mock authentication to return test user ID"""
    return "auth0|test_user_123"


@pytest.fixture(scope="function")
def client():
    """Create test client with fresh database"""
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    # Override dependencies
    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user_id] = mock_get_current_user_id
    
    yield TestClient(app)
    
    # Cleanup
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


# Test Create Workflow Endpoint

def test_create_workflow_with_valid_data(client):
    """Test Create workflow endpoint with valid data"""
    workflow_data = {
        "description": "Test workflow item",
        "params": "param1: value1\nparam2: value2",
        "state": "Active"
    }
    
    response = client.post("/api/workflows", json=workflow_data)
    
    assert response.status_code == 201
    data = response.json()
    assert data["description"] == workflow_data["description"]
    assert data["params"] == workflow_data["params"]
    assert data["state"] == workflow_data["state"]
    assert data["created_by"] == "auth0|test_user_123"
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data


def test_create_workflow_with_draft_state(client):
    """Test Create workflow endpoint with Draft state"""
    workflow_data = {
        "description": "Draft workflow",
        "params": "draft params",
        "state": "Draft"
    }
    
    response = client.post("/api/workflows", json=workflow_data)
    
    assert response.status_code == 201
    data = response.json()
    assert data["state"] == "Draft"


def test_create_workflow_with_max_description_length(client):
    """Test Create workflow endpoint with 80 character description"""
    workflow_data = {
        "description": "A" * 80,
        "params": "test params",
        "state": "Active"
    }
    
    response = client.post("/api/workflows", json=workflow_data)
    
    assert response.status_code == 201
    data = response.json()
    assert len(data["description"]) == 80


def test_create_workflow_with_description_too_long(client):
    """Test Create workflow endpoint with description exceeding 80 characters"""
    workflow_data = {
        "description": "A" * 81,
        "params": "test params",
        "state": "Active"
    }
    
    response = client.post("/api/workflows", json=workflow_data)
    
    assert response.status_code == 422  # Validation error


def test_create_workflow_with_empty_description(client):
    """Test Create workflow endpoint with empty description"""
    workflow_data = {
        "description": "",
        "params": "test params",
        "state": "Active"
    }
    
    response = client.post("/api/workflows", json=workflow_data)
    
    assert response.status_code == 422  # Validation error


def test_create_workflow_with_empty_params(client):
    """Test Create workflow endpoint with empty params"""
    workflow_data = {
        "description": "Test workflow",
        "params": "",
        "state": "Active"
    }
    
    response = client.post("/api/workflows", json=workflow_data)
    
    assert response.status_code == 422  # Validation error


def test_create_workflow_with_invalid_state(client):
    """Test Create workflow endpoint with invalid state value"""
    workflow_data = {
        "description": "Test workflow",
        "params": "test params",
        "state": "InvalidState"
    }
    
    response = client.post("/api/workflows", json=workflow_data)
    
    assert response.status_code == 422  # Validation error


def test_create_workflow_with_missing_fields(client):
    """Test Create workflow endpoint with missing required fields"""
    # Missing description
    response = client.post("/api/workflows", json={
        "params": "test params",
        "state": "Active"
    })
    assert response.status_code == 422
    
    # Missing params
    response = client.post("/api/workflows", json={
        "description": "Test",
        "state": "Active"
    })
    assert response.status_code == 422
    
    # Missing state
    response = client.post("/api/workflows", json={
        "description": "Test",
        "params": "test params"
    })
    assert response.status_code == 422


# Test List Workflows Endpoint

def test_list_workflows_with_empty_database(client):
    """Test List workflows endpoint with empty database"""
    response = client.get("/api/workflows")
    
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 0


def test_list_workflows_with_populated_database(client):
    """Test List workflows endpoint with populated database"""
    # Create test workflows via API
    for i in range(5):
        workflow_data = {
            "description": f"Workflow {i}",
            "params": f"params_{i}",
            "state": "Active" if i % 2 == 0 else "Draft"
        }
        client.post("/api/workflows", json=workflow_data)
    
    response = client.get("/api/workflows")
    
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 5
    
    # Verify each item has description and state
    for item in data:
        assert "description" in item
        assert "state" in item
        assert item["state"] in ["Active", "Draft"]


# Test Read Workflow Endpoint

def test_read_workflow_with_existing_id(client):
    """Test Read workflow endpoint with existing workflow ID"""
    # Create test workflow
    workflow_data = {
        "description": "Test workflow",
        "params": "test params",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    response = client.get(f"/api/workflows/{workflow_id}")
    
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == workflow_id
    assert data["description"] == "Test workflow"
    assert data["params"] == "test params"
    assert data["state"] == "Active"


def test_read_workflow_with_non_existing_id(client):
    """Test Read workflow endpoint with non-existing workflow ID"""
    response = client.get("/api/workflows/99999")
    
    assert response.status_code == 404
    data = response.json()
    assert "detail" in data
    assert "not found" in data["detail"].lower()


# Test Update Workflow Endpoint

def test_update_workflow_with_valid_data(client):
    """Test Update workflow endpoint with valid data"""
    # Create test workflow
    workflow_data = {
        "description": "Original description",
        "params": "original params",
        "state": "Draft"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    update_data = {
        "description": "Updated description",
        "params": "updated params",
        "state": "Active"
    }
    
    response = client.put(f"/api/workflows/{workflow_id}", json=update_data)
    
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == workflow_id
    assert data["description"] == "Updated description"
    assert data["params"] == "updated params"
    assert data["state"] == "Active"


def test_update_workflow_with_max_description_length(client):
    """Test Update workflow endpoint with 80 character description"""
    # Create test workflow
    workflow_data = {
        "description": "Original",
        "params": "params",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    update_data = {
        "description": "B" * 80,
        "params": "updated params",
        "state": "Active"
    }
    
    response = client.put(f"/api/workflows/{workflow_id}", json=update_data)
    
    assert response.status_code == 200
    data = response.json()
    assert len(data["description"]) == 80


def test_update_workflow_with_description_too_long(client):
    """Test Update workflow endpoint with description exceeding 80 characters"""
    # Create test workflow
    workflow_data = {
        "description": "Original",
        "params": "params",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    update_data = {
        "description": "B" * 81,
        "params": "updated params",
        "state": "Active"
    }
    
    response = client.put(f"/api/workflows/{workflow_id}", json=update_data)
    
    assert response.status_code == 422  # Validation error


def test_update_workflow_with_empty_description(client):
    """Test Update workflow endpoint with empty description"""
    # Create test workflow
    workflow_data = {
        "description": "Original",
        "params": "params",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    update_data = {
        "description": "",
        "params": "updated params",
        "state": "Active"
    }
    
    response = client.put(f"/api/workflows/{workflow_id}", json=update_data)
    
    assert response.status_code == 422  # Validation error


def test_update_workflow_with_invalid_state(client):
    """Test Update workflow endpoint with invalid state value"""
    # Create test workflow
    workflow_data = {
        "description": "Original",
        "params": "params",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    update_data = {
        "description": "Updated",
        "params": "updated params",
        "state": "InvalidState"
    }
    
    response = client.put(f"/api/workflows/{workflow_id}", json=update_data)
    
    assert response.status_code == 422  # Validation error


def test_update_workflow_with_non_existing_id(client):
    """Test Update workflow endpoint with non-existing workflow ID"""
    update_data = {
        "description": "Updated",
        "params": "updated params",
        "state": "Active"
    }
    
    response = client.put("/api/workflows/99999", json=update_data)
    
    assert response.status_code == 404
    data = response.json()
    assert "detail" in data
    assert "not found" in data["detail"].lower()


# Test Delete Workflow Endpoint

def test_delete_workflow_with_existing_id(client):
    """Test Delete workflow endpoint with existing workflow ID"""
    # Create test workflow
    workflow_data = {
        "description": "To be deleted",
        "params": "params",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    response = client.delete(f"/api/workflows/{workflow_id}")
    
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert "deleted" in data["message"].lower()
    
    # Verify workflow is actually deleted
    verify_response = client.get(f"/api/workflows/{workflow_id}")
    assert verify_response.status_code == 404


def test_delete_workflow_with_non_existing_id(client):
    """Test Delete workflow endpoint with non-existing workflow ID"""
    response = client.delete("/api/workflows/99999")
    
    assert response.status_code == 404
    data = response.json()
    assert "detail" in data
    assert "not found" in data["detail"].lower()


# Test Run Workflow Endpoint

def test_run_workflow_with_existing_id(client):
    """Test Run workflow endpoint with existing workflow ID"""
    # Create test workflow
    workflow_data = {
        "description": "Runnable workflow",
        "params": "execution params",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    response = client.post(f"/api/workflows/{workflow_id}/run")
    
    assert response.status_code == 200
    data = response.json()
    assert "workflow_id" in data
    assert data["workflow_id"] == workflow_id
    assert "status" in data
    assert data["status"] == "completed"
    assert "message" in data
    assert "params_used" in data


def test_run_workflow_with_non_existing_id(client):
    """Test Run workflow endpoint with non-existing workflow ID"""
    response = client.post("/api/workflows/99999/run")
    
    assert response.status_code == 404
    data = response.json()
    assert "detail" in data
    assert "not found" in data["detail"].lower()


def test_run_workflow_execution_flow(client):
    """Test Run workflow endpoint execution flow returns expected result structure"""
    # Create test workflow with specific params
    workflow_data = {
        "description": "Complex workflow",
        "params": "step1: action1\nstep2: action2",
        "state": "Active"
    }
    create_response = client.post("/api/workflows", json=workflow_data)
    workflow_id = create_response.json()["id"]
    
    response = client.post(f"/api/workflows/{workflow_id}/run")
    
    assert response.status_code == 200
    data = response.json()
    
    # Verify execution result structure
    assert data["workflow_id"] == workflow_id
    assert data["description"] == "Complex workflow"
    assert data["status"] == "completed"
    assert "executed successfully" in data["message"]
    assert data["params_used"] == "step1: action1\nstep2: action2"
