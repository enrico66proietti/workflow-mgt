import { render, screen } from '@testing-library/react';
import { useAuth0 } from '@auth0/auth0-react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

// Mock Auth0
jest.mock('@auth0/auth0-react');

// Mock page components to simplify testing
jest.mock('./pages/LandingPage', () => {
  return function LandingPage() {
    return <div>Landing Page</div>;
  };
});

jest.mock('./pages/Dashboard', () => {
  return function Dashboard() {
    return <div>Dashboard Page</div>;
  };
});

jest.mock('./pages/CreateWorkflow', () => {
  return function CreateWorkflow() {
    return <div>Create Workflow Page</div>;
  };
});

jest.mock('./pages/ListWorkflows', () => {
  return function ListWorkflows() {
    return <div>List Workflows Page</div>;
  };
});

jest.mock('./pages/ReadWorkflow', () => {
  return function ReadWorkflow() {
    return <div>Read Workflow Page</div>;
  };
});

jest.mock('./pages/UpdateWorkflow', () => {
  return function UpdateWorkflow() {
    return <div>Update Workflow Page</div>;
  };
});

jest.mock('./pages/DeleteWorkflow', () => {
  return function DeleteWorkflow() {
    return <div>Delete Workflow Page</div>;
  };
});

jest.mock('./pages/RunWorkflow', () => {
  return function RunWorkflow() {
    return <div>Run Workflow Page</div>;
  };
});

describe('App Routing', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Set default environment variables
    process.env.REACT_APP_AUTH0_DOMAIN = 'test.auth0.com';
    process.env.REACT_APP_AUTH0_CLIENT_ID = 'test-client-id';
    process.env.REACT_APP_AUTH0_AUDIENCE = 'test-audience';
  });

  test('navigates to landing page on root path', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Landing Page')).toBeInTheDocument();
  });

  test('navigates to dashboard when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
  });

  test('redirects to landing page when accessing dashboard without authentication', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Landing Page')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard Page')).not.toBeInTheDocument();
  });

  test('navigates to create workflow page when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/workflow/create']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Create Workflow Page')).toBeInTheDocument();
  });

  test('navigates to list workflows page when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/workflow/list']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('List Workflows Page')).toBeInTheDocument();
  });

  test('navigates to read workflow page when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/workflow/read/1']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Read Workflow Page')).toBeInTheDocument();
  });

  test('navigates to update workflow page when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/workflow/update/1']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Update Workflow Page')).toBeInTheDocument();
  });

  test('navigates to delete workflow page when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/workflow/delete/1']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Delete Workflow Page')).toBeInTheDocument();
  });

  test('navigates to run workflow page when authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/workflow/run/1']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Run Workflow Page')).toBeInTheDocument();
  });

  test('redirects protected routes to landing page when not authenticated', () => {
    useAuth0.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
    });

    const protectedRoutes = [
      '/workflow/create',
      '/workflow/list',
      '/workflow/read/1',
      '/workflow/update/1',
      '/workflow/delete/1',
      '/workflow/run/1',
    ];

    protectedRoutes.forEach((route) => {
      const { unmount } = render(
        <MemoryRouter initialEntries={[route]}>
          <App />
        </MemoryRouter>
      );

      expect(screen.getByText('Landing Page')).toBeInTheDocument();
      unmount();
    });
  });
});
