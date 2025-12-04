import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import axios from 'axios';
import './RunWorkflow.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

function RunWorkflow() {
  const { id } = useParams();
  const { getAccessTokenSilently } = useAuth0();
  
  const [workflows, setWorkflows] = useState([]);
  const [selectedId, setSelectedId] = useState(id || '');
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [error, setError] = useState('');

  // Fetch list of workflows for the dropdown
  const fetchWorkflowsList = useCallback(async () => {
    setIsLoadingList(true);
    setError('');
    
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      
      const response = await axios.get(
        `${API_BASE_URL}/api/workflows`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      setWorkflows(response.data);
      
      // If there's an ID from URL params and it exists in the list, set it as selected
      if (id && response.data.some(w => w.id.toString() === id)) {
        setSelectedId(id);
      }
    } catch (err) {
      console.error('Error fetching workflows list:', err);
      
      if (err.response) {
        if (err.response.status === 401) {
          setError('Authentication failed. Please log in again.');
        } else {
          setError('Failed to load workflow items. Please try again.');
        }
      } else if (err.request) {
        setError('Unable to connect to server. Please check your connection.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoadingList(false);
    }
  }, [getAccessTokenSilently, id]);

  // Load workflows list on mount
  useEffect(() => {
    fetchWorkflowsList();
  }, [fetchWorkflowsList]);

  const handleSelectChange = (e) => {
    setSelectedId(e.target.value);
    setError('');
    setExecutionResult(null);
  };

  const handleRunWorkflow = async () => {
    if (!selectedId) {
      setError('Please select a workflow item to run');
      return;
    }

    setIsRunning(true);
    setError('');
    setExecutionResult(null);
    
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      
      const response = await axios.post(
        `${API_BASE_URL}/api/workflows/${selectedId}/run`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      setExecutionResult(response.data);
      
    } catch (err) {
      console.error('Error running workflow:', err);
      
      if (err.response) {
        if (err.response.status === 404) {
          setError('Workflow item not found. It may have been deleted.');
        } else if (err.response.status === 401) {
          setError('Authentication failed. Please log in again.');
        } else if (err.response.data && err.response.data.detail) {
          setError(`Execution failed: ${err.response.data.detail}`);
        } else {
          setError('Failed to execute workflow. Please try again.');
        }
      } else if (err.request) {
        setError('Unable to connect to server. Please check your connection.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="run-workflow">
      <div className="run-workflow-container">
        <h1>Run Workflow</h1>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        <div className="form-group">
          <label htmlFor="workflow-selector">
            Select Workflow Item <span className="required">*</span>
          </label>
          {isLoadingList ? (
            <div className="loading-message">Loading workflows...</div>
          ) : workflows.length === 0 ? (
            <div className="empty-state">
              <p>No workflow items available.</p>
              <Link to="/workflow/create" className="btn btn-primary">
                Create Your First Workflow
              </Link>
            </div>
          ) : (
            <select
              id="workflow-selector"
              value={selectedId}
              onChange={handleSelectChange}
              className="workflow-selector"
              disabled={isRunning}
            >
              <option value="">-- Select a workflow --</option>
              {workflows.map((workflow) => (
                <option key={workflow.id} value={workflow.id}>
                  {workflow.name} ({workflow.state})
                </option>
              ))}
            </select>
          )}
        </div>
        
        {selectedId && !isLoadingList && workflows.length > 0 && (() => {
          const selectedWorkflow = workflows.find(w => w.id === parseInt(selectedId));
          const isDraft = selectedWorkflow?.state === 'Draft';
          
          return (
            <div className="run-actions">
              {isDraft && (
                <div className="warning-message">
                  ⚠️ This workflow is in Draft state and cannot be executed. Please change it to Active state first.
                </div>
              )}
              <button 
                onClick={handleRunWorkflow}
                className="btn btn-primary"
                disabled={isRunning || isDraft}
                title={isDraft ? 'Cannot run Draft workflows' : 'Run this workflow'}
              >
                {isRunning ? 'Running...' : 'Run Workflow'}
              </button>
            </div>
          );
        })()}
        
        {isRunning && (
          <div className="execution-status">
            <div className="spinner"></div>
            <p>Executing workflow...</p>
          </div>
        )}
        
        {executionResult && !isRunning && (
          <div className="execution-result">
            <h2>Execution Result</h2>
            <div className="result-details">
              <div className="result-item">
                <label>Status</label>
                <div className={`status-badge status-${executionResult.status}`}>
                  {executionResult.status}
                </div>
              </div>
              
              <div className="result-item">
                <label>Message</label>
                <div className="result-value">{executionResult.message}</div>
              </div>
              
              <div className="result-item">
                <label>Workflow</label>
                <div className="result-value">{executionResult.description}</div>
              </div>
              
              <div className="result-item">
                <label>Parameters Used</label>
                <div className="result-value params-value">{executionResult.params_used}</div>
              </div>
            </div>
          </div>
        )}
        
        <div className="navigation-actions">
          <Link to="/dashboard" className="btn btn-secondary">
            Cancel
          </Link>
          <Link to="/workflow/list" className="btn btn-secondary">
            View All Workflows
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RunWorkflow;
