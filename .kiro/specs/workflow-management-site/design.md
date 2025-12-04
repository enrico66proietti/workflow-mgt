# Design Document

## Overview

The workflow management site is a web application that provides secure authentication via Auth0 and comprehensive CRUD operations for workflow items. The application follows a modern single-page application (SPA) architecture with a React frontend and a RESTful API backend. The system is organized into two main sections: an authentication landing page and a protected dashboard with workflow management capabilities.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    User[User Browser]
    Auth0[Auth0 Service]
    Frontend[React Frontend]
    Backend[REST API Backend]
    DB[(Database)]
    
    User -->|Login/Logout| Frontend
    Frontend -->|Auth Request| Auth0
    Auth0 -->|Token| Frontend
    Frontend -->|API Calls + Token| Backend
    Backend -->|Verify Token| Auth0
    Backend -->|CRUD Operations| DB
```

### Technology Stack

**Frontend:**
- React 18+ for UI components
- React Router for navigation
- Auth0 React SDK for authentication
- Axios for HTTP requests
- CSS Modules or Styled Components for styling

**Backend:**
- Python 3.9+ with FastAPI framework
- Auth0 SDK for token verification
- SQLAlchemy ORM for database operations
- FastAPI middleware for authentication

**Database:**
- SQLite for workflow item storage

## Components and Interfaces

### Frontend Components

#### 1. Landing Page Component
- **Purpose**: Entry point for unauthenticated users
- **Features**:
  - Auth0 login button
  - Logout button (when authenticated)
  - Redirect logic based on authentication state
- **Routes**: `/` (root path)

#### 2. Dashboard Component
- **Purpose**: Main navigation hub after authentication
- **Features**:
  - Display user authentication status
  - Navigation menu with 6 options:
    - Create Workflow Item
    - Read Workflow Item
    - Update Workflow Item
    - Delete Workflow Item
    - List Workflow Items
    - Run Workflow
  - Protected route (requires authentication)
- **Routes**: `/dashboard`

#### 3. Create Workflow Component
- **Purpose**: Form for creating new workflow items
- **Features**:
  - Name input field (100 character limit with counter, unique validation)
  - Description input field (80 character limit with counter)
  - Params textarea field
  - Email User ID input field (required)
  - Email User Password input field (required, password type)
  - Prefix Bucket input field (optional, defaults to name + "_" if not provided)
  - State is automatically set to "Closed" (not displayed or editable on create page)
  - Form validation
  - Submit button
  - Success/error message display
- **Routes**: `/workflow/create`

#### 4. Read Workflow Component
- **Purpose**: Display workflow item details
- **Features**:
  - Workflow item selector (dropdown or search)
  - Display Name field
  - Display Description field
  - Display Params field
  - Display State field
  - Display Email User ID field
  - Display Email User Password field (masked)
  - Display Prefix Bucket field
  - Error handling for non-existent items
- **Routes**: `/workflow/read/:id?`

#### 5. Update Workflow Component
- **Purpose**: Edit existing workflow items
- **Features**:
  - Workflow item selector
  - Pre-populated Name field (read-only, cannot be modified)
  - Pre-populated Description field (80 character limit)
  - Pre-populated Params field
  - Pre-populated Email User ID field (required, can be updated)
  - Pre-populated Email User Password field (required, can be updated, password type)
  - Pre-populated Prefix Bucket field (read-only, cannot be modified)
  - State field is not displayed or editable on update page
  - Form validation
  - Update button
  - Success/error message display
- **Routes**: `/workflow/update/:id?`

#### 6. Delete Workflow Component
- **Purpose**: Remove workflow items
- **Features**:
  - Workflow item selector
  - Display item details for confirmation
  - Confirmation dialog
  - Delete button
  - Success/error message display
- **Routes**: `/workflow/delete/:id?`

#### 7. List Workflows Component
- **Purpose**: Display all workflow items
- **Features**:
  - Table/list view of all workflow items
  - Display Description and State for each item
  - State button for each item that allows changing state (Active, Draft, or Closed)
  - Action buttons (View, Edit, Delete, Run) for each item
  - Empty state message
  - Navigation to other CRUD operations
  - State button calls dedicated status-only update API
- **Routes**: `/workflow/list`

#### 8. Run Workflow Component
- **Purpose**: Execute workflow items
- **Features**:
  - Workflow item selector
  - Run button
  - Execution status indicator
  - Result display area
  - Error handling
- **Routes**: `/workflow/run/:id?`

#### 9. Protected Route Component
- **Purpose**: Wrapper for authenticated routes
- **Features**:
  - Check authentication status
  - Redirect to landing page if not authenticated
  - Render child components if authenticated

### Backend API Endpoints

#### Authentication Dependency
```python
Dependency: verify_token
- Extracts JWT token from Authorization header
- Verifies token with Auth0
- Returns user info from token
- Raises HTTPException 401 if token is invalid
```

#### Workflow API Endpoints

```python
POST /api/workflows
- Create new workflow item
- Body: { 
    name: str, 
    description: str, 
    params: str, 
    email_user_id: str,
    email_user_password: str,
    prefix_bucket?: str
  }
- Validation: name max 100 chars and unique, description max 80 chars, required fields (name, description, params, email_user_id, email_user_password)
- Default: state is automatically set to "Closed", prefix_bucket defaults to name + "_" if not provided
- Returns: Created workflow item with ID
- Requires: Authentication

GET /api/workflows
- List all workflow items
- Returns: List of workflow items with name, description, state, and optional fields
- Requires: Authentication

GET /api/workflows/{id}
- Read single workflow item
- Returns: Workflow item details (name, description, params, state, email/storage config) or 404
- Requires: Authentication

PUT /api/workflows/{id}
- Update workflow item
- Body: { 
    description: str, 
    params: str, 
    email_user_id: str,
    email_user_password: str
  }
- Validation: description max 80 chars, required fields (description, params, email_user_id, email_user_password)
- Note: name, state, and prefix_bucket fields cannot be updated through this endpoint
- Returns: Updated workflow item or 404
- Requires: Authentication

PATCH /api/workflows/{id}/status
- Update only the state of a workflow item
- Body: { 
    state: str
  }
- Validation: state must be "Active", "Draft", or "Closed"
- Note: Only the state field can be updated through this endpoint
- Returns: Updated workflow item or 404
- Requires: Authentication with "status:workflows" permission

DELETE /api/workflows/{id}
- Delete workflow item
- Returns: Success message or 404
- Requires: Authentication

POST /api/workflows/{id}/run
- Execute workflow item
- Returns: Execution status and result
- Requires: Authentication
```

## Data Models

### Workflow Item Model

```typescript
interface WorkflowItem {
  id: string;                              // Unique identifier (auto-increment integer)
  name: string;                            // Unique workflow name, max 100 characters
  description: string;                     // Max 80 characters
  params: string;                          // Longer text field for parameters
  state: "Active" | "Draft" | "Closed";    // Workflow state (defaults to "Closed" on creation)
  createdAt: Date;                         // Timestamp of creation
  updatedAt: Date;                         // Timestamp of last update
  createdBy: string;                       // User ID from Auth0
  emailUserId: string;                     // Required email user ID for workflow execution (can be updated)
  emailUserPassword: string;               // Required email password for workflow execution (can be updated)
  prefixBucket: string;                    // Storage bucket prefix (defaults to name + "_", cannot be updated)
}
```

### Database Schema

**SQLite Schema:**
```sql
CREATE TABLE workflow_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(80) NOT NULL,
  params TEXT NOT NULL,
  state VARCHAR(10) NOT NULL DEFAULT 'Closed' CHECK(state IN ('Active', 'Draft', 'Closed')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(255) NOT NULL,
  email_user_id VARCHAR(255) NOT NULL,
  email_user_password VARCHAR(255) NOT NULL,
  prefix_bucket VARCHAR(255)
);
```

**SQLAlchemy Model:**
```python
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum
from sqlalchemy.sql import func
import enum

class WorkflowState(str, enum.Enum):
    ACTIVE = "Active"
    DRAFT = "Draft"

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
```

## Authentication Flow

### Login Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Auth0
    participant Backend
    
    User->>Frontend: Click Login
    Frontend->>Auth0: Redirect to Auth0 Login
    Auth0->>User: Show Login Form
    User->>Auth0: Submit Credentials
    Auth0->>Frontend: Redirect with Token
    Frontend->>Frontend: Store Token
    Frontend->>Backend: API Call with Token
    Backend->>Auth0: Verify Token
    Auth0->>Backend: Token Valid
    Backend->>Frontend: Protected Data
    Frontend->>User: Show Dashboard
```

### Logout Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Auth0
    
    User->>Frontend: Click Logout
    Frontend->>Frontend: Clear Token
    Frontend->>Auth0: Logout Request
    Auth0->>Frontend: Logout Confirmation
    Frontend->>User: Redirect to Landing Page
```

## Error Handling

### Frontend Error Handling
- **Network Errors**: Display user-friendly message, retry option
- **Validation Errors**: Inline field validation with error messages
- **Authentication Errors**: Redirect to login, clear invalid tokens
- **404 Errors**: Display "Item not found" message
- **500 Errors**: Display generic error message, log details

### Backend Error Handling
- **Validation Errors**: Raise HTTPException 400 with detailed error messages
- **Authentication Errors**: Raise HTTPException 401 with error message
- **Not Found Errors**: Raise HTTPException 404 with error message
- **Database Errors**: Raise HTTPException 500, log error details
- **Auth0 Errors**: Raise HTTPException 503, log error details

### Error Response Format
```typescript
interface ErrorResponse {
  error: string;           // Error type
  message: string;         // User-friendly message
  details?: any;          // Additional error details (dev mode only)
}
```

## Testing Strategy

### Unit Tests
- **Frontend Components**: Test rendering, user interactions, state management
- **Backend API Handlers**: Test request processing, validation, database operations
- **Validation Functions**: Test description length, required fields
- **Authentication Middleware**: Test token verification, error cases

### Integration Tests
- **API Endpoints**: Test full request/response cycle
- **Auth0 Integration**: Test login/logout flows
- **Database Operations**: Test CRUD operations with test database

### End-to-End Tests
- **User Flows**: Test complete workflows from login to CRUD operations
- **Authentication Flow**: Test login, protected routes, logout
- **Workflow Management**: Test create, read, update, delete, list, run operations

### Test Coverage Goals
- Minimum 80% code coverage for backend
- Minimum 70% code coverage for frontend
- 100% coverage for critical authentication paths

## Database Migration

### Migration History

**Migration 1: Add Email and Storage Configuration Fields (2024)**

Added three fields to support email and storage configuration for workflow execution:
- `email_user_id` (VARCHAR(255), initially nullable) - Email user ID for workflow execution
- `email_user_password` (VARCHAR(255), initially nullable) - Email password for workflow execution  
- `prefix_bucket` (VARCHAR(255), nullable) - Storage bucket prefix for workflow data

Migration script: `backend/migrate_add_email_fields.py`

**Migration 2: Make Email Fields Required (2024)**

Made email fields mandatory:
- `email_user_id` changed to NOT NULL
- `email_user_password` changed to NOT NULL
- Both fields can be updated after creation

Migration script: `backend/migrate_make_email_password_required.py`

Existing workflows with NULL values will be updated with default values before applying constraints.

**Security Note**: The `email_user_password` field stores sensitive data. Consider implementing encryption at rest for production deployments.

## Security Considerations

### Authentication Security
- Use Auth0 for secure authentication
- Store tokens securely (httpOnly cookies or secure localStorage)
- Implement token refresh mechanism
- Validate tokens on every API request

### API Security
- Implement rate limiting
- Validate all input data
- Sanitize user inputs to prevent injection attacks
- Use HTTPS for all communications
- Implement CORS with specific origin restrictions

### Data Security
- Encrypt sensitive data at rest
- Use parameterized queries to prevent SQL injection
- Implement proper access control (users can only access their own workflows)
- Log security events for audit purposes

## Performance Considerations

### Frontend Optimization
- Lazy load route components
- Implement pagination for workflow list (if list grows large)
- Cache workflow data with appropriate invalidation
- Minimize bundle size with code splitting

### Backend Optimization
- Implement database indexing on frequently queried fields (created_by, id)
- Use SQLAlchemy session management efficiently
- Implement caching for frequently accessed data
- Optimize database queries with proper filtering

### Scalability
- Design stateless FastAPI for horizontal scaling
- Use async endpoints where appropriate
- Implement API response caching where appropriate
- Consider CDN for static assets
- Note: SQLite is suitable for development/small deployments; consider PostgreSQL for production scaling
