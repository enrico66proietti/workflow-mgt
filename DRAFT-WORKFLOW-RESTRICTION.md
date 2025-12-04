# Draft Workflow Execution Restriction

## Summary

Workflows in "Draft" state cannot be executed. Only "Active" workflows can be run.

## Changes Made

### Backend Changes

**File: `backend/routers/workflows.py`**

Added validation in the `run_workflow` endpoint:

```python
# Check if workflow is in Draft state
if workflow.state == WorkflowState.DRAFT:
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=f"Cannot execute workflow '{workflow.name}' because it is in Draft state. Please change the state to Active before running."
    )
```

**Behavior:**
- Returns HTTP 400 Bad Request if attempting to run a Draft workflow
- Error message clearly explains why execution is blocked
- Suggests changing state to Active

### Frontend Changes

**File: `frontend/src/pages/RunWorkflow.js`**

Added client-side validation:

1. **Checks workflow state** before enabling Run button
2. **Disables Run button** if workflow is in Draft state
3. **Shows warning message** explaining why execution is blocked

**Warning Message:**
```
⚠️ This workflow is in Draft state and cannot be executed. 
Please change it to Active state first.
```

**File: `frontend/src/pages/RunWorkflow.css`**

Added styling for:
- Warning message (yellow background)
- Disabled button state (reduced opacity, no hover effect)

## User Experience

### When Selecting a Draft Workflow:

1. **Dropdown shows state**: "My Workflow (Draft)"
2. **Warning appears**: Yellow warning box with explanation
3. **Run button is disabled**: Grayed out, cannot be clicked
4. **Tooltip on hover**: "Cannot run Draft workflows"

### When Attempting to Run via API:

If someone tries to run a Draft workflow directly via API:
- **Status Code**: 400 Bad Request
- **Error Message**: "Cannot execute workflow 'workflow-name' because it is in Draft state. Please change the state to Active before running."

## How to Run a Draft Workflow

Users must first change the workflow state to Active:

1. Go to **Update Workflow** page
2. Select the Draft workflow
3. Change **State** from "Draft" to "Active"
4. Click **Update Workflow**
5. Now go to **Run Workflow** page
6. The workflow can now be executed

## Testing

### Test Case 1: Try to Run Draft Workflow (Frontend)
1. Create a workflow with state = "Draft"
2. Go to Run Workflow page
3. Select the Draft workflow
4. **Expected**: Warning message appears, Run button is disabled

### Test Case 2: Try to Run Draft Workflow (API)
```bash
# Create a draft workflow first, then try to run it
curl -X POST http://localhost:8000/api/workflows/1/run \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected Response:
{
  "detail": "Cannot execute workflow 'my-workflow' because it is in Draft state. Please change the state to Active before running."
}
```

### Test Case 3: Run Active Workflow
1. Create or update a workflow with state = "Active"
2. Go to Run Workflow page
3. Select the Active workflow
4. **Expected**: No warning, Run button is enabled
5. Click Run button
6. **Expected**: Workflow executes successfully

## Business Logic

**Draft State Purpose:**
- Workflows in Draft state are "work in progress"
- They may be incomplete or untested
- They should not be executed until ready

**Active State Purpose:**
- Workflows in Active state are ready for execution
- They have been reviewed and approved
- They can be safely run

## Error Messages

### Frontend Warning:
```
⚠️ This workflow is in Draft state and cannot be executed. 
Please change it to Active state first.
```

### Backend Error (400):
```json
{
  "detail": "Cannot execute workflow 'workflow-name' because it is in Draft state. Please change the state to Active before running."
}
```

### Backend Error (404):
```json
{
  "detail": "Workflow item with id X not found"
}
```

## Visual Indicators

- **Draft workflows in dropdown**: Shows "(Draft)" suffix
- **Warning message**: Yellow background with ⚠️ icon
- **Disabled button**: Grayed out, reduced opacity
- **Hover tooltip**: Explains why button is disabled

## Related Requirements

This implements the business rule that Draft workflows are not ready for execution and must be explicitly set to Active state before they can be run.
