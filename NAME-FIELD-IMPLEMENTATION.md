# Workflow Name Field Implementation

## Summary

Added a "name" field to workflow items throughout the entire system.

## Changes Made

### Backend Changes

1. **Database Model** (`backend/models/workflow.py`)
   - Added `name` column (String(100), NOT NULL, UNIQUE)
   - Name must be unique across all workflows

2. **Pydantic Schemas** (`backend/schemas/workflow.py`)
   - Added `name` field to `WorkflowItemCreate` schema (required, max 100 chars)
   - Added `name` field to `WorkflowItemResponse` schema
   - `WorkflowItemUpdate` schema does NOT include name (cannot be modified)

3. **API Endpoint** (`backend/routers/workflows.py`)
   - Updated create endpoint to check for duplicate names
   - Returns 400 error if name already exists

4. **Migration Script** (`backend/migrate_add_name.py`)
   - Adds name column to existing database
   - Generates unique names for existing records (description + ID)
   - Applies NOT NULL and UNIQUE constraints

### Frontend Changes

1. **CreateWorkflow Page**
   - Added name input field (required, max 100 chars)
   - Added character counter for name field
   - Added validation for name field
   - Name is sent to API when creating workflow

2. **UpdateWorkflow Page**
   - Added name field as READ-ONLY (disabled input)
   - Shows message: "Name cannot be modified after creation"
   - Name is displayed but not editable
   - Name is NOT sent to API when updating

3. **ListWorkflows Page**
   - Added "Name" column to the table
   - Shows name before description

4. **ReadWorkflow, DeleteWorkflow, RunWorkflow Pages**
   - Will display name field when workflow details are shown
   - No changes needed (they use the API response which now includes name)

5. **CSS Styling**
   - Added `.readonly-field` class for disabled name input
   - Added `.info-text` class for helper text

## Database Migration

### IMPORTANT: Run Migration Before Starting Backend

Before starting the backend server, you MUST run the migration script to add the name field to existing workflows:

```bash
cd backend
wsl python migrate_add_name.py
```

This will:
1. Add the `name` column to the `workflow_items` table
2. Generate unique names for all existing workflows (format: "description-ID")
3. Apply NOT NULL and UNIQUE constraints

### What Happens to Existing Data

Existing workflows will get auto-generated names like:
- "My First Workflow-1"
- "Test Workflow-2"
- "Production Workflow-3"

Users can create new workflows with custom names, but existing workflows keep their auto-generated names (which cannot be changed).

## Field Specifications

### Name Field
- **Type**: String
- **Max Length**: 100 characters
- **Required**: Yes
- **Unique**: Yes (no two workflows can have the same name)
- **Modifiable**: No (cannot be changed after creation)
- **Validation**: Cannot be empty, must be unique

### Behavior
- **Create**: User must provide a unique name
- **Read**: Name is displayed
- **Update**: Name is shown as read-only, cannot be modified
- **Delete**: Name is shown for confirmation
- **List**: Name is shown in the table

## API Changes

### Create Workflow (POST /api/workflows)
**Request Body:**
```json
{
  "name": "my-unique-workflow",
  "description": "My workflow description",
  "params": "param1=value1",
  "state": "Active"
}
```

**Error Response (duplicate name):**
```json
{
  "detail": "Workflow with name 'my-unique-workflow' already exists"
}
```

### Update Workflow (PUT /api/workflows/{id})
**Request Body (name NOT included):**
```json
{
  "description": "Updated description",
  "params": "updated params",
  "state": "Draft"
}
```

### Get Workflow (GET /api/workflows/{id})
**Response:**
```json
{
  "id": 1,
  "name": "my-unique-workflow",
  "description": "My workflow description",
  "params": "param1=value1",
  "state": "Active",
  "created_at": "2024-01-01T00:00:00",
  "updated_at": "2024-01-01T00:00:00",
  "created_by": "user123"
}
```

## Testing

After migration, test the following:

1. **Create new workflow with name** - Should work
2. **Create workflow with duplicate name** - Should fail with 400 error
3. **Update workflow** - Name should be read-only, not sent to API
4. **List workflows** - Should show name column
5. **View workflow details** - Should show name field

## Rollback (if needed)

If you need to rollback the migration:

```sql
-- Remove name column
ALTER TABLE workflow_items DROP COLUMN name;
```

Note: This will lose all name data. Make a backup first!

## Next Steps

1. Run the migration script
2. Restart the backend server
3. Restart the frontend
4. Test creating a new workflow with a name
5. Verify existing workflows have auto-generated names
