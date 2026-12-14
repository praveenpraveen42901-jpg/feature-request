import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { Skeleton } from '@/components/ui/skeleton';

const Landing = lazy(() => import('@/pages/Landing'));
const Login = lazy(() => import('@/pages/auth/Login'));
const Register = lazy(() => import('@/pages/auth/Register'));
const UserDashboard = lazy(() => import('@/pages/user/UserDashboard'));
const CreateRequest = lazy(() => import('@/pages/user/CreateRequest'));
const MyRequests = lazy(() => import('@/pages/user/MyRequests'));
const RequestDetails = lazy(() => import('@/pages/RequestDetails'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const ManageRequests = lazy(() => import('@/pages/admin/ManageRequests'));
const Profile = lazy(() => import('@/pages/Profile'));
const Unauthorized = lazy(() => import('@/pages/Unauthorized'));
const NotFound = lazy(() => import('@/pages/NotFound'));

function PageFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-8">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Authenticated Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/profile" element={<Profile />} />

            {/* USER Routes */}
            <Route element={<RoleRoute allowedRoles={['USER']} />}>
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/requests/new" element={<CreateRequest />} />
              <Route path="/requests" element={<MyRequests />} />
              <Route path="/requests/:id" element={<RequestDetails />} />
            </Route>

            {/* ADMIN Routes */}
            <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/requests" element={<ManageRequests />} />
              <Route path="/admin/requests/:id" element={<RequestDetails />} />
            </Route>
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
