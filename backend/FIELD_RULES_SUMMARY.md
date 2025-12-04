# Workflow Item Field Rules Summary

## Field Overview

| Field | Required | Unique | Can Update | Default Value | Notes |
|-------|----------|--------|------------|---------------|-------|
| **id** | Auto | Yes | No | Auto-increment | Primary key |
| **name** | Yes | Yes | No | - | Read-only after creation |
| **description** | Yes | No | Yes | - | Max 80 characters |
| **params** | Yes | No | Yes | - | Text field |
| **state** | Yes | No | Yes | - | "Active" or "Draft" |
| **created_at** | Auto | No | No | Current timestamp | Auto-generated |
| **updated_at** | Auto | No | Auto | Current timestamp | Auto-updated |
| **created_by** | Yes | No | No | User ID from token | Set on creation |
| **email_user_id** | Yes | No | Yes | - | Can be updated |
| **email_user_password** | Yes | No | Yes | - | Can be updated |
| **prefix_bucket** | Auto | No | No | name + "_" | Read-only after creation |

## Detailed Field Rules

### name
- **Required**: Yes
- **Unique**: Yes (enforced at database level)
- **Max Length**: 100 characters
- **Can Update**: No (read-only after creation)
- **Validation**: Must not be empty, must be unique

### description
- **Required**: Yes
- **Max Length**: 80 characters
- **Can Update**: Yes
- **Validation**: Must not be empty

### params
- **Required**: Yes
- **Type**: Text (no length limit)
- **Can Update**: Yes
- **Validation**: Must not be empty

### state
- **Required**: Yes
- **Type**: Enum
- **Values**: "Active" or "Draft"
- **Can Update**: Yes
- **Validation**: Must be either "Active" or "Draft"

### email_user_id
- **Required**: Yes
- **Max Length**: 255 characters
- **Can Update**: Yes
- **Validation**: Must not be empty
- **Purpose**: Email user ID for workflow execution

### email_user_password
- **Required**: Yes
- **Max Length**: 255 characters
- **Can Update**: Yes
- **Validation**: Must not be empty
- **Purpose**: Email password for workflow execution
- **Security**: Should be encrypted at rest in production
- **UI**: Should use password input type (masked)

### prefix_bucket
- **Required**: No (auto-generated if not provided)
- **Max Length**: 255 characters
- **Can Update**: No (read-only after creation)
- **Default Logic**: If not provided during creation, set to `name + "_"`
- **Example**: If name is "my-workflow", prefix_bucket becomes "my-workflow_"
- **Purpose**: Storage bucket prefix for workflow data

## Create Operation

**Required Fields**:
- name
- description
- params
- state
- email_user_id
- email_user_password

**Optional Fields**:
- prefix_bucket (defaults to name + "_" if not provided)

**Auto-Generated Fields**:
- id
- created_at
- updated_at
- created_by (from authentication token)

## Update Operation

**Updatable Fields**:
- description
- params
- state
- email_user_id
- email_user_password

**Read-Only Fields** (cannot be updated):
- id
- name
- created_at
- created_by
- prefix_bucket

**Auto-Updated Fields**:
- updated_at (automatically set to current timestamp)

## Validation Rules

### On Create:
1. name: required, max 100 chars, unique
2. description: required, max 80 chars
3. params: required, not empty
4. state: required, must be "Active" or "Draft"
5. email_user_id: required, max 255 chars, not empty
6. email_user_password: required, max 255 chars, not empty
7. prefix_bucket: optional, max 255 chars (defaults to name + "_")

### On Update:
1. description: required, max 80 chars
2. params: required, not empty
3. state: required, must be "Active" or "Draft"
4. email_user_id: required, max 255 chars, not empty
5. email_user_password: required, max 255 chars, not empty

## API Request Examples

### Create Workflow (with prefix_bucket)
```json
POST /api/workflows
{
  "name": "my-workflow",
  "description": "My workflow description",
  "params": "param1: value1\nparam2: value2",
  "state": "Active",
  "email_user_id": "user@example.com",
  "email_user_password": "secure_password",
  "prefix_bucket": "custom_prefix_"
}
```

### Create Workflow (without prefix_bucket - uses default)
```json
POST /api/workflows
{
  "name": "my-workflow",
  "description": "My workflow description",
  "params": "param1: value1\nparam2: value2",
  "state": "Active",
  "email_user_id": "user@example.com",
  "email_user_password": "secure_password"
}
// prefix_bucket will be set to "my-workflow_"
```

### Update Workflow
```json
PUT /api/workflows/{id}
{
  "description": "Updated description",
  "params": "updated params",
  "state": "Draft",
  "email_user_id": "newuser@example.com",
  "email_user_password": "new_password"
}
// Note: name and prefix_bucket cannot be changed
```

## Frontend Form Guidelines

### Create Form:
- Name: text input, required, max 100 chars, show character counter
- Description: text input, required, max 80 chars, show character counter
- Params: textarea, required
- State: radio buttons (Active/Draft), required
- Email User ID: text input, required
- Email User Password: password input, required
- Prefix Bucket: text input, optional, placeholder: "Defaults to name + '_'"

### Update Form:
- Name: text input, disabled/read-only, show current value
- Description: text input, required, max 80 chars, show character counter
- Params: textarea, required
- State: radio buttons (Active/Draft), required
- Email User ID: text input, required
- Email User Password: password input, required
- Prefix Bucket: text input, disabled/read-only, show current value

### Read/Display:
- Show all fields
- Mask email_user_password (show as ******** or similar)
- Clearly indicate which fields are read-only
