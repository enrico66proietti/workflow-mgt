# Status-Only Update Implementation

## Summary

Implemented a new feature that allows workflows to be created with a default "Closed" status, and restricts status changes to only be made through a dedicated status update API endpoint with special permissions.

## Requirements

1. **Default Status on Creation**: New workflows are automatically created with status "Closed"
2. **No Status Field in Create Page**: The create page does not allow users to set the status
3. **No Status Field in Update Page**: The update page does not allow users to modify the status
4. **Status Button in List Page**: A "Change Status" button is available for each workflow in the list
5. **Dedicated Status API**: New PATCH endpoint `/api/workflows/{id}/status` for status-only updates
6. **Special Permission**: The status endpoint requires `status:workflows` permission

## Backend Changes

### 1. Schema Updates (`backend/schemas/workflow.py`)

- **WorkflowItemCreate**: Removed `state` field (status is now automatically set to "Closed")
- **WorkflowItemUpdate**: Removed `state` field (status cannot be updated through regular update)
- **WorkflowItemStatusUpdate**: New schema for status-only updates with single `state` field

### 2. API Endpoint Updates (`backend/routers/workflows.py`)

- **POST /api/workflows**: Modified to automatically set `state` to `WorkflowState.CLOSED` on creation
- **PUT /api/workflows/{id}**: Removed state update logic (no longer accepts state in payload)
- **PATCH /api/workflows/{id}/status**: New endpoint for status-only updates
  - Requires `status:workflows` permission
  - Accepts only `state` field in request body
  - Validates state is one of: "Active", "Draft", or "Closed"
  - Returns updated workflow item

## Frontend Changes

### 1. Create Workflow Page (`frontend/src/pages/CreateWorkflow.js`)

- Removed state field from form data
- Removed state validation
- Removed state radio buttons from UI
- Added informational message: "New workflows are automatically created with status 'Closed'"
- Updated API payload to exclude state field

### 2. Update Workflow Page (`frontend/src/pages/UpdateWorkflow.js`)

- Removed state field from form data
- Removed state validation
- Removed state radio buttons from UI
- Added informational message: "The workflow status cannot be changed from this page"
- Updated API payload to exclude state field

### 3. List Workflows Page (`frontend/src/pages/ListWorkflows.js`)

- Added "Status" column to workflow table
- Added "Change Status" button for each workflow
- Implemented status update modal with radio buttons for status selection
- Added state management for modal visibility and selected status
- Implemented `handleStatusClick`, `handleStatusUpdate`, and `handleCancelStatusUpdate` functions
- Calls new `workflowService.updateStatus()` method
- Refreshes workflow list after successful status update

### 4. API Service (`frontend/src/services/api.js`)

- Added `updateStatus(id, state)` method to `workflowService`
- Uses PATCH request to `/api/workflows/{id}/status` endpoint

### 5. CSS Updates

- **ListWorkflows.css**: Added styles for:
  - `.btn-status` - Status button styling
  - `.status-cell` - Status column cell styling
  - `.modal-overlay` - Modal backdrop
  - `.modal-content` - Modal container
  - `.modal-body` - Modal content area
  - `.modal-actions` - Modal button container
  - Radio button styling within modal

- **CreateWorkflow.css** & **UpdateWorkflow.css**: Added styles for:
  - `.info-box` - Information box container
  - `.info-text` - Information text styling

## Specification Updates

The following specification documents were already updated with the new requirements:

1. **requirements.md**: 
   - Updated Requirement 3 (Create) to specify automatic "Closed" status
   - Updated Requirement 5 (Update) to prevent state modification
   - Updated Requirement 7 (List) to include status button
   - Added Requirement 9 for status-only updates with special permissions

2. **design.md**:
   - Added PATCH `/api/workflows/{id}/status` endpoint documentation
   - Updated Create and Update endpoint documentation
   - Specified `status:workflows` permission requirement

## Testing

To test the implementation:

1. **Backend**: Start the backend server
   ```bash
   cd backend
   wsl uvicorn main:app --reload
   ```

2. **Frontend**: Start the frontend development server
   ```bash
   cd frontend
   npm start
   ```

3. **Test Scenarios**:
   - Create a new workflow → Verify it's created with "Closed" status
   - Try to update a workflow → Verify status field is not present
   - Go to workflow list → Click "Change Status" button
   - Select a new status → Verify workflow status updates
   - Verify the status update requires `status:workflows` permission

## Permission Configuration

Ensure Auth0 is configured with the `status:workflows` permission:

1. Go to Auth0 Dashboard → APIs → Your API
2. Add permission: `status:workflows`
3. Assign permission to appropriate roles/users
4. Users without this permission will receive a 403 error when attempting status updates

## Files Modified

### Backend
- `backend/schemas/workflow.py`
- `backend/routers/workflows.py`

### Frontend
- `frontend/src/pages/CreateWorkflow.js`
- `frontend/src/pages/UpdateWorkflow.js`
- `frontend/src/pages/ListWorkflows.js`
- `frontend/src/services/api.js`
- `frontend/src/pages/CreateWorkflow.css`
- `frontend/src/pages/UpdateWorkflow.css`
- `frontend/src/pages/ListWorkflows.css`

### Documentation
- `.kiro/specs/workflow-management-site/requirements.md` (already updated)
- `.kiro/specs/workflow-management-site/design.md` (already updated)

## Notes

- The status field is now completely separated from regular CRUD operations
- Only users with `status:workflows` permission can change workflow status
- The modal provides a clean UX for status changes directly from the list view
- All existing workflows will retain their current status
- The implementation follows the existing code patterns and styling conventions
