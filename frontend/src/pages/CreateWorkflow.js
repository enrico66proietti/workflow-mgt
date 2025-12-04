import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import { workflowService, setAuthToken } from '../services';
import './CreateWorkflow.css';

function CreateWorkflow() {
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    params: '',
    email_user_id: '',
    email_user_password: '',
    prefix_bucket: ''
  });
  
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const nameMaxLength = 100;
  const descriptionMaxLength = 80;
  const nameRemainingChars = nameMaxLength - formData.name.length;
  const remainingChars = descriptionMaxLength - formData.description.length;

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
    
    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length > nameMaxLength) {
      newErrors.name = `Name must not exceed ${nameMaxLength} characters`;
    }
    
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
    
    // Clear previous messages
    setSuccessMessage('');
    setErrors({});
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Get access token and set it for API requests
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);
      
      // Make API call using the service layer
      // State is automatically set to "Closed" by the backend
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        params: formData.params.trim(),
        email_user_id: formData.email_user_id.trim(),
        email_user_password: formData.email_user_password.trim()
      };
      
      // Only include prefix_bucket if provided
      if (formData.prefix_bucket.trim()) {
        payload.prefix_bucket = formData.prefix_bucket.trim();
      }
      
      await workflowService.create(payload);
      
      // Show success message
      setSuccessMessage('Workflow item created successfully!');
      
      // Wait 2.5 seconds before resetting form and redirecting
      setTimeout(() => {
        // Reset form
        setFormData({
          name: '',
          description: '',
          params: '',
          email_user_id: '',
          email_user_password: '',
          prefix_bucket: ''
        });
        
        // Redirect to list page
        navigate('/workflow/list');
      }, 2500);
      
    } catch (error) {
      console.error('Error creating workflow:', error);
      
      // Error handling is now centralized in the API service
      setErrors({ submit: error.message || 'Failed to create workflow item. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="create-workflow">
      <div className="create-workflow-container">
        <h1>Create Workflow Item</h1>
        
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
        
        <form onSubmit={handleSubmit} className="workflow-form">
          <div className="form-group">
            <label htmlFor="name">
              Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              maxLength={nameMaxLength}
              className={errors.name ? 'error' : ''}
              placeholder="Enter unique workflow name"
            />
            <div className="field-info">
              <span className={`char-counter ${nameRemainingChars < 10 ? 'warning' : ''}`}>
                {nameRemainingChars} characters remaining
              </span>
            </div>
            {errors.name && (
              <span className="field-error">{errors.name}</span>
            )}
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
              <strong>Note:</strong> New workflows are automatically created with status "Closed". 
              You can change the status from the workflow list page.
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
              onChange={handleInputChange}
              placeholder={`Defaults to name + "_" (e.g., ${formData.name ? formData.name + '_' : 'workflow-name_'})`}
            />
            <div className="field-info">
              <span className="info-text">Optional. If not provided, defaults to workflow name + "_"</span>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Workflow'}
            </button>
            <Link to="/dashboard" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateWorkflow;
