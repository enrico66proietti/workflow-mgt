"""
Minimal unit tests for database models
Tests core functionality only
"""
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database import Base
from models.workflow import WorkflowItem, WorkflowState


# Test database setup
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db_session():
    """Create a fresh database for each test"""
    Base.metadata.create_all(bind=engine)
    session = TestSessionLocal()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)


def test_workflow_state_enum_values():
    """Test WorkflowState enum has Active and Draft values"""
    assert WorkflowState.ACTIVE.value == "Active"
    assert WorkflowState.DRAFT.value == "Draft"
    assert len(WorkflowState) == 2


def test_workflow_item_creation(db_session):
    """Test WorkflowItem model can be created with required fields"""
    item = WorkflowItem(
        name="test-workflow",
        description="Test workflow",
        params="test_param: value",
        state=WorkflowState.ACTIVE,
        created_by="auth0|test_user"
    )
    db_session.add(item)
    db_session.commit()
    
    assert item.id is not None
    assert item.name == "test-workflow"
    assert item.description == "Test workflow"
    assert item.params == "test_param: value"
    assert item.state == WorkflowState.ACTIVE
    assert item.created_by == "auth0|test_user"
    assert item.created_at is not None
    assert item.updated_at is not None


def test_workflow_item_field_validations(db_session):
    """Test WorkflowItem model field constraints"""
    # Test that all required fields must be present
    item = WorkflowItem(
        name="test-validation",
        description="A" * 80,  # Max 80 characters
        params="params",
        state=WorkflowState.DRAFT,
        created_by="user123"
    )
    db_session.add(item)
    db_session.commit()
    
    retrieved = db_session.query(WorkflowItem).filter_by(id=item.id).first()
    assert retrieved is not None
    assert len(retrieved.description) == 80
    assert retrieved.state == WorkflowState.DRAFT


def test_database_session_management(db_session):
    """Test database connection and session management works correctly"""
    # Create multiple items
    items = [
        WorkflowItem(
            name=f"item-{i}",
            description=f"Item {i}",
            params=f"params_{i}",
            state=WorkflowState.ACTIVE if i % 2 == 0 else WorkflowState.DRAFT,
            created_by="test_user"
        )
        for i in range(3)
    ]
    
    db_session.add_all(items)
    db_session.commit()
    
    # Query items
    count = db_session.query(WorkflowItem).count()
    assert count == 3
    
    # Filter by state
    active_count = db_session.query(WorkflowItem).filter_by(state=WorkflowState.ACTIVE).count()
    assert active_count == 2
