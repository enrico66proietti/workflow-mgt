import { render, screen } from '@testing-library/react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import ProtectedRoute from './ProtectedRoute';

// Mock Auth0
jest.mock('@auth0/auth0-react');

describe('ProtectedRoute', () => {
  const TestChild = () => <div>Protected Content</div>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('redirects to landing page when not authenticated', () => {
    // Mock unauthenticated state
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
    });

    render(
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<div>Landing Page</div>} />
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <TestChild />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    );

    // Should redirect to landing page
    expect(screen.getByText('Landing Page')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  test('renders children when authenticated', () => {
    // Mock authenticated state
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<div>Landing Page</div>} />
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <TestChild />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    );

    // Should render protected content
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByText('Landing Page')).not.toBeInTheDocument();
  });

  test('shows loading state while authentication is being determined', () => {
    // Mock loading state
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
    });

    render(
      <BrowserRouter>
        <Routes>
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <TestChild />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    );

    // Should show loading message
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });
});
