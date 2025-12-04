import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';

/**
 * Component to display Auth0 errors
 * Useful for debugging authentication issues
 */
function Auth0ErrorDisplay() {
  const { error } = useAuth0();

  if (error) {
    console.error('🚨 Auth0 Error:', error);
    
    return (
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        backgroundColor: '#ff4444',
        color: 'white',
        padding: '20px',
        borderRadius: '8px',
        maxWidth: '400px',
        zIndex: 9999,
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 10px 0' }}>🚨 Authentication Error</h3>
        <p style={{ margin: '0 0 10px 0' }}>
          <strong>Message:</strong> {error.message}
        </p>
        {error.error && (
          <p style={{ margin: '0 0 10px 0' }}>
            <strong>Error Code:</strong> {error.error}
          </p>
        )}
        {error.error_description && (
          <p style={{ margin: '0' }}>
            <strong>Description:</strong> {error.error_description}
          </p>
        )}
        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: '10px',
            padding: '8px 16px',
            backgroundColor: 'white',
            color: '#ff4444',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Reload Page
        </button>
      </div>
    );
  }

  return null;
}

export default Auth0ErrorDisplay;
