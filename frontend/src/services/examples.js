/**
 * API Service Usage Examples
 * 
 * This file contains example code snippets demonstrating how to use the API service layer.
 * These examples are for reference only and should not be imported into production code.
 */

/* eslint-disable no-unused-vars */

import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import { workflowService, setAuthToken } from './index';

/**
 * Example 1: Creating a workflow in a React component
 */
const ExampleCreateWorkflow = () => {
  const { getAccessTokenSilently } = useAuth0();

  const handleCreate = async (formData) => {
    try {
      // Step 1: Get and set authentication token
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      // Step 2: Call the API service
      const newWorkflow = await workflowService.create({
        description: formData.description,
        params: formData.params,
        state: formData.state
      });

      // Step 3: Handle success
      console.log('Workflow created:', newWorkflow);
      return newWorkflow;

    } catch (error) {
      // Step 4: Handle error (already formatted by service)
      console.error('Failed to create workflow:', error.message);
      throw error;
    }
  };
};

/**
 * Example 2: Fetching and displaying workflow list
 */
const ExampleListWorkflows = () => {
  const { getAccessTokenSilently } = useAuth0();

  const fetchWorkflows = async () => {
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      const workflows = await workflowService.list();
      
      // workflows is already the data array (no need for response.data)
      console.log('Total workflows:', workflows.length);
      return workflows;

    } catch (error) {
      console.error('Failed to fetch workflows:', error.message);
      
      // Check specific error status if needed
      if (error.status === 401) {
        // Handle authentication error
        console.log('User needs to log in again');
      }
      
      throw error;
    }
  };
};

/**
 * Example 3: Reading a single workflow with error handling
 */
const ExampleReadWorkflow = () => {
  const { getAccessTokenSilently } = useAuth0();

  const getWorkflowDetails = async (workflowId) => {
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      const workflow = await workflowService.read(workflowId);
      
      console.log('Workflow details:', {
        id: workflow.id,
        description: workflow.description,
        params: workflow.params,
        state: workflow.state
      });

      return workflow;

    } catch (error) {
      // Handle specific error cases
      if (error.status === 404) {
        console.log('Workflow not found');
        return null;
      }
      
      console.error('Error reading workflow:', error.message);
      throw error;
    }
  };
};

/**
 * Example 4: Updating a workflow
 */
const ExampleUpdateWorkflow = () => {
  const { getAccessTokenSilently } = useAuth0();

  const updateWorkflow = async (workflowId, updates) => {
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      const updatedWorkflow = await workflowService.update(workflowId, {
        description: updates.description,
        params: updates.params,
        state: updates.state
      });

      console.log('Workflow updated successfully:', updatedWorkflow);
      return updatedWorkflow;

    } catch (error) {
      if (error.status === 400) {
        console.log('Validation error:', error.message);
      } else if (error.status === 404) {
        console.log('Workflow not found');
      }
      
      throw error;
    }
  };
};

/**
 * Example 5: Deleting a workflow with confirmation
 */
const ExampleDeleteWorkflow = () => {
  const { getAccessTokenSilently } = useAuth0();

  const deleteWorkflow = async (workflowId) => {
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      const result = await workflowService.delete(workflowId);
      
      console.log('Workflow deleted:', result);
      return true;

    } catch (error) {
      if (error.status === 404) {
        console.log('Workflow already deleted or does not exist');
        return false;
      }
      
      console.error('Failed to delete workflow:', error.message);
      throw error;
    }
  };
};

/**
 * Example 6: Running a workflow
 */
const ExampleRunWorkflow = () => {
  const { getAccessTokenSilently } = useAuth0();

  const executeWorkflow = async (workflowId) => {
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      console.log('Starting workflow execution...');
      
      const result = await workflowService.run(workflowId);
      
      console.log('Workflow execution completed:', result);
      return result;

    } catch (error) {
      console.error('Workflow execution failed:', error.message);
      
      // Handle execution-specific errors
      if (error.status === 404) {
        console.log('Workflow not found');
      } else if (error.status === 500) {
        console.log('Server error during execution');
      }
      
      throw error;
    }
  };
};

/**
 * Example 7: Using async/await with loading states in React
 */
const ExampleWithLoadingState = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [data, setData] = React.useState(null);

  const loadWorkflows = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      const workflows = await workflowService.list();
      setData(workflows);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Usage in component
  // useEffect(() => { loadWorkflows(); }, []);
};

/**
 * Example 8: Chaining multiple API calls
 */
const ExampleChainedCalls = () => {
  const { getAccessTokenSilently } = useAuth0();

  const createAndRunWorkflow = async (workflowData) => {
    try {
      // Set token once for all subsequent calls
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      // Create workflow
      const newWorkflow = await workflowService.create(workflowData);
      console.log('Created workflow:', newWorkflow.id);

      // Run the newly created workflow
      const result = await workflowService.run(newWorkflow.id);
      console.log('Execution result:', result);

      return { workflow: newWorkflow, result };

    } catch (error) {
      console.error('Operation failed:', error.message);
      throw error;
    }
  };
};

/**
 * Example 9: Error handling with user feedback
 */
const ExampleErrorHandlingWithUI = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [errorMessage, setErrorMessage] = React.useState('');
  const [successMessage, setSuccessMessage] = React.useState('');

  const handleOperation = async (operation, ...args) => {
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      const result = await operation(...args);
      setSuccessMessage('Operation completed successfully!');
      return result;

    } catch (error) {
      // The error message is already user-friendly from the service
      setErrorMessage(error.message);
      
      // Optionally handle specific status codes
      if (error.status === 401) {
        // Redirect to login or refresh token
      }
    }
  };

  // Usage: handleOperation(workflowService.create, workflowData);
};

/**
 * Example 10: Batch operations
 */
const ExampleBatchOperations = () => {
  const { getAccessTokenSilently } = useAuth0();

  const deleteMultipleWorkflows = async (workflowIds) => {
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);

      // Delete all workflows in parallel
      const deletePromises = workflowIds.map(id => 
        workflowService.delete(id).catch(err => ({
          id,
          error: err.message
        }))
      );

      const results = await Promise.all(deletePromises);
      
      // Separate successful and failed deletions
      const successful = results.filter(r => !r.error);
      const failed = results.filter(r => r.error);

      console.log(`Deleted ${successful.length} workflows`);
      if (failed.length > 0) {
        console.log(`Failed to delete ${failed.length} workflows:`, failed);
      }

      return { successful, failed };

    } catch (error) {
      console.error('Batch delete failed:', error.message);
      throw error;
    }
  };
};

export {
  ExampleCreateWorkflow,
  ExampleListWorkflows,
  ExampleReadWorkflow,
  ExampleUpdateWorkflow,
  ExampleDeleteWorkflow,
  ExampleRunWorkflow,
  ExampleWithLoadingState,
  ExampleChainedCalls,
  ExampleErrorHandlingWithUI,
  ExampleBatchOperations
};
