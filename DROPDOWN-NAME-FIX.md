# Dropdown Menu Fix - Display Name Instead of Description

## Summary

Updated all workflow operation page dropdowns to display the `name` field instead of `description` field.

## Changes Made

### Pages Updated (4 total):

1. **ReadWorkflow.js** ✅
   - Dropdown now shows: `{workflow.name} ({workflow.state})`
   - Previously showed: `{workflow.description} ({workflow.state})`

2. **RunWorkflow.js** ✅
   - Dropdown now shows: `{workflow.name} ({workflow.state})`
   - Previously showed: `{workflow.description} ({workflow.state})`

3. **DeleteWorkflow.js** ✅
   - Dropdown now shows: `{workflow.name} ({workflow.state})`
   - Previously showed: `{workflow.description} ({workflow.state})`

4. **UpdateWorkflow.js** ✅
   - Dropdown now shows: `{workflow.name} ({workflow.state})`
   - Previously showed: `{workflow.description} ({workflow.state})`

## Before vs After

### Before:
```
-- Select a workflow --
My workflow description (Active)
Another workflow description (Draft)
Test workflow description (Active)
```

### After:
```
-- Select a workflow --
my-workflow (Active)
another-workflow (Draft)
test-workflow (Active)
```

## Why This Change?

1. **Name is unique** - Each workflow has a unique name, making it easier to identify
2. **Name is immutable** - Names cannot be changed, providing stable identifiers
3. **Description can be long** - Descriptions can be up to 80 characters, making dropdowns cluttered
4. **Better UX** - Names are typically shorter and more concise (max 100 chars but usually shorter)

## Impact

- **No breaking changes** - The dropdown still works with workflow IDs
- **Better readability** - Shorter, more concise dropdown options
- **Consistent with list view** - List page also shows name first

## Testing

After this change, verify:

1. ✅ Dropdowns display workflow names correctly
2. ✅ Selecting a workflow loads the correct item
3. ✅ State is still shown in parentheses
4. ✅ All CRUD operations work with selected workflow

## Related Files

- `frontend/src/pages/ReadWorkflow.js` - Line ~162
- `frontend/src/pages/RunWorkflow.js` - Line ~157
- `frontend/src/pages/DeleteWorkflow.js` - Line ~236
- `frontend/src/pages/UpdateWorkflow.js` - Line ~331

## Notes

- The workflow ID is still used as the value (`value={workflow.id}`)
- Only the display text changed from description to name
- State indicator `({workflow.state})` is still shown
- Empty state and loading states remain unchanged
