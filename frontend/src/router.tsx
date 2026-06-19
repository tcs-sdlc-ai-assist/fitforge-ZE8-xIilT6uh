import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const ExerciseLibrary = lazy(() => import('@/pages/ExerciseLibrary'));
const PlanBuilder = lazy(() => import('@/pages/PlanBuilder'));
const WorkoutLogger = lazy(() => import('@/pages/WorkoutLogger'));
const NutritionLogger = lazy(() => import('@/pages/NutritionLogger'));
const BodyMetrics = lazy(() => import('@/pages/BodyMetrics'));
const Goals = lazy(() => import('@/pages/Goals'));
const CoachDashboard = lazy(() => import('@/pages/CoachDashboard'));
const Settings = lazy(() => import('@/pages/Settings'));
const DataExport = lazy(() => import('@/pages/DataExport'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));

const SuspenseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense
    fallback={
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    }
  >
    {children}
  </Suspense>
);

const RootLayout: React.FC = () => (
  <AuthProvider>
    <ToastProvider>
      <SuspenseWrapper>
        <Outlet />
      </SuspenseWrapper>
    </ToastProvider>
  </AuthProvider>
);

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: (
              <Layout>
                <Outlet />
              </Layout>
            ),
            children: [
              { index: true, element: <Dashboard /> },
              { path: 'exercises', element: <ExerciseLibrary /> },
              { path: 'plans', element: <PlanBuilder /> },
              { path: 'workout', element: <WorkoutLogger /> },
              { path: 'nutrition', element: <NutritionLogger /> },
              { path: 'body-metrics', element: <BodyMetrics /> },
              { path: 'goals', element: <Goals /> },
              { path: 'coach', element: <CoachDashboard /> },
              { path: 'settings', element: <Settings /> },
              { path: 'data-export', element: <DataExport /> },
            ],
          },
        ],
      },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
    ],
  },
]);
