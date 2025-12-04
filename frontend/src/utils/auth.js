/**
 * Authentication utility functions for Auth0 integration
 */

/**
 * Get the access token from Auth0
 * @param {Function} getAccessTokenSilently - Auth0 hook function to get access token
 * @returns {Promise<string>} Access token
 */
export const getAccessToken = async (getAccessTokenSilently) => {
  try {
    const token = await getAccessTokenSilently({
      authorizationParams: {
        audience: process.env.REACT_APP_AUTH0_AUDIENCE,
        scope: "openid profile email"
      }
    });
    return token;
  } catch (error) {
    console.error('Error getting access token:', error);
    throw error;
  }
};

/**
 * Check if user is authenticated
 * @param {boolean} isAuthenticated - Auth0 authentication status
 * @param {boolean} isLoading - Auth0 loading status
 * @returns {boolean} True if authenticated and not loading
 */
export const checkAuthStatus = (isAuthenticated, isLoading) => {
  return isAuthenticated && !isLoading;
};

/**
 * Handle user logout
 * @param {Function} logout - Auth0 logout function
 * @param {string} returnTo - URL to return to after logout (defaults to origin)
 */
export const handleLogout = (logout, returnTo = window.location.origin) => {
  logout({
    logoutParams: {
      returnTo: returnTo
    }
  });
};
