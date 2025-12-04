# Database Migration Summary

## Date: 2024

## Changes Made

Added 3 new fields to the `workflow_items` table:

1. **email_user_id** (VARCHAR(255), nullable)
2. **email_user_password** (VARCHAR(255), nullable)
3. **prefix_bucket** (VARCHAR(255), nullable)

## Files Modified

### 1. Database Model (`backend/models/workflow.py`)
- Added 3 new columns to the `WorkflowItem` model
- All fields are nullable (optional)

### 2. Pydantic Schemas (`backend/schemas/workflow.py`)
- Updated `WorkflowItemCreate` schema to include new fields
- Updated `WorkflowItemUpdate` schema to include new fields
- Updated `WorkflowItemResponse` schema to include new fields
- All new fields are optional with default value of `None`

### 3. API Endpoints (`backend/routers/workflows.py`)
- Updated `create_workflow` endpoint to handle new fields
- Updated `update_workflow` endpoint to handle new fields
- Fields are automatically included in responses

### 4. Tests (`backend/test_models.py`)
- Updated all tests to include the required `name` field
- All tests passing successfully

## Migration Script

Created `backend/migrate_add_email_fields.py` to add the new columns to existing databases.

### Running the Migration

```bash
python backend/migrate_add_email_fields.py
```

The script:
- Checks if columns already exist (safe to run multiple times)
- Adds missing columns
- Displays current table structure
- Provides clear success/error messages

## Database Schema

Current `workflow_items` table structure:

| Column | Type | Nullable | Notes |
|--------|------|----------|-------|
| id | INTEGER | No | Primary Key |
| name | VARCHAR(100) | No | Unique |
| description | VARCHAR(80) | No | |
| params | TEXT | No | |
| state | VARCHAR(10) | No | Enum: Active/Draft |
| created_at | TIMESTAMP | Yes | Auto-generated |
| updated_at | TIMESTAMP | Yes | Auto-updated |
| created_by | VARCHAR(255) | No | User ID |
| **email_user_id** | **VARCHAR(255)** | **Yes** | **NEW** |
| **email_user_password** | **VARCHAR(255)** | **Yes** | **NEW** |
| **prefix_bucket** | **VARCHAR(255)** | **Yes** | **NEW** |

## API Usage

### Creating a Workflow with New Fields

```json
POST /api/workflows
{
  "name": "my-workflow",
  "description": "My workflow description",
  "params": "param1: value1",
  "state": "Active",
  "email_user_id": "user@example.com",
  "email_user_password": "encrypted_password",
  "prefix_bucket": "my-bucket-prefix"
}
```

### Updating a Workflow with New Fields

```json
PUT /api/workflows/{id}
{
  "description": "Updated description",
  "params": "updated params",
  "state": "Draft",
  "email_user_id": "newuser@example.com",
  "email_user_password": "new_encrypted_password",
  "prefix_bucket": "new-bucket-prefix"
}
```

## Backward Compatibility

- All new fields are optional (nullable)
- Existing workflows will have `null` values for these fields
- API endpoints accept requests with or without the new fields
- No breaking changes to existing functionality

## Testing

All tests pass successfully:
```bash
pytest backend/test_models.py -v
```

Result: ✅ 4 passed, 2 warnings

## Next Steps

1. Update frontend forms to include the new fields (optional)
2. Add validation logic if needed for email format
3. Consider encryption for `email_user_password` field
4. Update API documentation with new field descriptions
