import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  Save,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { profileService } from "../services/profileService";

import "../styles/profile.css";

export default function ChangePasswordPage() {
  const { token } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!token || saving) return;

    setError("");
    setSuccess("");

    if (newPassword.length < 12) {
      setError(
        "La contraseña debe tener al menos 12 caracteres."
      );
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setError("La contraseña supera la longitud permitida.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        "La nueva contraseña debe ser diferente de la actual."
      );
      return;
    }

    setSaving(true);

    try {
      await profileService.changePassword(
        {
          current_password: currentPassword,
          new_password: newPassword,
        },
        token
      );

      setSuccess("Contraseña actualizada correctamente.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswords(false);

    } catch {
      setError(
        "No se pudo cambiar la contraseña. Verifica tus datos."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="profile-page">

      <header className="profile-header">

        <Link to="/" className="profile-brand">
          WebStore<span>.</span>
        </Link>

        <Link to="/mi-cuenta" className="profile-back">
          <ArrowLeft size={18} />
          Volver a mi cuenta
        </Link>

      </header>

      <section className="profile-container">

        <div className="profile-heading">

          <span className="profile-eyebrow">
            PROTECCIÓN DE TU CUENTA
          </span>

          <h1>Seguridad</h1>

          <p>
            Mantén tu cuenta protegida actualizando
            tu contraseña.
          </p>

        </div>

        <div className="password-layout">

          <section className="profile-card">

            <div className="profile-security-icon">
              <LockKeyhole size={32} />
            </div>

            <h2>Cambiar contraseña</h2>

            <p className="profile-description">
              Ingresa tu contraseña actual y una nueva.
            </p>

            {error && (
              <div className="profile-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="profile-success" role="status">
                {success}
              </div>
            )}

            <form
              className="profile-form"
              onSubmit={handleSubmit}
            >

              <label>
                Contraseña actual

                <input
                  type={showPasswords ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) =>
                    setCurrentPassword(e.target.value)
                  }
                  autoComplete="current-password"
                  required
                />
              </label>

              <label>
                Nueva contraseña

                <input
                  type={showPasswords ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) =>
                    setNewPassword(e.target.value)
                  }
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  required
                />
              </label>

              <label>
                Confirmar nueva contraseña

                <input
                  type={showPasswords ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  required
                />
              </label>

              <button
                type="button"
                className="profile-show-password"
                onClick={() =>
                  setShowPasswords((previous) => !previous)
                }
              >
                {showPasswords
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}

                {showPasswords
                  ? "Ocultar contraseñas"
                  : "Mostrar contraseñas"}
              </button>

              <button
                type="submit"
                className="profile-button"
                disabled={saving}
              >
                <Save size={18} />

                {saving
                  ? "Actualizando..."
                  : "Actualizar contraseña"}
              </button>

            </form>

          </section>

          <aside className="profile-card security-tips">

            <ShieldCheck size={38} />

            <h2>Consejos de seguridad</h2>

            <p>
              Utiliza una contraseña segura para proteger
              tu información personal.
            </p>

            <ul>
              <li>Utiliza al menos 12 caracteres.</li>
              <li>Combina letras, números y símbolos.</li>
              <li>No compartas tu contraseña.</li>
              <li>Evita utilizar información personal.</li>
              <li>No reutilices contraseñas de otras cuentas.</li>
            </ul>

          </aside>

        </div>

      </section>

    </main>
  );
}