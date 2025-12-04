import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';

/**
 * ProtectedRoute component that wraps routes requiring authentication
 * Redirects to landing page if user is not authenticated
 * Shows loading state while authentication status is being determined
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth0();

  // Show loading state while Auth0 is checking authentication
  if (isLoading) {
    return (
      <div className="loading-container">
        <p>Loading...</p>
      </div>
    );
  }

  // Redirect to landing page if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Render children if authenticated
  return children;
}

export default ProtectedRoute;
