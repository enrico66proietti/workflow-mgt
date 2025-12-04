import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import Dashboard from './Dashboard';

// Mock Auth0
jest.mock('@auth0/auth0-react');

describe('Dashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders dashboard with authentication status when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    // Dashboard title should be visible
    expect(screen.getByRole('heading', { name: /dashboard/i, level: 1 })).toBeInTheDocument();
    
    // Authentication status should be displayed
    expect(screen.getByText(/authenticated as:.*test@example\.com/i)).toBeInTheDocument();
  });

  test('renders dashboard without authentication status when not authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      user: null,
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    // Dashboard title should be visible
    expect(screen.getByRole('heading', { name: /dashboard/i, level: 1 })).toBeInTheDocument();
    
    // Authentication status should not be displayed
    expect(screen.queryByText(/authenticated as:/i)).not.toBeInTheDocument();
  });

  test('displays navigation menu with all 6 operation options', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    // Navigation heading should be visible
    expect(screen.getByRole('heading', { name: /workflow operations/i, level: 2 })).toBeInTheDocument();

    // All 6 operation links should be present
    expect(screen.getByRole('link', { name: /create workflow item/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /read workflow item/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /update workflow item/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /delete workflow item/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /list workflow items/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /run workflow/i })).toBeInTheDocument();
  });

  test('navigation links point to correct routes', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    // Verify each link has the correct href
    expect(screen.getByRole('link', { name: /create workflow item/i })).toHaveAttribute('href', '/workflow/create');
    expect(screen.getByRole('link', { name: /read workflow item/i })).toHaveAttribute('href', '/workflow/read');
    expect(screen.getByRole('link', { name: /update workflow item/i })).toHaveAttribute('href', '/workflow/update');
    expect(screen.getByRole('link', { name: /delete workflow item/i })).toHaveAttribute('href', '/workflow/delete');
    expect(screen.getByRole('link', { name: /list workflow items/i })).toHaveAttribute('href', '/workflow/list');
    expect(screen.getByRole('link', { name: /run workflow/i })).toHaveAttribute('href', '/workflow/run');
  });

  test('displays user name when email is not available', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      user: { name: 'Test User' },
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    // User name should be displayed
    expect(screen.getByText(/authenticated as:.*test user/i)).toBeInTheDocument();
  });

  test('renders back to home link', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      user: { email: 'test@example.com' },
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    // Back to home link should be present
    const backLink = screen.getByRole('link', { name: /back to home/i });
    expect(backLink).toBeInTheDocument();
    expect(backLink).toHaveAttribute('href', '/');
  });
});
