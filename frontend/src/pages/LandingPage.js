import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

function LandingPage() {
  const { loginWithRedirect, logout, isAuthenticated, isLoading, user } = useAuth0();
  const navigate = useNavigate();

  // Redirect to dashboard after successful login
  React.useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleLogin = () => {
    loginWithRedirect();
  };

  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin
      }
    });
  };

  if (isLoading) {
    return (
      <div className="landing-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-page">
      <div className="landing-container">
        <header className="landing-header">
          <h1>Workflow Management System</h1>
          <p className="landing-subtitle">Manage your workflows efficiently and securely</p>
        </header>

        <div className="landing-content">
          {/* Display authentication status */}
          <div className="auth-status">
            {isAuthenticated ? (
              <>
                <div className="status-indicator authenticated">
                  <span className="status-dot"></span>
                  <span>Authenticated</span>
                </div>
                {user && (
                  <p className="user-info">
                    Logged in as: <strong>{user.email || user.name}</strong>
                  </p>
                )}
              </>
            ) : (
              <div className="status-indicator not-authenticated">
                <span className="status-dot"></span>
                <span>Not Authenticated</span>
              </div>
            )}
          </div>

          {/* Auth buttons */}
          <div className="auth-actions">
            {!isAuthenticated ? (
              <button className="btn btn-primary" onClick={handleLogin}>
                Log In with Auth0
              </button>
            ) : (
              <button className="btn btn-secondary" onClick={handleLogout}>
                Log Out
              </button>
            )}
          </div>

          {!isAuthenticated && (
            <div className="landing-info">
              <p>Please log in to access the workflow management dashboard</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
