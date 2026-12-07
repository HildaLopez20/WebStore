import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

import { authService } from "../services/authService";
import { heroImage } from "../config/productImages";

import "../styles/auth.css";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (password.length < 12) {
      setError(
        "La contraseña debe tener al menos 12 caracteres."
      );
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("La contraseña es demasiado larga.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      await authService.register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      });

      navigate("/login", { replace: true });

    } catch {
      setError(
        "No se pudo crear la cuenta. Verifica tus datos o si el correo ya está registrado."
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
              Forma parte de nuestra comunidad.
            </h3>

            <p>
              Encuentra tecnología y accesorios
              que complementan tu estilo.
            </p>

          </div>

        </div>

        <div className="auth-form-panel">

          <Link to="/" className="auth-back">
            <ArrowLeft size={18} />
            Volver a la tienda
          </Link>

          <span className="auth-eyebrow">
            ÚNETE A WEBSTORE
          </span>

          <h1>Crear cuenta</h1>

          <p className="auth-description">
            Completa tus datos para comenzar.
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

            <div className="auth-form-row">

              <div className="auth-field">

                <label htmlFor="firstName">
                  Nombre
                </label>

                <div className="auth-input">
                  <UserRound size={18} />

                  <input
                    id="firstName"
                    type="text"
                    placeholder="Nombre"
                    value={firstName}
                    onChange={(event) =>
                      setFirstName(event.target.value)
                    }
                    autoComplete="given-name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

              </div>

              <div className="auth-field">

                <label htmlFor="lastName">
                  Apellido
                </label>

                <div className="auth-input">
                  <UserRound size={18} />

                  <input
                    id="lastName"
                    type="text"
                    placeholder="Apellido"
                    value={lastName}
                    onChange={(event) =>
                      setLastName(event.target.value)
                    }
                    autoComplete="family-name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

              </div>

            </div>

            <div className="auth-field">

              <label htmlFor="registerEmail">
                Correo electrónico
              </label>

              <div className="auth-input">

                <Mail size={19} />

                <input
                  id="registerEmail"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
                  maxLength={100}
                  required
                />

              </div>

            </div>

            <div className="auth-field">

              <label htmlFor="phone">
                Teléfono (opcional)
              </label>

              <div className="auth-input">

                <Phone size={19} />

                <input
                  id="phone"
                  type="tel"
                  placeholder="Número de teléfono"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  autoComplete="tel"
                  maxLength={20}
                />

              </div>

            </div>

            <div className="auth-field">

              <label htmlFor="registerPassword">
                Contraseña
              </label>

              <div className="auth-input">

                <LockKeyhole size={19} />

                <input
                  id="registerPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 12 caracteres"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "Ocultar contraseñas"
                      : "Mostrar contraseñas"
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

            <div className="auth-field">

              <label htmlFor="confirmPassword">
                Confirmar contraseña
              </label>

              <div className="auth-input">

                <LockKeyhole size={19} />

                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Repite tu contraseña"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  required
                />

              </div>

            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Creando cuenta..."
                : "Crear cuenta"}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <p className="auth-footer-text">
            ¿Ya tienes una cuenta?{" "}
            <Link to="/login">
              Inicia sesión
            </Link>
          </p>

        </div>

      </section>
    </main>
  );
}