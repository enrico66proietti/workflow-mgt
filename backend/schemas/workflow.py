"""
Pydantic schemas for workflow API endpoints.
"""
from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Literal, Optional


class WorkflowItemCreate(BaseModel):
    """
    Schema for creating a new workflow item.
    State is automatically set to "Closed" and cannot be specified during creation.
    
    Requirements: 3.3, 3.4, 3.5, 3.6, 3.7
    """
    name: str = Field(..., max_length=100, min_length=1)
    description: str = Field(..., max_length=80, min_length=1)
    params: str = Field(..., min_length=1)
    email_user_id: str = Field(..., max_length=255, min_length=1)
    email_user_password: str = Field(..., max_length=255, min_length=1)
    prefix_bucket: Optional[str] = Field(None, max_length=255)
    
    @field_validator('name')
    @classmethod
    def validate_name(cls, v: str) -> str:
        """Validate name is not empty and within length limit."""
        if not v or not v.strip():
            raise ValueError("Name cannot be empty")
        if len(v) > 100:
            raise ValueError("Name must not exceed 100 characters")
        return v
    
    @field_validator('description')
    @classmethod
    def validate_description(cls, v: str) -> str:
        """Validate description is not empty and within length limit."""
        if not v or not v.strip():
            raise ValueError("Description cannot be empty")
        if len(v) > 80:
            raise ValueError("Description must not exceed 80 characters")
        return v
    
    @field_validator('params')
    @classmethod
    def validate_params(cls, v: str) -> str:
        """Validate params is not empty."""
        if not v or not v.strip():
            raise ValueError("Params cannot be empty")
        return v
    
    @field_validator('email_user_id')
    @classmethod
    def validate_email_user_id(cls, v: str) -> str:
        """Validate email_user_id is not empty."""
        if not v or not v.strip():
            raise ValueError("Email User ID cannot be empty")
        return v
    
    @field_validator('email_user_password')
    @classmethod
    def validate_email_user_password(cls, v: str) -> str:
        """Validate email_user_password is not empty."""
        if not v or not v.strip():
            raise ValueError("Email User Password cannot be empty")
        return v


class WorkflowItemUpdate(BaseModel):
    """
    Schema for updating an existing workflow item.
    
    Requirements: 5.2, 5.4, 5.5
    Note: name, state, and prefix_bucket cannot be updated through this endpoint
    """
    description: str = Field(..., max_length=80, min_length=1)
    params: str = Field(..., min_length=1)
    email_user_id: str = Field(..., max_length=255, min_length=1)
    email_user_password: str = Field(..., max_length=255, min_length=1)
    
    @field_validator('description')
    @classmethod
    def validate_description(cls, v: str) -> str:
        """Validate description is not empty and within length limit."""
        if not v or not v.strip():
            raise ValueError("Description must not exceed 80 characters")
        if len(v) > 80:
            raise ValueError("Description must not exceed 80 characters")
        return v
    
    @field_validator('params')
    @classmethod
    def validate_params(cls, v: str) -> str:
        """Validate params is not empty."""
        if not v or not v.strip():
            raise ValueError("Params cannot be empty")
        return v
    
    @field_validator('email_user_id')
    @classmethod
    def validate_email_user_id(cls, v: str) -> str:
        """Validate email_user_id is not empty."""
        if not v or not v.strip():
            raise ValueError("Email User ID cannot be empty")
        return v
    
    @field_validator('email_user_password')
    @classmethod
    def validate_email_user_password(cls, v: str) -> str:
        """Validate email_user_password is not empty."""
        if not v or not v.strip():
            raise ValueError("Email User Password cannot be empty")
        return v


class WorkflowItemStatusUpdate(BaseModel):
    """
    Schema for updating only the status of a workflow item.
    
    Requirements: 9.3, 9.4, 9.5
    """
    state: Literal["Active", "Draft", "Closed"]


class WorkflowItemResponse(BaseModel):
    """
    Schema for workflow item API responses.
    """
    id: int
    name: str
    description: str
    params: str
    state: str
    created_at: datetime
    updated_at: datetime
    created_by: str
    email_user_id: str
    email_user_password: str
    prefix_bucket: Optional[str] = None
    
    class Config:
        from_attributes = True
