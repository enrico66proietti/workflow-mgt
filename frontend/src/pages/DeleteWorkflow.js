import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import axios from 'axios';
import './DeleteWorkflow.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

function DeleteWorkflow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();
  
  const [workflows, setWorkflows] = useState([]);
  const [selectedId, setSelectedId] = useState(id || '');
  const [workflowDetails, setWorkflowDetails] = useState(null);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
    setSuccessMessage('');
    setShowConfirmDialog(false);
  };

  const handleDeleteClick = () => {
    if (!selectedId) {
      setError('Please select a workflow item to delete');
      return;
    }
    setShowConfirmDialog(true);
  };

  const handleCancelDelete = () => {
    setShowConfirmDialog(false);
  };

  const handleConfirmDelete = async () => {
    setShowConfirmDialog(false);
    setIsDeleting(true);
    setError('');
    setSuccessMessage('');
    
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      
      await axios.delete(
        `${API_BASE_URL}/api/workflows/${selectedId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      setSuccessMessage('Workflow item deleted successfully!');
      
      // Redirect to list page after 2 seconds
      setTimeout(() => {
        navigate('/workflow/list');
      }, 2000);
      
    } catch (err) {
      console.error('Error deleting workflow:', err);
      
      if (err.response) {
        if (err.response.status === 404) {
          setError('Workflow item not found. It may have already been deleted.');
        } else if (err.response.status === 401) {
          setError('Authentication failed. Please log in again.');
        } else {
          setError('Failed to delete workflow item. Please try again.');
        }
      } else if (err.request) {
        setError('Unable to connect to server. Please check your connection.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="delete-workflow">
      <div className="delete-workflow-container">
        <h1>Delete Workflow Item</h1>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        {successMessage && (
          <div className="success-message">
            {successMessage}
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
              <Link to="/dashboard" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          ) : (
            <select
              id="workflow-selector"
              value={selectedId}
              onChange={handleSelectChange}
              className="workflow-selector"
              disabled={isDeleting}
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
        
        {workflowDetails && !isLoadingDetails && !successMessage && (
          <div className="workflow-details-section">
            <h2>Workflow Details</h2>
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
            
            <div className="warning-message">
              <strong>Warning:</strong> This action cannot be undone. The workflow item will be permanently deleted.
            </div>
            
            <div className="delete-actions">
              <button 
                onClick={handleDeleteClick}
                className="btn btn-danger"
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Workflow'}
              </button>
              <Link to="/dashboard" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </div>
        )}
        
        {!selectedId && !isLoadingList && workflows.length > 0 && (
          <div className="select-prompt">
            <p>Please select a workflow item from the dropdown above to delete.</p>
            <Link to="/dashboard" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        )}
        
        {!workflowDetails && !isLoadingDetails && !isLoadingList && workflows.length > 0 && selectedId && (
          <div className="delete-actions">
            <Link to="/dashboard" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        )}
      </div>
      
      {showConfirmDialog && (
        <div className="modal-overlay" onClick={handleCancelDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Confirm Deletion</h2>
            <p>Are you sure you want to delete this workflow item?</p>
            {workflowDetails && (
              <div className="confirm-details">
                <strong>{workflowDetails.description}</strong>
              </div>
            )}
            <p className="confirm-warning">This action cannot be undone.</p>
            <div className="modal-actions">
              <button 
                onClick={handleConfirmDelete}
                className="btn btn-danger"
              >
                Yes, Delete
              </button>
              <button 
                onClick={handleCancelDelete}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeleteWorkflow;
