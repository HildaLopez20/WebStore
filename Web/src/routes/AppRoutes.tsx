import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import App from "../App";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import CartPage from "../pages/CartPage";
import ProductDetailPage from "../pages/ProductDetailPage";

import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../hooks/useAuth";

export default function AppRoutes() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>

      <Route path="/" element={<App />} />

      <Route
        path="/productos/:id"
        element={<ProductDetailPage />}
      />

      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <LoginPage />
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <RegisterPage />
        }
      />

      <Route element={<ProtectedRoute />}>

        <Route
          path="/carrito"
          element={
            isAdmin
              ? <Navigate to="/" replace />
              : <CartPage />
          }
        />

      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}