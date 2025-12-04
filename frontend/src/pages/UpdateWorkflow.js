import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import axios from 'axios';
import './UpdateWorkflow.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

function UpdateWorkflow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();
  
  const [workflows, setWorkflows] = useState([]);
  const [selectedId, setSelectedId] = useState(id || '');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    params: '',
    email_user_id: '',
    email_user_password: '',
    prefix_bucket: ''
  });
  
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  
  const descriptionMaxLength = 80;
  const remainingChars = descriptionMaxLength - formData.description.length;

  // Fetch list of workflows for the dropdown
  const fetchWorkflowsList = useCallback(async () => {
    setIsLoadingList(true);
    setErrors({});
    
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
          setErrors({ fetch: 'Authentication failed. Please log in again.' });
        } else {
          setErrors({ fetch: 'Failed to load workflow items. Please try again.' });
        }
      } else if (err.request) {
        setErrors({ fetch: 'Unable to connect to server. Please check your connection.' });
      } else {
        setErrors({ fetch: 'An unexpected error occurred. Please try again.' });
      }
    } finally {
      setIsLoadingList(false);
    }
  }, [getAccessTokenSilently, id]);

  // Fetch details of selected workflow and pre-populate form
  const fetchWorkflowDetails = useCallback(async (workflowId) => {
    if (!workflowId) {
      setFormData({
        name: '',
        description: '',
        params: '',
        email_user_id: '',
        email_user_password: '',
        prefix_bucket: ''
      });
      return;
    }
    
    setIsLoadingDetails(true);
    setErrors({});
    setSuccessMessage('');
    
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
      
      // Pre-populate form with fetched data
      setFormData({
        name: response.data.name || '',
        description: response.data.description,
        params: response.data.params,
        email_user_id: response.data.email_user_id || '',
        email_user_password: response.data.email_user_password || '',
        prefix_bucket: response.data.prefix_bucket || ''
      });
    } catch (err) {
      console.error('Error fetching workflow details:', err);
      
      if (err.response) {
        if (err.response.status === 404) {
          setErrors({ fetch: 'Workflow item not found.' });
        } else if (err.response.status === 401) {
          setErrors({ fetch: 'Authentication failed. Please log in again.' });
        } else {
          setErrors({ fetch: 'Failed to load workflow details. Please try again.' });
        }
      } else if (err.request) {
        setErrors({ fetch: 'Unable to connect to server. Please check your connection.' });
      } else {
        setErrors({ fetch: 'An unexpected error occurred. Please try again.' });
      }
      
      setFormData({
        name: '',
        description: '',
        params: '',
        email_user_id: '',
        email_user_password: '',
        prefix_bucket: ''
      });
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
      setFormData({
        name: '',
        description: '',
        params: '',
        email_user_id: '',
        email_user_password: '',
        prefix_bucket: ''
      });
    }
  }, [selectedId, fetchWorkflowDetails]);

  const handleSelectChange = (e) => {
    setSelectedId(e.target.value);
    setErrors({});
    setSuccessMessage('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Clear success message when user modifies form
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate description
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length > descriptionMaxLength) {
      newErrors.description = `Description must not exceed ${descriptionMaxLength} characters`;
    }
    
    // Validate params
    if (!formData.params.trim()) {
      newErrors.params = 'Params is required';
    }
    
    // Validate email_user_id
    if (!formData.email_user_id.trim()) {
      newErrors.email_user_id = 'Email User ID is required';
    }
    
    // Validate email_user_password
    if (!formData.email_user_password.trim()) {
      newErrors.email_user_password = 'Email User Password is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedId) {
      setErrors({ submit: 'Please select a workflow item to update' });
      return;
    }
    
    // Clear previous messages
    setSuccessMessage('');
    setErrors({});
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Get access token
      const token = await getAccessToken(getAccessTokenSilently);
      
      // Make API call (name, state, and prefix_bucket cannot be updated)
      await axios.put(
        `${API_BASE_URL}/api/workflows/${selectedId}`,
        {
          description: formData.description.trim(),
          params: formData.params.trim(),
          email_user_id: formData.email_user_id.trim(),
          email_user_password: formData.email_user_password.trim()
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Show success message
      setSuccessMessage('Workflow item updated successfully!');
      
      // Redirect to list page after 2 seconds
      setTimeout(() => {
        navigate('/workflow/list');
      }, 2000);
      
    } catch (error) {
      console.error('Error updating workflow:', error);
      
      if (error.response) {
        // Server responded with error
        if (error.response.status === 400) {
          setErrors({ submit: error.response.data.message || 'Validation error occurred' });
        } else if (error.response.status === 401) {
          setErrors({ submit: 'Authentication failed. Please log in again.' });
        } else if (error.response.status === 404) {
          setErrors({ submit: 'Workflow item not found.' });
        } else {
          setErrors({ submit: 'Failed to update workflow item. Please try again.' });
        }
      } else if (error.request) {
        // Request made but no response
        setErrors({ submit: 'Unable to connect to server. Please check your connection.' });
      } else {
        // Other errors
        setErrors({ submit: 'An unexpected error occurred. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="update-workflow">
      <div className="update-workflow-container">
        <h1>Update Workflow Item</h1>
        
        {errors.fetch && (
          <div className="error-message">
            {errors.fetch}
          </div>
        )}
        
        {successMessage && (
          <div className="success-message">
            {successMessage}
          </div>
        )}
        
        {errors.submit && (
          <div className="error-message">
            {errors.submit}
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
              disabled={isLoadingDetails || isSubmitting}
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
        
        {selectedId && !isLoadingDetails && (
          <form onSubmit={handleSubmit} className="workflow-form">
            <div className="form-group">
              <label htmlFor="name">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                readOnly
                disabled
                className="readonly-field"
                placeholder="Workflow name (cannot be modified)"
              />
              <div className="field-info">
                <span className="info-text">Name cannot be modified after creation</span>
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="description">
                Description <span className="required">*</span>
              </label>
              <input
                type="text"
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                maxLength={descriptionMaxLength}
                className={errors.description ? 'error' : ''}
                placeholder="Enter workflow description"
              />
              <div className="field-info">
                <span className={`char-counter ${remainingChars < 10 ? 'warning' : ''}`}>
                  {remainingChars} characters remaining
                </span>
              </div>
              {errors.description && (
                <span className="field-error">{errors.description}</span>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="params">
                Parameters <span className="required">*</span>
              </label>
              <textarea
                id="params"
                name="params"
                value={formData.params}
                onChange={handleInputChange}
                rows="6"
                className={errors.params ? 'error' : ''}
                placeholder="Enter workflow parameters"
              />
              {errors.params && (
                <span className="field-error">{errors.params}</span>
              )}
            </div>
            
            <div className="form-group info-box">
              <p className="info-text">
                <strong>Note:</strong> The workflow status cannot be changed from this page. 
                Use the status button on the workflow list page to change the status.
              </p>
            </div>
            
            <div className="form-group">
              <label htmlFor="email_user_id">
                Email User ID <span className="required">*</span>
              </label>
              <input
                type="text"
                id="email_user_id"
                name="email_user_id"
                value={formData.email_user_id}
                onChange={handleInputChange}
                className={errors.email_user_id ? 'error' : ''}
                placeholder="Enter email user ID"
              />
              {errors.email_user_id && (
                <span className="field-error">{errors.email_user_id}</span>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="email_user_password">
                Email User Password <span className="required">*</span>
              </label>
              <input
                type="password"
                id="email_user_password"
                name="email_user_password"
                value={formData.email_user_password}
                onChange={handleInputChange}
                className={errors.email_user_password ? 'error' : ''}
                placeholder="Enter email user password"
              />
              {errors.email_user_password && (
                <span className="field-error">{errors.email_user_password}</span>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="prefix_bucket">
                Prefix Bucket
              </label>
              <input
                type="text"
                id="prefix_bucket"
                name="prefix_bucket"
                value={formData.prefix_bucket}
                readOnly
                disabled
                className="readonly-field"
                placeholder="Cannot be modified"
              />
              <div className="field-info">
                <span className="info-text">Prefix Bucket cannot be modified after creation</span>
              </div>
            </div>
            
            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update Workflow'}
              </button>
              <Link to="/dashboard" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        )}
        
        {!selectedId && !isLoadingList && workflows.length > 0 && (
          <div className="select-prompt">
            <p>Please select a workflow item from the dropdown above to update.</p>
            <Link to="/dashboard" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default UpdateWorkflow;
