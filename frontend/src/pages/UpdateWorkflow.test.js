import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import UpdateWorkflow from './UpdateWorkflow';

// Mock Auth0
jest.mock('@auth0/auth0-react');

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(),
  put: jest.fn(),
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

describe('UpdateWorkflow', () => {
  const mockGetAccessTokenSilently = jest.fn();
  let axios;
  let getAccessToken;

  const mockWorkflowsList = [
    { id: 1, description: 'Workflow 1', state: 'Active' },
    { id: 2, description: 'Workflow 2', state: 'Draft' },
  ];

  const mockWorkflowDetails = {
    id: 1,
    description: 'Workflow 1',
    params: 'Test parameters for workflow 1',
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
    axios.get.mockImplementation((url) => {
      if (url.includes('/api/workflows/')) {
        return Promise.resolve({ data: mockWorkflowDetails });
      }
      return Promise.resolve({ data: mockWorkflowsList });
    });
  });

  test('form pre-populates with existing data', async () => {
    render(
      <BrowserRouter>
        <UpdateWorkflow />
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

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    // Check all fields are pre-populated
    expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    expect(screen.getByLabelText(/parameters/i)).toHaveValue('Test parameters for workflow 1');
    expect(screen.getByLabelText(/active/i)).toBeChecked();
  });

  test('description character limit validation', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const descriptionInput = screen.getByLabelText(/description/i);

    // Clear and type exactly 80 characters
    await user.clear(descriptionInput);
    const eightyChars = 'a'.repeat(80);
    await user.type(descriptionInput, eightyChars);

    // Character counter should show 0 remaining
    expect(screen.getByText(/0 characters remaining/i)).toBeInTheDocument();

    // Input should have maxLength attribute
    expect(descriptionInput).toHaveAttribute('maxLength', '80');
  });

  test('required field validation for description', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const descriptionInput = screen.getByLabelText(/description/i);
    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Clear description field
    await user.clear(descriptionInput);

    // Try to submit
    await user.click(submitButton);

    // Should show error for description
    await waitFor(() => {
      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    });

    // Should not call API
    expect(axios.put).not.toHaveBeenCalled();
  });

  test('required field validation for params', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const paramsInput = screen.getByLabelText(/parameters/i);
    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Clear params field
    await user.clear(paramsInput);

    // Try to submit
    await user.click(submitButton);

    // Should show error for params
    await waitFor(() => {
      expect(screen.getByText(/params is required/i)).toBeInTheDocument();
    });

    // Should not call API
    expect(axios.put).not.toHaveBeenCalled();
  });

  test('state validation allows switching between Active and Draft', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const activeRadio = screen.getByLabelText(/active/i);
    const draftRadio = screen.getByLabelText(/draft/i);

    // Initially Active should be checked (from mock data)
    expect(activeRadio).toBeChecked();

    // Switch to Draft
    await user.click(draftRadio);
    expect(draftRadio).toBeChecked();
    expect(activeRadio).not.toBeChecked();

    // Switch back to Active
    await user.click(activeRadio);
    expect(activeRadio).toBeChecked();
    expect(draftRadio).not.toBeChecked();
  });

  test('successful form submission', async () => {
    const user = userEvent.setup();

    // Mock successful API response
    axios.put.mockResolvedValue({
      data: {
        id: 1,
        description: 'Updated workflow',
        params: 'Updated params',
        state: 'Draft',
      },
    });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const descriptionInput = screen.getByLabelText(/description/i);
    const paramsInput = screen.getByLabelText(/parameters/i);
    const draftRadio = screen.getByLabelText(/draft/i);
    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Modify form
    await user.clear(descriptionInput);
    await user.type(descriptionInput, 'Updated workflow');
    await user.clear(paramsInput);
    await user.type(paramsInput, 'Updated params');
    await user.click(draftRadio);

    // Submit form
    await user.click(submitButton);

    // Should show success message
    await waitFor(() => {
      expect(screen.getByText(/workflow item updated successfully/i)).toBeInTheDocument();
    });

    // Should call API with correct data
    expect(axios.put).toHaveBeenCalledWith(
      expect.stringContaining('/api/workflows/1'),
      {
        description: 'Updated workflow',
        params: 'Updated params',
        state: 'Draft',
      },
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer mock-token',
          'Content-Type': 'application/json',
        }),
      })
    );

    // Should navigate to list page after delay
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/workflow/list');
    }, { timeout: 3000 });
  });

  test('error message display on API validation error', async () => {
    const user = userEvent.setup();

    // Mock API validation error
    axios.put.mockRejectedValue({
      response: {
        status: 400,
        data: {
          message: 'Invalid workflow data',
        },
      },
    });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Submit form
    await user.click(submitButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/invalid workflow data/i)).toBeInTheDocument();
    });

    // Should not navigate
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('error message display on authentication error', async () => {
    const user = userEvent.setup();

    // Mock authentication error
    axios.put.mockRejectedValue({
      response: {
        status: 401,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Submit form
    await user.click(submitButton);

    // Should show authentication error
    await waitFor(() => {
      expect(screen.getByText(/authentication failed.*please log in again/i)).toBeInTheDocument();
    });
  });

  test('error message display on not found error', async () => {
    const user = userEvent.setup();

    // Mock not found error
    axios.put.mockRejectedValue({
      response: {
        status: 404,
        data: {},
      },
    });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Submit form
    await user.click(submitButton);

    // Should show not found error
    await waitFor(() => {
      expect(screen.getByText(/workflow item not found/i)).toBeInTheDocument();
    });
  });

  test('error message display on network error', async () => {
    const user = userEvent.setup();

    // Mock network error
    axios.put.mockRejectedValue({
      request: {},
    });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Submit form
    await user.click(submitButton);

    // Should show network error
    await waitFor(() => {
      expect(screen.getByText(/unable to connect to server/i)).toBeInTheDocument();
    });
  });

  test('submit button is disabled while submitting', async () => {
    const user = userEvent.setup();

    // Mock API with delay
    axios.put.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ data: {} }), 100)));

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Submit form
    await user.click(submitButton);

    // Button should be disabled and show "Updating..."
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent(/updating/i);

    // Wait for completion
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });

  test('character counter updates as user types', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const descriptionInput = screen.getByLabelText(/description/i);

    // Clear and type 10 characters
    await user.clear(descriptionInput);
    await user.type(descriptionInput, 'Test input');

    // Should show 70 characters remaining (80 - 10)
    expect(screen.getByText(/70 characters remaining/i)).toBeInTheDocument();
  });

  test('errors clear when user starts typing', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load and select a workflow
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Wait for form to be populated
    await waitFor(() => {
      expect(screen.getByLabelText(/description/i)).toHaveValue('Workflow 1');
    });

    const descriptionInput = screen.getByLabelText(/description/i);
    const submitButton = screen.getByRole('button', { name: /update workflow/i });

    // Clear description and try to submit
    await user.clear(descriptionInput);
    await user.click(submitButton);

    // Should show error
    await waitFor(() => {
      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    });

    // Start typing
    await user.type(descriptionInput, 'T');

    // Error should be cleared
    expect(screen.queryByText(/description is required/i)).not.toBeInTheDocument();
  });

  test('displays loading state while fetching workflow details', async () => {
    const user = userEvent.setup();

    // Mock API with delay for details fetch
    axios.get.mockImplementation((url) => {
      if (url.includes('/api/workflows/')) {
        return new Promise(resolve => setTimeout(() => resolve({ data: mockWorkflowDetails }), 100));
      }
      return Promise.resolve({ data: mockWorkflowsList });
    });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Should show loading message
    expect(screen.getByText(/loading workflow details/i)).toBeInTheDocument();

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText(/loading workflow details/i)).not.toBeInTheDocument();
    });
  });

  test('displays empty state when no workflows exist', async () => {
    // Mock empty workflows list
    axios.get.mockResolvedValue({ data: [] });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Should show empty state message
    await waitFor(() => {
      expect(screen.getByText(/no workflow items available/i)).toBeInTheDocument();
    });

    // Should show link to create workflow
    expect(screen.getByRole('link', { name: /create your first workflow/i })).toBeInTheDocument();
  });

  test('selector is disabled while loading details or submitting', async () => {
    const user = userEvent.setup();

    // Mock API with delay
    axios.get.mockImplementation((url) => {
      if (url.includes('/api/workflows/')) {
        return new Promise(resolve => setTimeout(() => resolve({ data: mockWorkflowDetails }), 100));
      }
      return Promise.resolve({ data: mockWorkflowsList });
    });

    render(
      <BrowserRouter>
        <UpdateWorkflow />
      </BrowserRouter>
    );

    // Wait for workflows list to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    const selector = screen.getByRole('combobox');
    await user.selectOptions(selector, '1');

    // Selector should be disabled while loading details
    expect(selector).toBeDisabled();

    // Wait for loading to complete
    await waitFor(() => {
      expect(selector).not.toBeDisabled();
    });
  });
});
