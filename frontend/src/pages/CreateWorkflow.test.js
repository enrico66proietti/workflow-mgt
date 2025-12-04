import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import CreateWorkflow from './CreateWorkflow';

// Mock Auth0
jest.mock('@auth0/auth0-react');

// Mock the API service
jest.mock('../services', () => ({
  workflowService: {
    create: jest.fn(),
  },
  setAuthToken: jest.fn(),
}));

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock getAccessToken utility
jest.mock('../utils/auth');

describe('CreateWorkflow', () => {
  const mockGetAccessTokenSilently = jest.fn();
  let workflowService;
  let setAuthToken;
  let getAccessToken;

  beforeEach(() => {
    // Import services and auth after mocking
    const services = require('../services');
    workflowService = services.workflowService;
    setAuthToken = services.setAuthToken;
    
    const auth = require('../utils/auth');
    getAccessToken = auth.getAccessToken;
    
    jest.clearAllMocks();
    
    // Mock getAccessToken to return a token
    getAccessToken.mockResolvedValue('mock-token');
    
    useAuth0.mockReturnValue({
      getAccessTokenSilently: mockGetAccessTokenSilently,
    });
  });

  test('form renders with all required fields', () => {
    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    // Check for heading
    expect(screen.getByRole('heading', { name: /create workflow item/i })).toBeInTheDocument();

    // Check for description field
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByText(/characters remaining/i)).toBeInTheDocument();

    // Check for params field
    expect(screen.getByLabelText(/parameters/i)).toBeInTheDocument();

    // Check for state radio buttons
    expect(screen.getByLabelText(/active/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/draft/i)).toBeInTheDocument();

    // Check for submit button
    expect(screen.getByRole('button', { name: /create workflow/i })).toBeInTheDocument();

    // Check for cancel link
    expect(screen.getByRole('link', { name: /cancel/i })).toBeInTheDocument();
  });

  test('description character limit validation', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);

    // Type exactly 80 characters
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
        <CreateWorkflow />
      </BrowserRouter>
    );

    const submitButton = screen.getByRole('button', { name: /create workflow/i });
    const paramsInput = screen.getByLabelText(/parameters/i);

    // Fill only params field
    await user.type(paramsInput, 'Some parameters');

    // Try to submit
    await user.click(submitButton);

    // Should show error for description
    await waitFor(() => {
      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    });

    // Should not call API
    expect(workflowService.create).not.toHaveBeenCalled();
  });

  test('required field validation for params', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const submitButton = screen.getByRole('button', { name: /create workflow/i });
    const descriptionInput = screen.getByLabelText(/description/i);

    // Fill only description field
    await user.type(descriptionInput, 'Test description');

    // Try to submit
    await user.click(submitButton);

    // Should show error for params
    await waitFor(() => {
      expect(screen.getByText(/params is required/i)).toBeInTheDocument();
    });

    // Should not call API
    expect(workflowService.create).not.toHaveBeenCalled();
  });

  test('state validation with Active selected by default', () => {
    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const activeRadio = screen.getByLabelText(/active/i);
    const draftRadio = screen.getByLabelText(/draft/i);

    // Active should be checked by default
    expect(activeRadio).toBeChecked();
    expect(draftRadio).not.toBeChecked();
  });

  test('state validation allows switching between Active and Draft', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const activeRadio = screen.getByLabelText(/active/i);
    const draftRadio = screen.getByLabelText(/draft/i);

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
    workflowService.create.mockResolvedValue({
      id: 1,
      description: 'Test workflow',
      params: 'Test params',
      state: 'Active',
    });

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);
    const paramsInput = screen.getByLabelText(/parameters/i);
    const submitButton = screen.getByRole('button', { name: /create workflow/i });

    // Fill form
    await user.type(descriptionInput, 'Test workflow');
    await user.type(paramsInput, 'Test params');

    // Submit form
    await user.click(submitButton);

    // Should show success message
    await waitFor(() => {
      expect(screen.getByText(/workflow item created successfully/i)).toBeInTheDocument();
    });

    // Should set auth token
    expect(setAuthToken).toHaveBeenCalledWith('mock-token');

    // Should call API with correct data
    expect(workflowService.create).toHaveBeenCalledWith({
      description: 'Test workflow',
      params: 'Test params',
      state: 'Active',
    });

    // Should navigate to list page after delay
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/workflow/list');
    }, { timeout: 3000 });
  });

  test('error message display on API validation error', async () => {
    const user = userEvent.setup();

    // Mock API validation error
    workflowService.create.mockRejectedValue({
      message: 'Invalid request data',
      status: 400,
    });

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);
    const paramsInput = screen.getByLabelText(/parameters/i);
    const submitButton = screen.getByRole('button', { name: /create workflow/i });

    // Fill form
    await user.type(descriptionInput, 'Test workflow');
    await user.type(paramsInput, 'Test params');

    // Submit form
    await user.click(submitButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/invalid request data/i)).toBeInTheDocument();
    });

    // Should not navigate
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('error message display on authentication error', async () => {
    const user = userEvent.setup();

    // Mock authentication error
    workflowService.create.mockRejectedValue({
      message: 'Authentication failed. Please log in again.',
      status: 401,
    });

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);
    const paramsInput = screen.getByLabelText(/parameters/i);
    const submitButton = screen.getByRole('button', { name: /create workflow/i });

    // Fill form
    await user.type(descriptionInput, 'Test workflow');
    await user.type(paramsInput, 'Test params');

    // Submit form
    await user.click(submitButton);

    // Should show authentication error
    await waitFor(() => {
      expect(screen.getByText(/authentication failed.*please log in again/i)).toBeInTheDocument();
    });
  });

  test('error message display on network error', async () => {
    const user = userEvent.setup();

    // Mock network error
    workflowService.create.mockRejectedValue({
      message: 'Unable to connect to server. Please check your connection.',
      status: null,
    });

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);
    const paramsInput = screen.getByLabelText(/parameters/i);
    const submitButton = screen.getByRole('button', { name: /create workflow/i });

    // Fill form
    await user.type(descriptionInput, 'Test workflow');
    await user.type(paramsInput, 'Test params');

    // Submit form
    await user.click(submitButton);

    // Should show network error
    await waitFor(() => {
      expect(screen.getByText(/unable to connect to server/i)).toBeInTheDocument();
    });
  });

  test('form resets after successful submission', async () => {
    const user = userEvent.setup();

    // Mock successful API response
    workflowService.create.mockResolvedValue({
      id: 1,
      description: 'Test workflow',
      params: 'Test params',
      state: 'Active',
    });

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);
    const paramsInput = screen.getByLabelText(/parameters/i);
    const submitButton = screen.getByRole('button', { name: /create workflow/i });

    // Fill form
    await user.type(descriptionInput, 'Test workflow');
    await user.type(paramsInput, 'Test params');

    // Submit form
    await user.click(submitButton);

    // Wait for success message
    await waitFor(() => {
      expect(screen.getByText(/workflow item created successfully/i)).toBeInTheDocument();
    });

    // Form should be reset
    expect(descriptionInput).toHaveValue('');
    expect(paramsInput).toHaveValue('');
    expect(screen.getByLabelText(/active/i)).toBeChecked();
  });

  test('submit button is disabled while submitting', async () => {
    const user = userEvent.setup();

    // Mock API with delay
    workflowService.create.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({}), 100)));

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);
    const paramsInput = screen.getByLabelText(/parameters/i);
    const submitButton = screen.getByRole('button', { name: /create workflow/i });

    // Fill form
    await user.type(descriptionInput, 'Test workflow');
    await user.type(paramsInput, 'Test params');

    // Submit form
    await user.click(submitButton);

    // Button should be disabled and show "Creating..."
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent(/creating/i);

    // Wait for completion
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });

  test('character counter updates as user types', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);

    // Initially should show 80 characters remaining
    expect(screen.getByText(/80 characters remaining/i)).toBeInTheDocument();

    // Type 10 characters
    await user.type(descriptionInput, 'Test input');

    // Should show 70 characters remaining (80 - 10)
    expect(screen.getByText(/70 characters remaining/i)).toBeInTheDocument();
  });

  test('errors clear when user starts typing', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <CreateWorkflow />
      </BrowserRouter>
    );

    const descriptionInput = screen.getByLabelText(/description/i);
    const submitButton = screen.getByRole('button', { name: /create workflow/i });

    // Try to submit empty form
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
});
