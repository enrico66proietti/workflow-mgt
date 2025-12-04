# Permission-Based Authorization

## Summary

All API endpoints now require specific permissions from the Auth0 token. Users must have the appropriate permission in their token's `permissions` array to perform each operation.

## Changes Made

### Backend Changes

**File: `backend/auth/dependencies.py`**

Added new dependency function:

```python
def require_permission(required_permission: str):
    """
    Dependency factory to check if user has required permission.
    Returns a dependency function that checks for the permission.
    Raises HTTPException 403 if permission is not present.
    """
```

**File: `backend/routers/workflows.py`**

Updated all endpoints to require specific permissions:

| Endpoint | HTTP Method | Required Permission | Description |
|----------|-------------|-------------------|-------------|
| `/api/workflows` | POST | `create:workflows` | Create new workflow |
| `/api/workflows` | GET | `read:workflows` | List all workflows |
| `/api/workflows/{id}` | GET | `read:workflows` | Read single workflow |
| `/api/workflows/{id}` | PUT | `update:workflows` | Update workflow |
| `/api/workflows/{id}` | DELETE | `delete:workflows` | Delete workflow |
| `/api/workflows/{id}/run` | POST | `run:workflows` | Execute workflow |

## Permission Requirements

### Token Structure

Your Auth0 token must include a `permissions` array:

```json
{
  "iss": "https://dev-ce3zxdsq1y2byazv.us.auth0.com/",
  "sub": "auth0|690df571fac9477e1e8508e8",
  "aud": ["https://workflows.example.com"],
  "permissions": [
    "create:workflows",
    "delete:workflows",
    "read:workflows",
    "run:workflows",
    "update:workflows"
  ]
}
```

### Available Permissions

1. **`create:workflows`** - Allows creating new workflow items
2. **`read:workflows`** - Allows reading/listing workflows
3. **`update:workflows`** - Allows updating existing workflows
4. **`delete:workflows`** - Allows deleting workflows
5. **`run:workflows`** - Allows executing workflows

## Error Responses

### 403 Forbidden - Missing Permission

When a user tries to access an endpoint without the required permission:

**Request:**
```bash
GET /api/workflows
Authorization: Bearer <token_without_read_permission>
```

**Response:**
```json
{
  "detail": "Insufficient permissions. Required permission: 'read:workflows'"
}
```

**Status Code:** 403 Forbidden

### 401 Unauthorized - Invalid Token

When token is invalid or expired:

```json
{
  "detail": "Token has expired"
}
```

**Status Code:** 401 Unauthorized

## Debug Logging

The backend now logs permission checks:

```
🔐 Checking permission: read:workflows
📋 User permissions: ['create:workflows', 'delete:workflows', 'read:workflows', 'update:workflows']
✅ Permission granted: read:workflows
```

Or if permission is missing:

```
🔐 Checking permission: delete:workflows
📋 User permissions: ['read:workflows']
❌ Permission denied: delete:workflows not found
```

## Testing

### Test Case 1: User with All Permissions

**Token permissions:**
```json
["create:workflows", "read:workflows", "update:workflows", "delete:workflows"]
```

**Result:** Can perform all operations ✅

### Test Case 2: Read-Only User

**Token permissions:**
```json
["read:workflows"]
```

**Can do:**
- ✅ List workflows (GET /api/workflows)
- ✅ Read workflow (GET /api/workflows/{id})

**Cannot do:**
- ❌ Create workflow (403 Forbidden)
- ❌ Update workflow (403 Forbidden)
- ❌ Delete workflow (403 Forbidden)
- ❌ Run workflow (403 Forbidden - needs run:workflows)

### Test Case 3: Executor User

**Token permissions:**
```json
["read:workflows", "run:workflows"]
```

**Can do:**
- ✅ List workflows (GET /api/workflows)
- ✅ Read workflow (GET /api/workflows/{id})
- ✅ Run workflow (POST /api/workflows/{id}/run)

**Cannot do:**
- ❌ Create workflow (403 Forbidden)
- ❌ Update workflow (403 Forbidden)
- ❌ Delete workflow (403 Forbidden)

### Test Case 4: User with No Permissions

**Token permissions:**
```json
[]
```

**Result:** Cannot perform any operations (403 Forbidden on all endpoints)

## Configuring Permissions in Auth0

### Option 1: Using Auth0 Dashboard

1. Go to Auth0 Dashboard → Applications → APIs
2. Select your API (`https://workflows.example.com`)
3. Go to **Permissions** tab
4. Add permissions:
   - `create:workflows` - Create workflows
   - `read:workflows` - Read and list workflows
   - `update:workflows` - Update workflows
   - `delete:workflows` - Delete workflows
   - `run:workflows` - Execute workflows

5. Go to **Users & Roles** → Roles
6. Create roles (e.g., "Workflow Admin", "Workflow Viewer")
7. Assign permissions to roles
8. Assign roles to users

### Option 2: Using Auth0 Rules

Create a rule to automatically add permissions:

```javascript
function addPermissions(user, context, callback) {
  const namespace = 'https://my-app.example.com/';
  
  // Add permissions based on user role
  if (user.app_metadata && user.app_metadata.role === 'admin') {
    context.accessToken[namespace + 'permissions'] = [
      'create:workflows',
      'read:workflows',
      'update:workflows',
      'delete:workflows',
      'run:workflows'
    ];
  } else if (user.app_metadata && user.app_metadata.role === 'executor') {
    context.accessToken[namespace + 'permissions'] = [
      'read:workflows',
      'run:workflows'
    ];
  } else if (user.app_metadata && user.app_metadata.role === 'viewer') {
    context.accessToken[namespace + 'permissions'] = [
      'read:workflows'
    ];
  }
  
  callback(null, user, context);
}
```

## Frontend Handling

The frontend will automatically receive 403 errors when users lack permissions. You may want to:

1. **Hide UI elements** for operations users can't perform
2. **Show permission error messages** when 403 is received
3. **Redirect to error page** for unauthorized access

### Example Frontend Error Handling

```javascript
try {
  await workflowService.delete(workflowId);
} catch (error) {
  if (error.status === 403) {
    setError('You do not have permission to delete workflows. Required permission: delete:workflows');
  } else {
    setError(error.message);
  }
}
```

## Security Benefits

1. **Fine-grained access control** - Different users can have different permissions
2. **Principle of least privilege** - Users only get permissions they need
3. **Centralized authorization** - All permission checks in one place
4. **Audit trail** - Permission checks are logged
5. **Token-based** - No need to query database for permissions

## Migration Notes

### Existing Users

All existing users need to have permissions added to their Auth0 profile or roles. Without permissions, they will get 403 errors on all endpoints.

### Backward Compatibility

This is a **breaking change**. All API clients must now have valid permissions in their tokens.

## Troubleshooting

### Issue: Getting 403 on all endpoints

**Cause:** Token doesn't contain `permissions` array

**Solution:** 
1. Check Auth0 API configuration
2. Ensure permissions are defined in the API
3. Assign permissions to user via roles
4. Get a new token (logout and login again)

### Issue: Permission check passes but operation fails

**Cause:** Different error (404, 400, etc.)

**Solution:** Check the error message - it's not a permission issue

### Issue: Token has permissions but still getting 403

**Cause:** Permission name mismatch

**Solution:** Ensure permission names match exactly:
- `create:workflows` (not `create:workflow`)
- `read:workflows` (not `read:workflow`)
- etc.

## API Documentation Update

All API endpoints now document their required permission:

```
POST /api/workflows
Requires permission: create:workflows
Creates a new workflow item.
```

This helps developers understand what permissions their users need.
