import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import DeleteWorkflow from './DeleteWorkflow';

// Mock Auth0
jest.mock('@auth0/auth0-react');

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(),
  delete: jest.fn(),
}));

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useParams: () => ({}),
}));

// Mock getAccessToken utility
jest.mock('../utils/auth');

describe('DeleteWorkflow', () => {
  const mockGetAccessTokenSilently = jest.fn();
  let axios;
  let getAccessToken;

  const mockWorkflows = [
    { id: 1, description: 'Test Workflow 1', state: 'Active' },
    { id: 2, description: 'Test Workflow 2', state: 'Draft' },
  ];

  const mockWorkflowDetails = {
    id: 1,
    description: 'Test Workflow 1',
    params: 'Test parameters',
    state: 'Active',
  };

  beforeEach(() => {
    // Import axios and auth after mocking
    axios = require('axios');
    const auth = require('../utils/auth');
    getAccessToken = auth.getAccessToken;
    
    jest.clearAllMocks();
    
    // Mock getAccessToken to return a token
    getAccessToken.mockResolvedValue('mock-token');
    
    useAuth0.mockReturnValue({
      getAccessTokenSilently: mockGetAccessTokenSilently,
    });

    // Mock successful workflows list fetch by default
    axios.get.mockResolvedValue({
      data: mockWorkflows,
    });
  });

  test('component displays workflow item for confirmation', async () => {
    // Mock workflow details fetch
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const user = userEvent.setup();
    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load and display
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
      expect(screen.getByText('Test parameters')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    // Should show delete button
    expect(screen.getByRole('button', { name: /delete workflow/i })).toBeInTheDocument();
  });

  test('confirmation dialog appears before deletion', async () => {
    // Mock workflow details fetch
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButton = screen.getByRole('button', { name: /delete workflow/i });
    await user.click(deleteButton);

    // Confirmation dialog should appear
    await waitFor(() => {
      expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
      expect(screen.getByText(/are you sure you want to delete this workflow item/i)).toBeInTheDocument();
      expect(screen.getByText(/this action cannot be undone/i, { selector: '.confirm-warning' })).toBeInTheDocument();
    });

    // Should show Yes, Delete and Cancel buttons
    expect(screen.getByRole('button', { name: /yes, delete/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  test('successful deletion', async () => {
    // Mock workflow details fetch and successful deletion
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });
    axios.delete.mockResolvedValue({ data: { message: 'Deleted successfully' } });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButton = screen.getByRole('button', { name: /delete workflow/i });
    await user.click(deleteButton);

    // Wait for confirmation dialog
    await waitFor(() => {
      expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /yes, delete/i });
    await user.click(confirmButton);

    // Should show success message
    await waitFor(() => {
      expect(screen.getByText(/workflow item deleted successfully/i)).toBeInTheDocument();
    });

    // Should call delete API with correct parameters
    expect(axios.delete).toHaveBeenCalledWith(
      expect.stringContaining('/api/workflows/1'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer mock-token',
        }),
      })
    );

    // Should navigate to list page after delay
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/workflow/list');
    }, { timeout: 3000 });
  });

  test('error message display on deletion failure', async () => {
    // Mock workflow details fetch and failed deletion
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });
    axios.delete.mockRejectedValue({
      response: {
        status: 500,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButton = screen.getByRole('button', { name: /delete workflow/i });
    await user.click(deleteButton);

    // Wait for confirmation dialog
    await waitFor(() => {
      expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /yes, delete/i });
    await user.click(confirmButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/failed to delete workflow item/i)).toBeInTheDocument();
    });

    // Should not navigate
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('error message display on 404 not found', async () => {
    // Mock workflow details fetch and 404 deletion error
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });
    axios.delete.mockRejectedValue({
      response: {
        status: 404,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButton = screen.getByRole('button', { name: /delete workflow/i });
    await user.click(deleteButton);

    // Wait for confirmation dialog
    await waitFor(() => {
      expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /yes, delete/i });
    await user.click(confirmButton);

    // Should show 404 error message
    await waitFor(() => {
      expect(screen.getByText(/workflow item not found.*may have already been deleted/i)).toBeInTheDocument();
    });
  });

  test('error message display on authentication error', async () => {
    // Mock workflow details fetch and authentication error
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });
    axios.delete.mockRejectedValue({
      response: {
        status: 401,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButton = screen.getByRole('button', { name: /delete workflow/i });
    await user.click(deleteButton);

    // Wait for confirmation dialog
    await waitFor(() => {
      expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /yes, delete/i });
    await user.click(confirmButton);

    // Should show authentication error
    await waitFor(() => {
      expect(screen.getByText(/authentication failed.*please log in again/i)).toBeInTheDocument();
    });
  });

  test('cancel button in confirmation dialog closes dialog', async () => {
    // Mock workflow details fetch
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButton = screen.getByRole('button', { name: /delete workflow/i });
    await user.click(deleteButton);

    // Wait for confirmation dialog
    await waitFor(() => {
      expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
    });

    // Click cancel button
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    // Dialog should be closed
    await waitFor(() => {
      expect(screen.queryByText(/confirm deletion/i)).not.toBeInTheDocument();
    });

    // Delete API should not be called
    expect(axios.delete).not.toHaveBeenCalled();
  });

  test('delete button is disabled while deleting', async () => {
    // Mock workflow details fetch and slow deletion
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });
    axios.delete.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ data: {} }), 100)));

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButton = screen.getByRole('button', { name: /delete workflow/i });
    await user.click(deleteButton);

    // Wait for confirmation dialog
    await waitFor(() => {
      expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /yes, delete/i });
    await user.click(confirmButton);

    // Delete button should be disabled and show "Deleting..."
    await waitFor(() => {
      const deleteBtn = screen.getByRole('button', { name: /deleting/i });
      expect(deleteBtn).toBeDisabled();
    });

    // Wait for completion
    await waitFor(() => {
      expect(screen.getByText(/workflow item deleted successfully/i)).toBeInTheDocument();
    });
  });

  test('displays empty state when no workflows exist', async () => {
    // Mock empty workflows list
    axios.get.mockResolvedValue({ data: [] });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    // Should show empty state message
    await waitFor(() => {
      expect(screen.getByText(/no workflow items available/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /create your first workflow/i })).toBeInTheDocument();
    });
  });

  test('displays error when workflow list fails to load', async () => {
    // Mock failed workflows list fetch
    axios.get.mockRejectedValue({
      response: {
        status: 500,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/failed to load workflow items/i)).toBeInTheDocument();
    });
  });

  test('displays error when workflow details fail to load', async () => {
    // Mock successful list fetch but failed details fetch
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockRejectedValueOnce({
        response: {
          status: 404,
          data: {},
        },
      });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/workflow item not found/i)).toBeInTheDocument();
    });
  });

  test('warning message is displayed before deletion', async () => {
    // Mock workflow details fetch
    axios.get
      .mockResolvedValueOnce({ data: mockWorkflows })
      .mockResolvedValueOnce({ data: mockWorkflowDetails });

    render(
      <BrowserRouter>
        <DeleteWorkflow />
      </BrowserRouter>
    );

    const user = userEvent.setup();

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');

    // Select a workflow
    await user.selectOptions(selector, '1');

    // Wait for workflow details to load
    await waitFor(() => {
      expect(screen.getByText('Test Workflow 1')).toBeInTheDocument();
    });

    // Should show warning message
    const warningElement = screen.getByText(/this action cannot be undone.*permanently deleted/i);
    expect(warningElement).toBeInTheDocument();
  });
});
