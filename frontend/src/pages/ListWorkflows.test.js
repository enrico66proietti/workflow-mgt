import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';
import ListWorkflows from './ListWorkflows';

// Mock Auth0
jest.mock('@auth0/auth0-react');

// Mock axios
jest.mock('axios');

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock getAccessToken utility
jest.mock('../utils/auth', () => ({
  getAccessToken: jest.fn().mockResolvedValue('mock-token'),
}));

describe('ListWorkflows', () => {
  const mockGetAccessTokenSilently = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useAuth0.mockReturnValue({
      getAccessTokenSilently: mockGetAccessTokenSilently,
    });
  });

  test('fetches and displays workflow items', async () => {
    const mockWorkflows = [
      { id: 1, description: 'Test Workflow 1', state: 'Active' },
      { id: 2, description: 'Test Workflow 2', state: 'Draft' },
    ];

    axios.get.mockResolvedValueOnce({ data: mockWorkflows });

    render(
      <BrowserRouter>
        <ListWorkflows />
      </BrowserRouter>
    );

    // Should show loading initially
    expect(screen.getByText(/loading workflow items/i)).toBeInTheDocument();

    // Wait for workflows to be displayed
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    expect(screen.getByText('Test Workflow 2')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  test('displays empty state message when no items exist', async () => {
    axios.get.mockResolvedValueOnce({ data: [] });

    render(
      <BrowserRouter>
        <ListWorkflows />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/no workflow items found/i)).toBeInTheDocument();
    });

    // Should show link to create first workflow
    const createLink = screen.getByRole('link', { name: /create your first workflow/i });
    expect(createLink).toBeInTheDocument();
    expect(createLink).toHaveAttribute('href', '/workflow/create');
  });

  test('action buttons navigate to correct pages', async () => {
    const user = userEvent.setup();
    const mockWorkflows = [
      { id: 1, description: 'Test Workflow', state: 'Active' },
    ];

    axios.get.mockResolvedValueOnce({ data: mockWorkflows });

    render(
      <BrowserRouter>
        <ListWorkflows />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Workflow')).toBeInTheDocument();
    });

    // Test View button
    const viewButton = screen.getByRole('button', { name: /view/i });
    await user.click(viewButton);
    expect(mockNavigate).toHaveBeenCalledWith('/workflow/read/1');

    // Test Edit button
    const editButton = screen.getByRole('button', { name: /edit/i });
    await user.click(editButton);
    expect(mockNavigate).toHaveBeenCalledWith('/workflow/update/1');

    // Test Delete button
    const deleteButton = screen.getByRole('button', { name: /delete/i });
    await user.click(deleteButton);
    expect(mockNavigate).toHaveBeenCalledWith('/workflow/delete/1');

    // Test Run button
    const runButton = screen.getByRole('button', { name: /run/i });
    await user.click(runButton);
    expect(mockNavigate).toHaveBeenCalledWith('/workflow/run/1');
  });

  test('handles API error with authentication failure', async () => {
    axios.get.mockRejectedValueOnce({
      response: { status: 401 },
    });

    render(
      <BrowserRouter>
        <ListWorkflows />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/authentication failed/i)).toBeInTheDocument();
    });
  });

  test('handles API error with server error', async () => {
    axios.get.mockRejectedValueOnce({
      response: { status: 500 },
    });

    render(
      <BrowserRouter>
        <ListWorkflows />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/failed to load workflow items/i)).toBeInTheDocument();
    });
  });

  test('handles network error', async () => {
    axios.get.mockRejectedValueOnce({
      request: {},
    });

    render(
      <BrowserRouter>
        <ListWorkflows />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/unable to connect to server/i)).toBeInTheDocument();
    });
  });

  test('handles unexpected error', async () => {
    axios.get.mockRejectedValueOnce(new Error('Unexpected error'));

    render(
      <BrowserRouter>
        <ListWorkflows />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/an unexpected error occurred/i)).toBeInTheDocument();
    });
  });
});
