# Authentication Debug Checklist

## What I Just Added

1. **Console logging** in `App.js` to show Auth0 configuration
2. **Error display component** that shows Auth0 errors on screen
3. **Redirect callback logging** to track Auth0 flow

## How to Debug Now

### Step 1: Check Browser Console (F12)

When you load `http://localhost:3000`, you should see:

```
🔍 Auth0 Configuration Check:
Auth0 Domain: dev-ce3zxdsq1y2byazv.us.auth0.com
Auth0 Client ID: fhHeKc1wzpHIeuCBRU6fh16uwrmAWJAe
Auth0 Audience: https://workflows.example.com
Redirect URI: http://localhost:3000
```

**If you see `undefined` for any value:**
- The .env file is not being loaded
- Make sure the file is named exactly `.env` (not `.env.txt`)
- Restart the frontend server: `Ctrl+C` then `wsl npm start`

### Step 2: Try to Log In

1. Click the "Log In" button
2. Watch the console for:
   - Any red error messages
   - Network requests to Auth0
   - The redirect callback message

### Step 3: Check for Error Display

If there's an Auth0 error, you'll see a **red box in the top-right corner** with:
- Error message
- Error code
- Description

### Step 4: Check Backend Logs

In the terminal where you ran `uvicorn`, look for:

```
INFO:     127.0.0.1:xxxxx - "GET /api/workflows HTTP/1.1" 401 Unauthorized
```

This means the backend received a request but the token was invalid.

## Common Issues and What You'll See

### Issue 1: Environment Variables Not Loaded
**Console shows:**
```
Auth0 Domain: undefined
Auth0 Client ID: undefined
```

**Fix:**
```bash
# Make sure .env exists
ls frontend/.env

# Restart frontend
cd frontend
wsl npm start
```

### Issue 2: Auth0 Callback URL Not Configured
**Error box shows:**
```
Error: redirect_uri_mismatch
Description: The redirect URI is not in the list of allowed callback URLs
```

**Fix:**
1. Go to https://manage.auth0.com/
2. Applications → Your App → Settings
3. Add `http://localhost:3000` to "Allowed Callback URLs"
4. Save changes
5. Try logging in again

### Issue 3: Invalid Audience
**Error box shows:**
```
Error: invalid_audience
```

**Fix:**
1. Go to Auth0 Dashboard → Applications → APIs
2. Check if API exists with identifier: `https://workflows.example.com`
3. If not, create it:
   - Click "Create API"
   - Name: "Workflow Management API"
   - Identifier: `https://workflows.example.com`
   - Signing Algorithm: RS256

### Issue 4: Token Not Being Sent to Backend
**Backend logs show:**
```
INFO:     127.0.0.1:xxxxx - "GET /api/workflows HTTP/1.1" 401 Unauthorized
```

**Check in browser console:**
```javascript
// After logging in, check if token exists
localStorage.getItem('@@auth0spajs@@::fhHeKc1wzpHIeuCBRU6fh16uwrmAWJAe::https://workflows.example.com::openid profile email')
```

If this returns `null`, the token wasn't saved.

### Issue 5: CORS Error
**Console shows:**
```
Access to XMLHttpRequest at 'http://localhost:8000/api/workflows' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Fix:**
- Backend CORS is already configured for `http://localhost:3000`
- Make sure backend is running
- Check backend terminal for startup messages

## Quick Test Commands

### Test 1: Check if backend is running
```bash
wsl curl http://localhost:8000/
```

Should return:
```json
{"message":"Workflow Management API","version":"1.0.0","status":"running"}
```

### Test 2: Check if frontend can reach backend
Open browser console and run:
```javascript
fetch('http://localhost:8000/')
  .then(r => r.json())
  .then(d => console.log('Backend response:', d))
  .catch(e => console.error('Backend error:', e));
```

### Test 3: Clear all Auth0 cache
```javascript
// In browser console
localStorage.clear();
sessionStorage.clear();
location.reload();
```

## What to Share If Still Stuck

1. **Screenshot of browser console** (F12 → Console tab)
2. **Screenshot of error box** (if visible)
3. **Backend terminal output** (copy the last 20 lines)
4. **Network tab** (F12 → Network → filter by "auth0")

## Current Configuration

Your Auth0 is configured with:
- **Domain:** `dev-ce3zxdsq1y2byazv.us.auth0.com`
- **Client ID:** `fhHeKc1wzpHIeuCBRU6fh16uwrmAWJAe`
- **Audience:** `https://workflows.example.com`
- **Callback URL:** `http://localhost:3000`

Make sure these match in your Auth0 Dashboard!
