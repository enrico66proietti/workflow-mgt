import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { getAccessToken } from '../utils/auth';
import { workflowService, setAuthToken } from '../services';
import './ListWorkflows.css';

function ListWorkflows() {
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();
  
  const [workflows, setWorkflows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [statusUpdateId, setStatusUpdateId] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const itemsPerPage = 8;

  const fetchWorkflows = useCallback(async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);
      
      const data = await workflowService.list();
      setWorkflows(data);
    } catch (err) {
      console.error('Error fetching workflows:', err);
      setError(err.message || 'Failed to load workflow items. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [getAccessTokenSilently]);

  useEffect(() => {
    fetchWorkflows();
  }, [fetchWorkflows]);

  const handleView = (id) => {
    navigate(`/workflow/read/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/workflow/update/${id}`);
  };

  const handleDelete = (id) => {
    navigate(`/workflow/delete/${id}`);
  };

  const handleRun = (id) => {
    navigate(`/workflow/run/${id}`);
  };

  const handleStatusClick = (workflow) => {
    setStatusUpdateId(workflow.id);
    setSelectedStatus(workflow.state);
    setShowStatusModal(true);
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdateId || !selectedStatus) {
      return;
    }

    try {
      const token = await getAccessToken(getAccessTokenSilently);
      setAuthToken(token);
      
      await workflowService.updateStatus(statusUpdateId, selectedStatus);
      
      // Refresh the workflow list
      await fetchWorkflows();
      
      // Close modal
      setShowStatusModal(false);
      setStatusUpdateId(null);
      setSelectedStatus('');
    } catch (err) {
      console.error('Error updating workflow status:', err);
      setError(err.message || 'Failed to update workflow status. Please try again.');
      setShowStatusModal(false);
    }
  };

  const handleCancelStatusUpdate = () => {
    setShowStatusModal(false);
    setStatusUpdateId(null);
    setSelectedStatus('');
  };

  // Pagination logic
  const totalPages = Math.ceil(workflows.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentWorkflows = workflows.slice(startIndex, endIndex);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className="list-workflows">
      <div className="list-workflows-container">
        <h1>List Workflow Items</h1>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        {isLoading ? (
          <div className="loading-message">
            Loading workflow items...
          </div>
        ) : workflows.length === 0 ? (
          <div className="empty-state">
            <p>No workflow items found.</p>
            <Link to="/workflow/create" className="btn btn-primary">
              Create Your First Workflow
            </Link>
          </div>
        ) : (
          <div className="workflows-table-container">
            <table className="workflows-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>State</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentWorkflows.map((workflow) => (
                  <tr key={workflow.id}>
                    <td className="name-cell">{workflow.name}</td>
                    <td className="description-cell">{workflow.description}</td>
                    <td>
                      <span className={`state-badge state-${workflow.state.toLowerCase()}`}>
                        {workflow.state}
                      </span>
                    </td>
                    <td className="status-cell">
                      <button
                        onClick={() => handleStatusClick(workflow)}
                        className="btn-action btn-status"
                        title="Change Status"
                      >
                        Change Status
                      </button>
                    </td>
                    <td className="actions-cell">
                      <button
                        onClick={() => handleView(workflow.id)}
                        className="btn-action btn-view"
                        title="View"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleEdit(workflow.id)}
                        className="btn-action btn-edit"
                        title="Edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(workflow.id)}
                        className="btn-action btn-delete"
                        title="Delete"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => handleRun(workflow.id)}
                        className="btn-action btn-run"
                        title="Run"
                      >
                        Run
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                  title="Previous page"
                >
                  &lt;
                </button>
                <span className="pagination-info">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                  title="Next page"
                >
                  &gt;
                </button>
              </div>
            )}
          </div>
        )}
        
        <div className="list-actions">
          <Link to="/dashboard" className="btn btn-secondary">
            Back to Dashboard
          </Link>
          {workflows.length > 0 && (
            <Link to="/workflow/create" className="btn btn-primary">
              Create New Workflow
            </Link>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={handleCancelStatusUpdate}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Update Workflow Status</h2>
            <div className="modal-body">
              <label>Select New Status:</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="status"
                    value="Active"
                    checked={selectedStatus === 'Active'}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  />
                  <span>Active</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="status"
                    value="Draft"
                    checked={selectedStatus === 'Draft'}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  />
                  <span>Draft</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="status"
                    value="Closed"
                    checked={selectedStatus === 'Closed'}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  />
                  <span>Closed</span>
                </label>
              </div>
            </div>
            <div className="modal-actions">
              <button onClick={handleStatusUpdate} className="btn btn-primary">
                Update Status
              </button>
              <button onClick={handleCancelStatusUpdate} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ListWorkflows;
