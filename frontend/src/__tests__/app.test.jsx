import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { RoleRoute } from '@/routes/RoleRoute';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import CreateRequest from '@/pages/user/CreateRequest';
import UserDashboard from '@/pages/user/UserDashboard';
import ManageRequests from '@/pages/admin/ManageRequests';
import Unauthorized from '@/pages/Unauthorized';
import { authService } from '@/services/authService';
import { requestService } from '@/services/requestService';

vi.mock('@/services/authService', () => ({
  authService: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('@/services/requestService', () => ({
  requestService: {
    createRequest: vi.fn(),
    getMyRequests: vi.fn(),
    getRequestById: vi.fn(),
    getAdminRequests: vi.fn(),
    getAdminRequestById: vi.fn(),
    updateStatus: vi.fn(),
    updateVisibility: vi.fn(),
    updateRemarks: vi.fn(),
    getAdminStats: vi.fn(),
  },
}));

function renderWithProviders(ui, { initialEntries = ['/'] } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={initialEntries}>
          <AuthProvider>{ui}</AuthProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

describe('FeatureFlow Frontend Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates login form inputs', async () => {
    authService.getMe.mockRejectedValue(new Error('Unauthenticated'));
    const user = userEvent.setup();

    renderWithProviders(<Login />);

    const submitBtn = await screen.findByRole('button', { name: /sign in/i });
    await user.click(submitBtn);

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });

  it('validates registration form password rules', async () => {
    authService.getMe.mockRejectedValue(new Error('Unauthenticated'));
    const user = userEvent.setup();

    renderWithProviders(<Register />);

    await user.type(await screen.findByLabelText(/full name/i), 'Alice');
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'weak');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText(/password must be at least 8 characters/i)
    ).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected routes to login', async () => {
    authService.getMe.mockRejectedValue(new Error('Unauthenticated'));

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>User Dashboard</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/dashboard'] }
    );

    expect(await screen.findByText('Login Page')).toBeInTheDocument();
  });

  it('enforces role-based access control on admin routes', async () => {
    authService.getMe.mockResolvedValue({
      _id: 'u1',
      name: 'Regular User',
      email: 'user@example.com',
      role: 'USER',
    });

    renderWithProviders(
      <Routes>
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<div>Admin Panel</div>} />
          </Route>
        </Route>
      </Routes>,
      { initialEntries: ['/admin'] }
    );

    expect(await screen.findByText(/access denied/i)).toBeInTheDocument();
  });

  it('retains form data and displays duplicate title error on 409 conflict', async () => {
    authService.getMe.mockResolvedValue({
      _id: 'u1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'USER',
    });
    requestService.createRequest.mockRejectedValue({
      status: 409,
      code: 'DUPLICATE_TITLE',
      message: 'A feature request with this title already exists.',
    });

    const user = userEvent.setup();
    renderWithProviders(<CreateRequest />);

    const titleInput = await screen.findByLabelText(/feature title/i);
    const descInput = screen.getByLabelText(/^description$/i);

    await user.type(titleInput, 'Dark Mode');
    await user.type(descInput, 'Support a full dark mode across all dashboard views.');
    await user.click(screen.getByRole('button', { name: /submit request/i }));

    expect(
      await screen.findByText(/a feature request with this title already exists/i)
    ).toBeInTheDocument();
    expect(titleInput).toHaveValue('Dark Mode');
  });

  it('renders empty state on UserDashboard when user has no requests', async () => {
    authService.getMe.mockResolvedValue({
      _id: 'u1',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'USER',
    });
    requestService.getMyRequests.mockResolvedValue({
      requests: [],
      pagination: { page: 1, totalPages: 1, total: 0 },
      summary: { total: 0, PENDING: 0, APPROVED: 0, REJECTED: 0, COMPLETED: 0 },
    });

    renderWithProviders(<UserDashboard />);

    expect(await screen.findByText(/no feature requests yet/i)).toBeInTheDocument();
  });

  it('allows administrator to trigger status update confirmation', async () => {
    authService.getMe.mockResolvedValue({
      _id: 'a1',
      name: 'Admin',
      email: 'admin@featureflow.io',
      role: 'ADMIN',
    });
    requestService.getAdminRequests.mockResolvedValue({
      requests: [
        {
          _id: 'req1',
          title: 'SSO Support',
          category: 'SECURITY',
          priority: 'HIGH',
          status: 'PENDING',
          visibility: 'VISIBLE',
          createdAt: new Date().toISOString(),
          createdBy: { name: 'Alice', email: 'alice@example.com' },
        },
      ],
      pagination: { page: 1, totalPages: 1, total: 1 },
    });
    requestService.updateStatus.mockResolvedValue({});

    const user = userEvent.setup();
    renderWithProviders(<ManageRequests />);

    const items = await screen.findAllByText('SSO Support');
    expect(items.length).toBeGreaterThan(0);

    const select = screen.getAllByLabelText(/change status for sso support/i)[0];
    await user.selectOptions(select, 'UNDER_REVIEW');

    expect(
      await screen.findByText(/confirm status transition/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm update/i }));

    await waitFor(() => {
      expect(requestService.updateStatus).toHaveBeenCalledWith('req1', {
        status: 'UNDER_REVIEW',
        remarks: undefined,
      });
    });
  });
});
