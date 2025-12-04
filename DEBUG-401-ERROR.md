# Debugging 401 Error from Backend

## Current Situation

✅ **Frontend authentication works** - You're getting a valid token from Auth0
❌ **Backend rejects the token** - Returns 401 Unauthorized

## Your Token Info

From the token you shared:
- **Issuer**: `https://dev-ce3zxdsq1y2byazv.us.auth0.com/`
- **Audience**: `["https://workflows.example.com", "https://dev-ce3zxdsq1y2byazv.us.auth0.com/userinfo"]`
- **Subject**: `auth0|690df571fac9477e1e8508e8`
- **Client ID (azp)**: `nUSpe3TGSU4BrdkpEn6JCIOofncHYn1L`
- **Permissions**: `["create:workflows", "delete:workflows", "read:workflows", "update:workflows"]`

## Backend Configuration

Your backend expects:
- **Domain**: `dev-ce3zxdsq1y2byazv.us.auth0.com`
- **Audience**: `https://workflows.example.com`
- **Issuer**: `https://dev-ce3zxdsq1y2byazv.us.auth0.com/`

✅ All of these match your token!

## What I've Added

I've added detailed logging to `backend/auth/dependencies.py` that will show:
- What audience and issuer the backend expects
- Whether token verification succeeds
- Detailed error messages if it fails

## Next Steps

### 1. Restart the Backend with Logging

Stop the backend (Ctrl+C) and restart it:

```bash
cd backend
wsl uvicorn main:app --reload --log-level debug
```

### 2. Try to Access a Protected Endpoint

In your browser, after logging in, try to access the workflows list:
- Go to Dashboard → List Workflows
- Or directly: `http://localhost:3000/workflow/list`

### 3. Check Backend Terminal Output

You should see output like:

**If successful:**
```
🔍 Verifying token...
📋 Expected audience: https://workflows.example.com
📋 Expected issuer: https://dev-ce3zxdsq1y2byazv.us.auth0.com/
✅ Token verified successfully!
👤 User: auth0|690df571fac9477e1e8508e8
📧 Email: your-email@example.com
INFO:     127.0.0.1:xxxxx - "GET /api/workflows HTTP/1.1" 200 OK
```

**If failed:**
```
🔍 Verifying token...
📋 Expected audience: https://workflows.example.com
📋 Expected issuer: https://dev-ce3zxdsq1y2byazv.us.auth0.com/
❌ JWT Claims Error: ...
   This usually means audience or issuer mismatch
INFO:     127.0.0.1:xxxxx - "GET /api/workflows HTTP/1.1" 401 Unauthorized
```

### 4. Common Issues and Solutions

#### Issue A: "Unable to find appropriate key"
**Cause**: The key ID (kid) in your token doesn't match any keys from Auth0's JWKS endpoint

**Solution**:
```bash
# Test if JWKS endpoint is accessible
wsl curl https://dev-ce3zxdsq1y2byazv.us.auth0.com/.well-known/jwks.json
```

#### Issue B: "Invalid token claims"
**Cause**: Audience or issuer mismatch

**Solution**: Check that backend .env has:
```env
AUTH0_DOMAIN=dev-ce3zxdsq1y2byazv.us.auth0.com
AUTH0_AUDIENCE=https://workflows.example.com
```

Note: NO quotes, NO https:// in domain

#### Issue C: "Token has expired"
**Cause**: Token expired (tokens typically last 24 hours)

**Solution**: Log out and log in again to get a fresh token

#### Issue D: CORS Error
**Cause**: Backend not allowing requests from frontend

**Solution**: Already configured in `backend/main.py` - should work

### 5. Test Token Manually (Optional)

If you want to test the token verification locally:

1. Copy your full JWT token from browser console:
```javascript
// In browser console after login
localStorage.getItem('@@auth0spajs@@::nUSpe3TGSU4BrdkpEn6JCIOofncHYn1L::https://workflows.example.com::openid profile email')
```

2. Edit `test-token.py` and paste the token

3. Run:
```bash
wsl python test-token.py
```

This will show exactly where the verification fails.

### 6. Check Frontend is Sending Token

In browser console, check the Network tab:
1. Open DevTools (F12)
2. Go to Network tab
3. Try to access a workflow endpoint
4. Click on the request
5. Check Headers → Request Headers
6. Look for: `Authorization: Bearer eyJ...`

If the Authorization header is missing, the frontend isn't sending the token.

## Most Likely Causes

Based on your token, the most likely issues are:

1. **Backend can't fetch JWKS** - Network issue reaching Auth0
2. **Key ID mismatch** - Token signed with different key than backend expects
3. **Issuer format** - Backend might be adding/removing trailing slash incorrectly

The debug logging I added will tell us exactly which one it is!

## What to Share

After restarting the backend and trying again, share:

1. **Backend terminal output** (the emoji debug messages)
2. **Browser console errors** (if any)
3. **Network tab** (screenshot of the failed request with headers)

This will help pinpoint the exact issue!
