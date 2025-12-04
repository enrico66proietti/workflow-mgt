# Authentication Troubleshooting Guide

## Where to Find Logs

### 1. Frontend Logs (React)
**Browser Console:**
- Open your browser's Developer Tools (F12 or Right-click → Inspect)
- Go to the **Console** tab
- Look for errors related to Auth0 or authentication

**Network Tab:**
- Open Developer Tools → **Network** tab
- Filter by "Auth" or look for requests to Auth0 domain
- Check for failed requests (red status codes)

**React Dev Server Terminal:**
- The terminal where you ran `wsl npm start`
- Shows compilation errors and warnings

### 2. Backend Logs (FastAPI)
**Uvicorn Terminal:**
- The terminal where you ran `wsl uvicorn main:app --reload`
- Shows all API requests and errors
- Look for authentication errors (401 status codes)

**To enable more detailed backend logging:**
```bash
wsl uvicorn main:app --reload --log-level debug
```

## Common Authentication Issues

### Issue 1: Auth0 Configuration Mismatch

**Check your Auth0 Application Settings:**

1. Go to [Auth0 Dashboard](https://manage.auth0.com/)
2. Navigate to Applications → Your Application
3. Verify these settings:

**Allowed Callback URLs:**
```
http://localhost:3000
```

**Allowed Logout URLs:**
```
http://localhost:3000
```

**Allowed Web Origins:**
```
http://localhost:3000
```

**Allowed Origins (CORS):**
```
http://localhost:3000
```

### Issue 2: Environment Variables Not Loaded

**Frontend (.env file location: `frontend/.env`):**
```env
REACT_APP_AUTH0_DOMAIN=dev-ce3zxdsq1y2byazv.us.auth0.com
REACT_APP_AUTH0_CLIENT_ID=fhHeKc1wzpHIeuCBRU6fh16uwrmAWJAe
REACT_APP_AUTH0_AUDIENCE=https://workflows.example.com
REACT_APP_API_URL=http://localhost:8000
```

**Backend (.env file location: `backend/.env`):**
```env
AUTH0_DOMAIN=dev-ce3zxdsq1y2byazv.us.auth0.com
AUTH0_AUDIENCE=https://workflows.example.com
AUTH0_ALGORITHMS=RS256
DATABASE_URL=sqlite:///./workflow.db
```

**Important:** After changing .env files, you MUST restart both servers!

### Issue 3: Auth0 API Not Configured

**Check if you have an Auth0 API configured:**

1. Go to Auth0 Dashboard → Applications → APIs
2. You should have an API with identifier: `https://workflows.example.com`
3. If not, create one:
   - Click "Create API"
   - Name: "Workflow Management API"
   - Identifier: `https://workflows.example.com`
   - Signing Algorithm: RS256

### Issue 4: CORS Issues

**Symptoms:**
- Browser console shows CORS errors
- Network tab shows OPTIONS requests failing

**Fix:**
1. Verify backend CORS settings in `backend/main.py`
2. Ensure frontend origin is allowed: `http://localhost:3000`

## Debugging Steps

### Step 1: Check Environment Variables Are Loaded

**Frontend - Add this to `src/App.js` temporarily:**
```javascript
console.log('Auth0 Domain:', process.env.REACT_APP_AUTH0_DOMAIN);
console.log('Auth0 Client ID:', process.env.REACT_APP_AUTH0_CLIENT_ID);
console.log('Auth0 Audience:', process.env.REACT_APP_AUTH0_AUDIENCE);
```

**Backend - Check config.py:**
```python
# Should print the values when backend starts
print(f"AUTH0_DOMAIN: {settings.AUTH0_DOMAIN}")
print(f"AUTH0_AUDIENCE: {settings.AUTH0_AUDIENCE}")
```

### Step 2: Test Auth0 Login Flow

1. Open browser console (F12)
2. Go to `http://localhost:3000`
3. Click "Log In" button
4. Watch console for errors
5. Check Network tab for failed requests

### Step 3: Check Backend Authentication

**Test if backend is receiving tokens:**

1. After logging in on frontend, open browser console
2. Try to access a protected page (e.g., Dashboard)
3. Check backend terminal for logs like:
   ```
   INFO:     127.0.0.1:xxxxx - "GET /api/workflows HTTP/1.1" 401 Unauthorized
   ```

### Step 4: Verify Token Format

**In browser console after login:**
```javascript
// Get the token
const token = localStorage.getItem('@@auth0spajs@@::fhHeKc1wzpHIeuCBRU6fh16uwrmAWJAe::https://workflows.example.com::openid profile email');
console.log('Token:', token);
```

## Quick Fixes

### Fix 1: Clear Browser Cache and Storage
```javascript
// In browser console:
localStorage.clear();
sessionStorage.clear();
// Then refresh the page
```

### Fix 2: Restart Both Servers
```bash
# Stop both servers (Ctrl+C)
# Then restart:

# Terminal 1 - Backend
cd backend
wsl uvicorn main:app --reload --log-level debug

# Terminal 2 - Frontend  
cd frontend
wsl npm start
```

### Fix 3: Check Auth0 Application Type
- In Auth0 Dashboard → Applications → Your App
- Application Type should be: **Single Page Application**

## Getting Detailed Logs

### Frontend Verbose Logging

Add this to `frontend/src/App.js`:
```javascript
<Auth0Provider
  domain={domain}
  clientId={clientId}
  authorizationParams={{
    redirect_uri: window.location.origin,
    audience: audience,
    scope: "openid profile email"
  }}
  cacheLocation="localstorage"
  useRefreshTokens={true}
  onRedirectCallback={(appState) => {
    console.log('Auth0 Redirect Callback:', appState);
  }}
>
```

### Backend Verbose Logging

Modify `backend/auth/dependencies.py` to add more logging:
```python
import logging
logger = logging.getLogger(__name__)

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    logger.info(f"Verifying token: {credentials.credentials[:20]}...")
    # ... rest of the code
```

## Still Having Issues?

**Collect this information:**

1. **Browser Console Errors** (screenshot or copy text)
2. **Backend Terminal Output** (copy the error messages)
3. **Network Tab** (check failed requests, copy response)
4. **Auth0 Dashboard Settings** (verify callback URLs)

**Common Error Messages and Solutions:**

| Error | Solution |
|-------|----------|
| "Invalid state" | Clear browser storage and try again |
| "Callback URL mismatch" | Add `http://localhost:3000` to Auth0 allowed callbacks |
| "Invalid audience" | Verify API identifier in Auth0 matches .env |
| "CORS error" | Check backend CORS settings allow `http://localhost:3000` |
| "401 Unauthorized" | Token not being sent or invalid - check network tab |
| "Token expired" | Clear storage and log in again |

## Testing Without Frontend

**Test backend authentication directly:**

1. Get a token from Auth0 (use Auth0 Dashboard → APIs → Test)
2. Test with curl:
```bash
wsl curl -X GET http://localhost:8000/api/workflows \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

This will help isolate if the issue is frontend or backend.
