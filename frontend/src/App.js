import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Auth0Provider } from '@auth0/auth0-react';
import './App.css';

// Import components
import ProtectedRoute from './components/ProtectedRoute';
import Auth0ErrorDisplay from './components/Auth0ErrorBoundary';

// Import pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import CreateWorkflow from './pages/CreateWorkflow';
import ReadWorkflow from './pages/ReadWorkflow';
import UpdateWorkflow from './pages/UpdateWorkflow';
import DeleteWorkflow from './pages/DeleteWorkflow';
import ListWorkflows from './pages/ListWorkflows';
import RunWorkflow from './pages/RunWorkflow';
import NotFound from './pages/NotFound';

const domain = process.env.REACT_APP_AUTH0_DOMAIN;
const clientId = process.env.REACT_APP_AUTH0_CLIENT_ID;
const audience = process.env.REACT_APP_AUTH0_AUDIENCE;

// Debug logging - check if environment variables are loaded
console.log('🔍 Auth0 Configuration Check:');
console.log('Auth0 Domain:', domain);
console.log('Auth0 Client ID:', clientId);
console.log('Auth0 Audience:', audience);
console.log('Redirect URI:', window.location.origin);

if (!domain || !clientId || !audience) {
  console.error('❌ Missing Auth0 configuration! Check your .env file.');
}

function App() {
  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: audience,
        scope: "openid profile email"
      }}
      cacheLocation="localstorage"
      useRefreshTokens={true}
      onRedirectCallback={(appState) => {
        console.log('✅ Auth0 redirect callback:', appState);
      }}
    >
      <Router>
        <div className="App">
          <Auth0ErrorDisplay />
          <Routes>
            {/* Public route - Landing page */}
            <Route path="/" element={<LandingPage />} />
            
            {/* Protected routes - require authentication */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/workflow/create" 
              element={
                <ProtectedRoute>
                  <CreateWorkflow />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/workflow/read/:id?" 
              element={
                <ProtectedRoute>
                  <ReadWorkflow />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/workflow/update/:id?" 
              element={
                <ProtectedRoute>
                  <UpdateWorkflow />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/workflow/delete/:id?" 
              element={
                <ProtectedRoute>
                  <DeleteWorkflow />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/workflow/list" 
              element={
                <ProtectedRoute>
                  <ListWorkflows />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/workflow/run/:id?" 
              element={
                <ProtectedRoute>
                  <RunWorkflow />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch-all route for 404 Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </Auth0Provider>
  );
}

export default App;
