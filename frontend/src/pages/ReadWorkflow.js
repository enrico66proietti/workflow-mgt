import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import axios from 'axios';
import './ReadWorkflow.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

function ReadWorkflow() {
  const { id } = useParams();
  const { getAccessTokenSilently } = useAuth0();
  
  const [workflows, setWorkflows] = useState([]);
  const [selectedId, setSelectedId] = useState(id || '');
  const [workflowDetails, setWorkflowDetails] = useState(null);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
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
      
      // If there's an ID from URL params and it exists in the list, fetch its details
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

  // Fetch details of selected workflow
  const fetchWorkflowDetails = useCallback(async (workflowId) => {
    if (!workflowId) {
      setWorkflowDetails(null);
      return;
    }
    
    setIsLoadingDetails(true);
    setError('');
    
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      
      const response = await axios.get(
        `${API_BASE_URL}/api/workflows/${workflowId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      setWorkflowDetails(response.data);
    } catch (err) {
      console.error('Error fetching workflow details:', err);
      
      if (err.response) {
        if (err.response.status === 404) {
          setError('Workflow item not found.');
        } else if (err.response.status === 401) {
          setError('Authentication failed. Please log in again.');
        } else {
          setError('Failed to load workflow details. Please try again.');
        }
      } else if (err.request) {
        setError('Unable to connect to server. Please check your connection.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
      
      setWorkflowDetails(null);
    } finally {
      setIsLoadingDetails(false);
    }
  }, [getAccessTokenSilently]);

  // Load workflows list on mount
  useEffect(() => {
    fetchWorkflowsList();
  }, [fetchWorkflowsList]);

  // Load workflow details when selectedId changes
  useEffect(() => {
    if (selectedId) {
      fetchWorkflowDetails(selectedId);
    } else {
      setWorkflowDetails(null);
    }
  }, [selectedId, fetchWorkflowDetails]);

  const handleSelectChange = (e) => {
    setSelectedId(e.target.value);
    setError('');
  };

  return (
    <div className="read-workflow">
      <div className="read-workflow-container">
        <h1>Read Workflow Item</h1>
        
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
        
        {isLoadingDetails && (
          <div className="loading-message">
            Loading workflow details...
          </div>
        )}
        
        {workflowDetails && !isLoadingDetails && (
          <div className="workflow-details">
            <div className="detail-group">
              <label>Description</label>
              <div className="detail-value">{workflowDetails.description}</div>
            </div>
            
            <div className="detail-group">
              <label>Parameters</label>
              <div className="detail-value params-value">{workflowDetails.params}</div>
            </div>
            
            <div className="detail-group">
              <label>State</label>
              <div className="detail-value">
                <span className={`state-badge state-${workflowDetails.state.toLowerCase()}`}>
                  {workflowDetails.state}
                </span>
              </div>
            </div>
          </div>
        )}
        
        <div className="read-actions">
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

export default ReadWorkflow;
