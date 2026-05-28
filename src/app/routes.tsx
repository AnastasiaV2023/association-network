import { createBrowserRouter, Navigate } from 'react-router';
import { RootLayout } from './pages';
import {
  FeedPage,
  DirectoryPage,
  EventsPage,
  MessagesPage,
  JobsPage,
  MentorshipPage,
  ProfilePage,
  LoginPage,
  NotFoundPage,
  AdminPage,
  NotificationsPage,
  PasswordResetPage
} from '.';
import { ProtectedRoute } from './profile/ProtectedRoute';
import { AdminRoute } from '././admin/AdminRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/feed" replace />,
      },
      {
        path: 'feed',
        element: <FeedPage />,
      },
      {
        path: 'directory',
        element: <DirectoryPage />,
      },
      {
        path: 'events',
        element: <EventsPage />,
      },
      {
        path: 'messages',
        element: (
          <ProtectedRoute>
            <MessagesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'jobs',
        element: <JobsPage />,
      },
      {
        path: 'mentorship',
        element: <MentorshipPage />,
      },
      {
        path: 'become-mentor',
        element: <Navigate to="/mentorship?tab=become-mentor" replace />,
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'notifications',
        element: <NotificationsPage />,
      },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        ),
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'reset-password',
        element: <PasswordResetPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);