import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import ReadWorkflow from './ReadWorkflow';

// Mock Auth0
jest.mock('@auth0/auth0-react');

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(),
}));

// Mock useParams
const mockParams = {};
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => mockParams,
}));

// Mock getAccessToken utility
jest.mock('../utils/auth');

describe('ReadWorkflow', () => {
  const mockGetAccessTokenSilently = jest.fn();
  let axios;
  let getAccessToken;

  const mockWorkflowsList = [
    { id: 1, description: 'Test Workflow 1', state: 'Active' },
    { id: 2, description: 'Test Workflow 2', state: 'Draft' },
    { id: 3, description: 'Test Workflow 3', state: 'Active' },
  ];

  const mockWorkflowDetails = {
    id: 1,
    description: 'Test Workflow 1',
    params: 'Test parameters for workflow 1',
    state: 'Active',
  };

  beforeEach(() => {
    // Import axios and auth after mocking
    axios = require('axios');
    const auth = require('../utils/auth');
    getAccessToken = auth.getAccessToken;
    
    jest.clearAllMocks();
    
    // Reset mock params
    mockParams.id = undefined;
    
    // Mock getAccessToken to return a token
    getAccessToken.mockResolvedValue('mock-token');
    
    useAuth0.mockReturnValue({
      getAccessTokenSilently: mockGetAccessTokenSilently,
    });
  });

  test('component fetches and displays workflow item details', async () => {
    const user = userEvent.setup();

    // Mock API responses
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflowsList }) // List call
      .mockResolvedValueOnce({ data: mockWorkflowDetails }); // Details call

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Select a workflow from dropdown
    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Verify details are displayed
    expect(screen.getByText('Test parameters for workflow 1')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();

    // Verify API calls
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining('/api/workflows'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer mock-token',
        }),
      })
    );

    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining('/api/workflows/1'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer mock-token',
        }),
      })
    );
  });

  test('component displays workflow details from URL parameter', async () => {
    // Set URL parameter
    mockParams.id = '2';

    const mockWorkflow2Details = {
      id: 2,
      description: 'Test Workflow 2',
      params: 'Test parameters for workflow 2',
      state: 'Draft',
    };

    // Mock API responses
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflowsList }) // List call
      .mockResolvedValueOnce({ data: mockWorkflow2Details }); // Details call

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for workflow details to load automatically
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 2')).toBeInTheDocument();
    });

    // Verify details are displayed
    expect(screen.getByText('Test parameters for workflow 2')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();

    // Verify selector has correct value
    const selector = screen.getByRole('combobox');
    expect(selector).toHaveValue('2');
  });

  test('not found error handling', async () => {
    const user = userEvent.setup();

    // Mock API responses - list succeeds, details returns 404
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflowsList })
      .mockRejectedValueOnce({
        response: {
          status: 404,
          data: {},
        },
      });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Select a workflow
    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/workflow item not found/i)).toBeInTheDocument();
    });

    // Details should not be displayed
    expect(screen.queryByText('Test parameters for workflow 1')).not.toBeInTheDocument();
  });

  test('API error handling for list fetch', async () => {
    // Mock API error for list
    axios.get.mockRejectedValueOnce({
      response: {
        status: 500,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/failed to load workflow items/i)).toBeInTheDocument();
    });

    // Selector should not be displayed
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  test('API error handling for details fetch', async () => {
    const user = userEvent.setup();

    // Mock API responses - list succeeds, details fails
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflowsList })
      .mockRejectedValueOnce({
        response: {
          status: 500,
          data: {},
        },
      });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Select a workflow
    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/failed to load workflow details/i)).toBeInTheDocument();
    });

    // Details should not be displayed
    expect(screen.queryByText('Test parameters for workflow 1')).not.toBeInTheDocument();
  });

  test('authentication error handling', async () => {
    // Mock authentication error
    axios.get.mockRejectedValueOnce({
      response: {
        status: 401,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/authentication failed.*please log in again/i)).toBeInTheDocument();
    });
  });

  test('network error handling', async () => {
    // Mock network error
    axios.get.mockRejectedValueOnce({
      request: {},
    });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/unable to connect to server/i)).toBeInTheDocument();
    });
  });

  test('displays loading state while fetching list', () => {
    // Mock API with delay
    axios.get.mockImplementation(() => new Promise(() => {})); // Never resolves

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Should show loading message
    expect(screen.getByText(/loading workflows/i)).toBeInTheDocument();
  });

  test('displays loading state while fetching details', async () => {
    const user = userEvent.setup();

    // Mock API responses - list succeeds immediately, details delayed
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflowsList })
      .mockImplementation(() => new Promise(() => {})); // Never resolves

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Select a workflow
    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Should show loading message for details
    expect(screen.getByText(/loading workflow details/i)).toBeInTheDocument();
  });

  test('displays empty state when no workflows exist', async () => {
    // Mock empty list
    axios.get.mockResolvedValueOnce({ data: [] });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for empty state message
    await waitFor(() => {
      expect(screen.getByText(/no workflow items available/i)).toBeInTheDocument();
    });

    // Should show link to create workflow
    expect(screen.getByRole('link', { name: /create your first workflow/i })).toBeInTheDocument();

    // Selector should not be displayed
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  test('clears details when deselecting workflow', async () => {
    const user = userEvent.setup();

    // Mock API responses
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflowsList })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Select a workflow
    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for details to load
    await waitFor(() => {
      expect(screen.getByText('Test parameters for workflow 1')).toBeInTheDocument();
    });

    // Deselect workflow
    await user.selectOptions(selector, '');

    // Details should be cleared
    expect(screen.queryByText('Test parameters for workflow 1')).not.toBeInTheDocument();
  });

  test('error clears when selecting different workflow', async () => {
    const user = userEvent.setup();

    // Mock API responses - first details call fails, second succeeds
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflowsList })
      .mockRejectedValueOnce({
        response: {
          status: 404,
          data: {},
        },
      })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Select a workflow that will fail
    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for error
    await waitFor(() => {
      expect(screen.getByText(/workflow item not found/i)).toBeInTheDocument();
    });

    // Select a different workflow
    await user.selectOptions(selector, '2');

    // Error should be cleared and new details should load
    await waitFor(() => {
      expect(screen.queryByText(/workflow item not found/i)).not.toBeInTheDocument();
    });
  });

  test('navigation links are present', async () => {
    // Mock API response
    axios.get.mockResolvedValueOnce({ data: mockWorkflowsList });

    render(
      <BrowserRouter>
        <ReadWorkflow />
      </BrowserRouter>
    );

    // Wait for component to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Check for navigation links
    expect(screen.getByRole('link', { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view all workflows/i })).toBeInTheDocument();
  });
});
