/**
 * API Service Layer
 * Centralized API client with authentication and error handling
 */

import axios from 'axios';

// Base API URL from environment variables
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

/**
 * Create axios instance with base configuration
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

/**
 * Set the authentication token for API requests
 * This should be called after user authentication
 * @param {string} token - JWT access token
 */
export const setAuthToken = (token) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

/**
 * Request interceptor to add authentication token
 */
apiClient.interceptors.request.use(
  (config) => {
    // Token is already set via setAuthToken, but we can add additional logic here
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor for error handling and response transformation
 */
apiClient.interceptors.response.use(
  (response) => {
    // Transform successful response
    return response.data;
  },
  (error) => {
    // Handle error responses
    const errorResponse = {
      message: 'An unexpected error occurred',
      status: null,
      data: null,
    };

    if (error.response) {
      // Server responded with error status
      errorResponse.status = error.response.status;
      errorResponse.data = error.response.data;
      
      switch (error.response.status) {
        case 400:
          errorResponse.message = error.response.data?.message || error.response.data?.detail || 'Invalid request data';
          break;
        case 401:
          errorResponse.message = 'Authentication failed. Please log in again.';
          break;
        case 403:
          errorResponse.message = 'You do not have permission to perform this action.';
          break;
        case 404:
          errorResponse.message = error.response.data?.message || error.response.data?.detail || 'Resource not found';
          break;
        case 500:
          errorResponse.message = 'Server error. Please try again later.';
          break;
        default:
          errorResponse.message = error.response.data?.message || error.response.data?.detail || 'An error occurred';
      }
    } else if (error.request) {
      // Request made but no response received
      errorResponse.message = 'Unable to connect to server. Please check your connection.';
    } else {
      // Error in request setup
      errorResponse.message = error.message || 'An unexpected error occurred';
    }

    return Promise.reject(errorResponse);
  }
);

/**
 * Workflow API Service
 */
export const workflowService = {
  /**
   * Create a new workflow item
   * @param {Object} workflowData - Workflow item data
   * @param {string} workflowData.description - Workflow description (max 80 chars)
   * @param {string} workflowData.params - Workflow parameters
   * @param {string} workflowData.state - Workflow state ('Active' or 'Draft')
   * @returns {Promise<Object>} Created workflow item
   */
  create: async (workflowData) => {
    return apiClient.post('/api/workflows', workflowData);
  },

  /**
   * Get all workflow items
   * @returns {Promise<Array>} List of workflow items
   */
  list: async () => {
    return apiClient.get('/api/workflows');
  },

  /**
   * Get a single workflow item by ID
   * @param {number|string} id - Workflow item ID
   * @returns {Promise<Object>} Workflow item details
   */
  read: async (id) => {
    return apiClient.get(`/api/workflows/${id}`);
  },

  /**
   * Update an existing workflow item
   * @param {number|string} id - Workflow item ID
   * @param {Object} workflowData - Updated workflow data
   * @param {string} workflowData.description - Workflow description (max 80 chars)
   * @param {string} workflowData.params - Workflow parameters
   * @param {string} workflowData.state - Workflow state ('Active' or 'Draft')
   * @returns {Promise<Object>} Updated workflow item
   */
  update: async (id, workflowData) => {
    return apiClient.put(`/api/workflows/${id}`, workflowData);
  },

  /**
   * Delete a workflow item
   * @param {number|string} id - Workflow item ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  delete: async (id) => {
    return apiClient.delete(`/api/workflows/${id}`);
  },

  /**
   * Execute a workflow item
   * @param {number|string} id - Workflow item ID
   * @returns {Promise<Object>} Execution result
   */
  run: async (id) => {
    return apiClient.post(`/api/workflows/${id}/run`);
  },

  /**
   * Update only the status of a workflow item
   * @param {number|string} id - Workflow item ID
   * @param {string} state - New workflow state ('Active', 'Draft', or 'Closed')
   * @returns {Promise<Object>} Updated workflow item
   */
  updateStatus: async (id, state) => {
    return apiClient.patch(`/api/workflows/${id}/status`, { state });
  },
};

/**
 * Export the configured axios instance for advanced use cases
 */
export default apiClient;
