import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import App from "../App";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";

import CartPage from "../pages/CartPage";
import CheckoutPage from "../pages/CheckoutPage";
import OrderSuccessPage from "../pages/OrderSuccessPage";

import OrdersPage from "../pages/OrdersPage";
import OrderDetailPage from "../pages/OrderDetailPage";

import ProfilePage from "../pages/ProfilePage";
import AddressesPage from "../pages/AddressesPage";
import ChangePasswordPage from "../pages/ChangePasswordPage";

import ProductDetailPage from "../pages/ProductDetailPage";
import AdminPage from "../pages/AdminPage";

import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../hooks/useAuth";

export default function AppRoutes() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>

      {/* RUTAS PÚBLICAS */}

      <Route
        path="/"
        element={<App />}
      />

      <Route
        path="/productos/:id"
        element={<ProductDetailPage />}
      />

      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate
              to={isAdmin ? "/admin" : "/"}
              replace
            />
          ) : (
            <LoginPage />
          )
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <RegisterPage />
          )
        }
      />

      {/* RUTAS PROTEGIDAS DEL CLIENTE */}

      <Route element={<ProtectedRoute />}>

        <Route
          path="/carrito"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <CartPage />
          }
        />

        <Route
          path="/checkout"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <CheckoutPage />
          }
        />

        <Route
          path="/compra-exitosa"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <OrderSuccessPage />
          }
        />

        <Route
          path="/mis-compras"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <OrdersPage />
          }
        />

        <Route
          path="/mis-compras/:id"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <OrderDetailPage />
          }
        />

        <Route
          path="/mi-cuenta"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <ProfilePage />
          }
        />

        <Route
          path="/mis-direcciones"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <AddressesPage />
          }
        />

        <Route
          path="/cambiar-password"
          element={
            isAdmin
              ? <Navigate to="/admin" replace />
              : <ChangePasswordPage />
          }
        />

      </Route>

      {/* RUTAS DEL ADMINISTRADOR */}

      <Route
        element={<ProtectedRoute adminOnly />}
      >

        <Route
          path="/admin"
          element={<AdminPage />}
        />

      </Route>

      {/* RUTA NO ENCONTRADA */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}