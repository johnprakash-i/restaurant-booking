import { lazy, Suspense } from "react";
import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { PageLoader } from "../components/PageLoader";
import { useAuth } from "../hooks/useAuth";
import { UserRole } from "../types";

const HomePage = lazy(() => import("../pages/HomePage"));
const RestaurantListingPage = lazy(() => import("../pages/RestaurantListingPage"));
const RestaurantDetailPage = lazy(() => import("../pages/RestaurantDetailPage"));
const BookingPage = lazy(() => import("../pages/BookingPage"));
const UserDashboardPage = lazy(() => import("../pages/UserDashboardPage"));
const AdminDashboardPage = lazy(() => import("../pages/AdminDashboardPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

const ProtectedRoute = ({ roles, children }: { roles?: UserRole[]; children: JSX.Element }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles?.length && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const withSuspense = (element: JSX.Element) => <Suspense fallback={<PageLoader />}>{element}</Suspense>;

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      { path: "restaurants", element: withSuspense(<RestaurantListingPage />) },
      { path: "restaurants/:id", element: withSuspense(<RestaurantDetailPage />) },
      {
        path: "booking/:restaurantId",
        element: withSuspense(
          <ProtectedRoute roles={["user", "admin"]}>
            <BookingPage />
          </ProtectedRoute>
        )
      },
      {
        path: "dashboard",
        element: withSuspense(
          <ProtectedRoute>
            <UserDashboardPage />
          </ProtectedRoute>
        )
      },
      {
        path: "admin",
        element: withSuspense(
          <ProtectedRoute roles={["admin"]}>
            <AdminDashboardPage />
          </ProtectedRoute>
        )
      },
      { path: "login", element: withSuspense(<LoginPage />) },
      { path: "register", element: withSuspense(<RegisterPage />) },
      { path: "*", element: withSuspense(<NotFoundPage />) }
    ]
  }
]);

export const AppRouter = () => <RouterProvider router={router} />;

