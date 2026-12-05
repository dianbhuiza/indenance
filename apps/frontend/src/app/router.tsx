import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthLayout } from '@/layouts/auth-layout';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { RequireAccounts } from '@/components/require-accounts';
import { LoginPage } from '@/routes/auth/login';
import { RegisterPage } from '@/routes/auth/register';
import { VerifyEmailPage } from '@/routes/auth/verify';
import { ForgotPasswordPage } from '@/routes/auth/forgot-password';
import { ResetPasswordPage } from '@/routes/auth/reset-password';
import { DashboardPage } from '@/routes/dashboard';
import { CreditsPage } from '@/routes/credits';
import { HomePage } from '@/routes';
import { RootError } from '@/routes/error';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
    errorElement: <RootError />,
  },
  {
    path: '/login',
    element: <AuthLayout />,
    children: [
      { index: true, element: <LoginPage /> },
    ],
  },
  {
    path: '/register',
    element: <AuthLayout />,
    children: [
      { index: true, element: <RegisterPage /> },
    ],
  },
  {
    path: '/auth/verify',
    element: <AuthLayout />,
    children: [
      { index: true, element: <VerifyEmailPage /> },
    ],
  },
  {
    path: '/auth/forgot-password',
    element: <AuthLayout />,
    children: [
      { index: true, element: <ForgotPasswordPage /> },
    ],
  },
  {
    path: '/auth/reset-password',
    element: <AuthLayout />,
    children: [
      { index: true, element: <ResetPasswordPage /> },
    ],
  },
  {
    path: '/dashboard',
    element: (
      <RequireAccounts>
        <DashboardLayout />
      </RequireAccounts>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'credits', element: <CreditsPage /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
