import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import LandingPage from './LandingPage';

// Mock Auth0
jest.mock('@auth0/auth0-react');

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('LandingPage', () => {
  const mockLoginWithRedirect = jest.fn();
  const mockLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders login button when not authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // Login button should be visible
    const loginButton = screen.getByRole('button', { name: /log in with auth0/i });
    expect(loginButton).toBeInTheDocument();
    
    // Logout button should not be visible
    expect(screen.queryByRole('button', { name: /log out/i })).not.toBeInTheDocument();
  });

  test('triggers Auth0 login when login button is clicked', async () => {
    const user = userEvent.setup();
    
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    const loginButton = screen.getByRole('button', { name: /log in with auth0/i });
    await user.click(loginButton);

    // loginWithRedirect should be called
    expect(mockLoginWithRedirect).toHaveBeenCalledTimes(1);
  });

  test('renders logout button when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // Logout button should be visible
    const logoutButton = screen.getByRole('button', { name: /log out/i });
    expect(logoutButton).toBeInTheDocument();
    
    // Login button should not be visible
    expect(screen.queryByRole('button', { name: /log in with auth0/i })).not.toBeInTheDocument();
  });

  test('triggers Auth0 logout when logout button is clicked', async () => {
    const user = userEvent.setup();
    
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    const logoutButton = screen.getByRole('button', { name: /log out/i });
    await user.click(logoutButton);

    // logout should be called with correct parameters
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockLogout).toHaveBeenCalledWith({
      logoutParams: {
        returnTo: window.location.origin
      }
    });
  });

  test('redirects to dashboard after successful login', async () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // navigate should be called with /dashboard
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  test('does not redirect when not authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // navigate should not be called
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('does not redirect while loading', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: true,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // navigate should not be called while loading
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('displays authenticated status when logged in', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Authenticated')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  test('displays not authenticated status when logged out', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Not Authenticated')).toBeInTheDocument();
  });

  test('shows loading state while authentication is being determined', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
      loginWithRedirect: mockLoginWithRedirect,
      logout: mockLogout,
    });

    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
