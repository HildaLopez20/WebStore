import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { heroImage } from "../config/productImages";

import "../styles/auth.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (user.roles.includes("administrador")) {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch {
      setError(
        "No se pudo iniciar sesión. Verifica tus credenciales e inténtalo nuevamente."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-layout">

        <div className="auth-visual">

          <img
            src={heroImage}
            alt="Colección tecnológica WebStore"
            className="auth-image"
          />

          <div className="auth-overlay" />

          <div className="auth-visual-content">
            <ShoppingBag size={35} />

            <h2>WebStore.</h2>

            <h3>
              Tecnología que complementa tu estilo.
            </h3>

            <p>
              Descubre una nueva experiencia de compra.
            </p>
          </div>

        </div>

        <div className="auth-form-panel">

          <Link to="/" className="auth-back">
            <ArrowLeft size={18} />
            Volver a la tienda
          </Link>

          <span className="auth-eyebrow">
            BIENVENIDO A WEBSTORE
          </span>

          <h1>Iniciar sesión</h1>

          <p className="auth-description">
            Ingresa tus datos para acceder a tu cuenta.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >

            <div className="auth-field">

              <label htmlFor="email">
                Correo electrónico
              </label>

              <div className="auth-input">
                <Mail size={19} />

                <input
                  id="email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
                  required
                />
              </div>

            </div>

            <div className="auth-field">

              <label htmlFor="password">
                Contraseña
              </label>

              <div className="auth-input">

                <LockKeyhole size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Ingresa tu contraseña"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Iniciando sesión..."
                : "Iniciar sesión"}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <p className="auth-footer-text">
            ¿No tienes una cuenta?{" "}
            <Link to="/register">
              Regístrate aquí
            </Link>
          </p>

        </div>

      </section>
    </main>
  );
}