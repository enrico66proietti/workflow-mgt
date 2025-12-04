# API Service Layer

This directory contains the centralized API service layer for the workflow management application.

## Overview

The API service layer provides a clean, consistent interface for making HTTP requests to the backend API. It handles:

- **Authentication**: Automatic token injection via interceptors
- **Error Handling**: Centralized error transformation and user-friendly messages
- **Response Transformation**: Consistent response format across all endpoints
- **Base Configuration**: Centralized API URL and timeout settings

## Files

- `api.js` - Main API client with axios configuration and workflow service methods
- `index.js` - Barrel export for clean imports

## Usage

### Basic Import

```javascript
import { workflowService, setAuthToken } from '../services';
```

### Setting Authentication Token

Before making any API calls, set the authentication token:

```javascript
import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import { setAuthToken, workflowService } from '../services';

const { getAccessTokenSilently } = useAuth0();

// Get token and set it for all subsequent requests
const token = await getAccessToken(getAccessTokenSilently);
setAuthToken(token);
```

### API Methods

#### Create Workflow

```javascript
try {
  const newWorkflow = await workflowService.create({
    description: 'My workflow',
    params: 'param1=value1',
    state: 'Active'
  });
  console.log('Created:', newWorkflow);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### List All Workflows

```javascript
try {
  const workflows = await workflowService.list();
  console.log('Workflows:', workflows);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### Read Single Workflow

```javascript
try {
  const workflow = await workflowService.read(workflowId);
  console.log('Workflow:', workflow);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### Update Workflow

```javascript
try {
  const updated = await workflowService.update(workflowId, {
    description: 'Updated description',
    params: 'updated params',
    state: 'Draft'
  });
  console.log('Updated:', updated);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### Delete Workflow

```javascript
try {
  const result = await workflowService.delete(workflowId);
  console.log('Deleted:', result);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### Run Workflow

```javascript
try {
  const result = await workflowService.run(workflowId);
  console.log('Execution result:', result);
} catch (error) {
  console.error('Error:', error.message);
}
```

## Error Handling

The API service automatically transforms errors into a consistent format:

```javascript
{
  message: 'User-friendly error message',
  status: 404,  // HTTP status code (if available)
  data: {...}   // Original error data (if available)
}
```

### Error Status Codes

- **400**: Invalid request data
- **401**: Authentication failed
- **403**: Permission denied
- **404**: Resource not found
- **500**: Server error
- **Network Error**: Unable to connect to server

### Example Error Handling

```javascript
try {
  const workflow = await workflowService.read(999);
} catch (error) {
  // error.message contains user-friendly message
  // error.status contains HTTP status code
  // error.data contains original error response
  
  if (error.status === 404) {
    console.log('Workflow not found');
  } else if (error.status === 401) {
    console.log('Please log in again');
  } else {
    console.log(error.message);
  }
}
```

## Configuration

### Environment Variables

The API service uses the following environment variable:

- `REACT_APP_API_URL` - Base URL for the backend API (default: `http://localhost:8000`)

Set this in your `.env` file:

```
REACT_APP_API_URL=http://localhost:8000
```

### Timeout

The default request timeout is 10 seconds. This can be modified in `api.js`:

```javascript
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // Change this value
});
```

## Advanced Usage

### Direct Axios Instance Access

For advanced use cases, you can import the configured axios instance directly:

```javascript
import apiClient from '../services/api';

// Make custom requests
const response = await apiClient.get('/custom-endpoint');
```

### Custom Headers

To add custom headers for specific requests:

```javascript
import apiClient from '../services/api';

const response = await apiClient.post('/api/workflows', data, {
  headers: {
    'X-Custom-Header': 'value'
  }
});
```

## Migration Guide

### Before (Direct Axios Usage)

```javascript
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

try {
  const token = await getAccessToken(getAccessTokenSilently);
  
  const response = await axios.post(
    `${API_BASE_URL}/api/workflows`,
    { description, params, state },
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  // Handle response
} catch (error) {
  // Complex error handling
  if (error.response) {
    if (error.response.status === 400) {
      // Handle 400
    } else if (error.response.status === 401) {
      // Handle 401
    }
  } else if (error.request) {
    // Handle network error
  }
}
```

### After (Using API Service)

```javascript
import { workflowService, setAuthToken } from '../services';

try {
  const token = await getAccessToken(getAccessTokenSilently);
  setAuthToken(token);
  
  const workflow = await workflowService.create({
    description,
    params,
    state
  });
  
  // Handle response
} catch (error) {
  // Simple error handling
  console.error(error.message);
}
```

## Benefits

1. **Consistency**: All API calls follow the same pattern
2. **Maintainability**: Changes to API structure only need to be made in one place
3. **Error Handling**: Centralized, user-friendly error messages
4. **Type Safety**: Clear method signatures with JSDoc comments
5. **Testing**: Easier to mock and test API calls
6. **Authentication**: Automatic token management
7. **DRY Principle**: No repeated axios configuration code

## Testing

When testing components that use the API service, you can mock the service:

```javascript
import { workflowService } from '../services';

jest.mock('../services', () => ({
  workflowService: {
    list: jest.fn(),
    create: jest.fn(),
    read: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    run: jest.fn(),
  },
  setAuthToken: jest.fn(),
}));

// In your test
workflowService.list.mockResolvedValue([
  { id: 1, description: 'Test', state: 'Active' }
]);
```
