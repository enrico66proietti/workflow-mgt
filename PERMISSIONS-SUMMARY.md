# Workflow Permissions Summary

## Complete Permission List

| Permission | Description | Operations Allowed |
|------------|-------------|-------------------|
| `create:workflows` | Create new workflows | POST /api/workflows |
| `read:workflows` | Read and list workflows | GET /api/workflows, GET /api/workflows/{id} |
| `update:workflows` | Update existing workflows | PUT /api/workflows/{id} |
| `delete:workflows` | Delete workflows | DELETE /api/workflows/{id} |
| `run:workflows` | Execute workflows | POST /api/workflows/{id}/run |

## Common User Roles

### Admin (Full Access)
```json
{
  "permissions": [
    "create:workflows",
    "read:workflows",
    "update:workflows",
    "delete:workflows",
    "run:workflows"
  ]
}
```
**Can do:** Everything ✅

### Executor (Run workflows)
```json
{
  "permissions": [
    "read:workflows",
    "run:workflows"
  ]
}
```
**Can do:**
- ✅ View workflows
- ✅ Execute workflows

**Cannot do:**
- ❌ Create workflows
- ❌ Update workflows
- ❌ Delete workflows

### Editor (Manage workflows)
```json
{
  "permissions": [
    "create:workflows",
    "read:workflows",
    "update:workflows"
  ]
}
```
**Can do:**
- ✅ View workflows
- ✅ Create workflows
- ✅ Update workflows

**Cannot do:**
- ❌ Delete workflows
- ❌ Execute workflows

### Viewer (Read-only)
```json
{
  "permissions": [
    "read:workflows"
  ]
}
```
**Can do:**
- ✅ View workflows

**Cannot do:**
- ❌ Create workflows
- ❌ Update workflows
- ❌ Delete workflows
- ❌ Execute workflows

## Permission Matrix

| Operation | Admin | Executor | Editor | Viewer |
|-----------|-------|----------|--------|--------|
| List workflows | ✅ | ✅ | ✅ | ✅ |
| Read workflow | ✅ | ✅ | ✅ | ✅ |
| Create workflow | ✅ | ❌ | ✅ | ❌ |
| Update workflow | ✅ | ❌ | ✅ | ❌ |
| Delete workflow | ✅ | ❌ | ❌ | ❌ |
| Run workflow | ✅ | ✅ | ❌ | ❌ |

## Setting Up Permissions in Auth0

### Step 1: Define Permissions in API

1. Go to Auth0 Dashboard → Applications → APIs
2. Select your API: `https://workflows.example.com`
3. Go to **Permissions** tab
4. Add these permissions:

| Permission | Description |
|------------|-------------|
| `create:workflows` | Create new workflow items |
| `read:workflows` | Read and list workflow items |
| `update:workflows` | Update existing workflow items |
| `delete:workflows` | Delete workflow items |
| `run:workflows` | Execute workflow items |

### Step 2: Create Roles

1. Go to **User Management** → **Roles**
2. Create roles:

**Admin Role:**
- Name: `Workflow Admin`
- Description: Full access to all workflow operations
- Permissions: All 5 permissions

**Executor Role:**
- Name: `Workflow Executor`
- Description: Can view and run workflows
- Permissions: `read:workflows`, `run:workflows`

**Editor Role:**
- Name: `Workflow Editor`
- Description: Can create and edit workflows
- Permissions: `create:workflows`, `read:workflows`, `update:workflows`

**Viewer Role:**
- Name: `Workflow Viewer`
- Description: Read-only access to workflows
- Permissions: `read:workflows`

### Step 3: Assign Roles to Users

1. Go to **User Management** → **Users**
2. Select a user
3. Go to **Roles** tab
4. Assign appropriate role(s)

## Testing Permissions

### Test with curl

```bash
# Test read permission
curl -X GET http://localhost:8000/api/workflows \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test run permission
curl -X POST http://localhost:8000/api/workflows/1/run \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected response if permission missing:
# {
#   "detail": "Insufficient permissions. Required permission: 'run:workflows'"
# }
```

### Test with Python script

```bash
cd backend
python test_permissions.py
```

## Important Notes

1. **Separate run permission**: Running workflows requires `run:workflows`, not just `read:workflows`
2. **Token refresh**: After changing permissions, users must log out and log in again to get new token
3. **Permission names**: Must match exactly (case-sensitive, with colon)
4. **Multiple roles**: Users can have multiple roles, permissions are combined

## Migration from Previous Version

If you were using the system before this change:

1. All users need `run:workflows` permission to execute workflows
2. Previously, `read:workflows` was enough - now it's separate
3. Update Auth0 API to include `run:workflows` permission
4. Assign `run:workflows` to users who need to execute workflows
5. Users must get new tokens (logout/login)

## Troubleshooting

**Problem:** User can read workflows but cannot run them

**Solution:** Add `run:workflows` permission to their role

**Problem:** Getting 403 on run endpoint

**Solution:** Check token has `run:workflows` in permissions array

**Problem:** All operations return 403

**Solution:** User has no permissions assigned - check Auth0 role assignment
