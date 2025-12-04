import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const { user, isAuthenticated, logout } = useAuth0();

  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin
      }
    });
  };

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      {isAuthenticated && (
        <div className="user-info">
          <p>Authenticated as: {user?.email || user?.name}</p>
          <button onClick={handleLogout} className="btn btn-logout">
            Log Out
          </button>
        </div>
      )}

      <nav className="dashboard-nav">
        <h2>Workflow Operations</h2>
        <ul>
          <li>
            <Link to="/workflow/create">Create Workflow Item</Link>
          </li>
          <li>
            <Link to="/workflow/read">Read Workflow Item</Link>
          </li>
          <li>
            <Link to="/workflow/update">Update Workflow Item</Link>
          </li>
          <li>
            <Link to="/workflow/delete">Delete Workflow Item</Link>
          </li>
          <li>
            <Link to="/workflow/list">List Workflow Items</Link>
          </li>
          <li>
            <Link to="/workflow/run">Run Workflow</Link>
          </li>
        </ul>
      </nav>

      <Link to="/" className="back-link">Back to Home</Link>
    </div>
  );
}

export default Dashboard;
