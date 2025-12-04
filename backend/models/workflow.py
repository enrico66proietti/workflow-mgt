from sqlalchemy import Column, Integer, String, Text, DateTime, Enum
from sqlalchemy.sql import func
import enum
from database import Base


class WorkflowState(str, enum.Enum):
    ACTIVE = "Active"
    DRAFT = "Draft"
    CLOSED = "Closed"


class WorkflowItem(Base):
    __tablename__ = "workflow_items"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False, unique=True)
    description = Column(String(80), nullable=False)
    params = Column(Text, nullable=False)
    state = Column(Enum(WorkflowState), nullable=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    created_by = Column(String(255), nullable=False)
    email_user_id = Column(String(255), nullable=False)
    email_user_password = Column(String(255), nullable=False)
    prefix_bucket = Column(String(255), nullable=True)
