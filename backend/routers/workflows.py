"""
Workflow CRUD API endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.dependencies import get_current_user_id, require_permission
from schemas.workflow import (
    WorkflowItemCreate,
    WorkflowItemUpdate,
    WorkflowItemStatusUpdate,
    WorkflowItemResponse
)
from models.workflow import WorkflowItem, WorkflowState

router = APIRouter(prefix="/api/workflows", tags=["workflows"])


@router.post("", response_model=WorkflowItemResponse, status_code=status.HTTP_201_CREATED)
def create_workflow(
    workflow_data: WorkflowItemCreate,
    token_payload: dict = Depends(require_permission("create:workflows")),
    db: Session = Depends(get_db)
):
    """
    Create a new workflow item.
    
    Requires permission: create:workflows
    
    Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8
    """
    user_id = token_payload.get("sub")
    try:
        # Check if name already exists
        existing = db.query(WorkflowItem).filter(WorkflowItem.name == workflow_data.name).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Workflow with name '{workflow_data.name}' already exists"
            )
        
        # Set prefix_bucket: if not provided, use name + "_"
        prefix_bucket = workflow_data.prefix_bucket if workflow_data.prefix_bucket else f"{workflow_data.name}_"
        
        # Create new workflow item with state automatically set to "Closed"
        new_workflow = WorkflowItem(
            name=workflow_data.name,
            description=workflow_data.description,
            params=workflow_data.params,
            state=WorkflowState.CLOSED,  # Always set to Closed on creation
            created_by=user_id,
            email_user_id=workflow_data.email_user_id,
            email_user_password=workflow_data.email_user_password,
            prefix_bucket=prefix_bucket
        )
        
        db.add(new_workflow)
        db.commit()
        db.refresh(new_workflow)
        
        return new_workflow
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create workflow item: {str(e)}"
        )



@router.get("", response_model=List[WorkflowItemResponse])
def list_workflows(
    token_payload: dict = Depends(require_permission("read:workflows")),
    db: Session = Depends(get_db)
):
    """
    List all workflow items.
    
    Requires permission: read:workflows
    
    Requirements: 7.1, 7.2, 7.4
    """
    try:
        workflows = db.query(WorkflowItem).all()
        return workflows
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve workflow items: {str(e)}"
        )



@router.get("/{id}", response_model=WorkflowItemResponse)
def read_workflow(
    id: int,
    token_payload: dict = Depends(require_permission("read:workflows")),
    db: Session = Depends(get_db)
):
    """
    Read a single workflow item by ID.
    
    Requires permission: read:workflows
    
    Requirements: 4.1, 4.2, 4.3, 4.4
    """
    try:
        workflow = db.query(WorkflowItem).filter(WorkflowItem.id == id).first()
        
        if not workflow:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Workflow item with id {id} not found"
            )
        
        return workflow
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve workflow item: {str(e)}"
        )



@router.put("/{id}", response_model=WorkflowItemResponse)
def update_workflow(
    id: int,
    workflow_data: WorkflowItemUpdate,
    token_payload: dict = Depends(require_permission("update:workflows")),
    db: Session = Depends(get_db)
):
    """
    Update an existing workflow item.
    
    Requires permission: update:workflows
    
    Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7
    """
    try:
        workflow = db.query(WorkflowItem).filter(WorkflowItem.id == id).first()
        
        if not workflow:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Workflow item with id {id} not found"
            )
        
        # Update fields (name, state, and prefix_bucket cannot be updated)
        workflow.description = workflow_data.description
        workflow.params = workflow_data.params
        workflow.email_user_id = workflow_data.email_user_id
        workflow.email_user_password = workflow_data.email_user_password
        
        db.commit()
        db.refresh(workflow)
        
        return workflow
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update workflow item: {str(e)}"
        )



@router.patch("/{id}/status", response_model=WorkflowItemResponse)
def update_workflow_status(
    id: int,
    status_data: WorkflowItemStatusUpdate,
    token_payload: dict = Depends(require_permission("status:workflows")),
    db: Session = Depends(get_db)
):
    """
    Update only the status of a workflow item.
    
    Requires permission: status:workflows
    
    Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6
    """
    try:
        workflow = db.query(WorkflowItem).filter(WorkflowItem.id == id).first()
        
        if not workflow:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Workflow item with id {id} not found"
            )
        
        # Update only the state field
        workflow.state = WorkflowState(status_data.state)
        
        db.commit()
        db.refresh(workflow)
        
        return workflow
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update workflow status: {str(e)}"
        )


@router.delete("/{id}")
def delete_workflow(
    id: int,
    token_payload: dict = Depends(require_permission("delete:workflows")),
    db: Session = Depends(get_db)
):
    """
    Delete a workflow item.
    
    Requires permission: delete:workflows
    
    Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
    """
    try:
        workflow = db.query(WorkflowItem).filter(WorkflowItem.id == id).first()
        
        if not workflow:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Workflow item with id {id} not found"
            )
        
        db.delete(workflow)
        db.commit()
        
        return {"message": f"Workflow item {id} successfully deleted"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete workflow item: {str(e)}"
        )



@router.post("/{id}/run")
def run_workflow(
    id: int,
    token_payload: dict = Depends(require_permission("run:workflows")),
    db: Session = Depends(get_db)
):
    """
    Execute a workflow item.
    
    Requires permission: run:workflows
    
    Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
    """
    try:
        workflow = db.query(WorkflowItem).filter(WorkflowItem.id == id).first()
        
        if not workflow:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Workflow item with id {id} not found"
            )
        
        # Check if workflow is in Draft state
        if workflow.state == WorkflowState.DRAFT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot execute workflow '{workflow.name}' because it is in Draft state. Please change the state to Active before running."
            )
        
        # Placeholder workflow execution logic
        # In a real implementation, this would execute the workflow based on params
        execution_result = {
            "workflow_id": workflow.id,
            "name": workflow.name,
            "description": workflow.description,
            "status": "completed",
            "message": f"Workflow '{workflow.name}' executed successfully",
            "params_used": workflow.params
        }
        
        return execution_result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to execute workflow: {str(e)}"
        )
