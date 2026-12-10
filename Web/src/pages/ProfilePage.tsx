import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import {
  UserRound,
  ArrowLeft,
  ArrowRight,
  MapPin,
  LockKeyhole,
  ShoppingBag,
  LogOut,
  Save,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { profileService } from "../services/profileService";

import "../styles/profile.css";

export default function ProfilePage() {
  const { token, user, logout } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    if (!token) {
      setLoading(false);
      return;
    }

    profileService
      .getProfile(token)
      .then((profile) => {
        if (!active) return;

        setFirstName(profile.clientes?.nombre ?? "");
        setLastName(profile.clientes?.apellido ?? "");
        setEmail(
          profile.clientes?.email ?? profile.usuario
        );
        setPhone(profile.clientes?.telefono ?? "");
      })
      .catch(() => {
        if (active) {
          setError("No se pudo cargar tu perfil.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!token || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await profileService.updateProfile(
        {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim(),
        },
        token
      );

      setSuccess(
        "Tus datos se actualizaron correctamente."
      );
    } catch {
      setError("No se pudieron actualizar tus datos.");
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

        <Link to="/" className="profile-back">
          <ArrowLeft size={18} />
          Volver a la tienda
        </Link>

      </header>

      <section className="profile-container">

        <div className="profile-heading">

          <span className="profile-eyebrow">
            TU ESPACIO PERSONAL
          </span>

          <h1>Mi cuenta</h1>

          <p>
            Administra tus datos personales,
            direcciones y seguridad.
          </p>

        </div>

        <div className="profile-welcome">

          <div className="profile-avatar">
            <UserRound size={42} />
          </div>

          <div>
            <h2>
              Hola, {firstName || user?.first_name || "Cliente"}
            </h2>

            <p>{email || user?.email}</p>
          </div>

        </div>

        <div className="profile-layout">

          <aside className="profile-sidebar">

            <Link
              to="/mi-cuenta"
              className="profile-nav active"
            >
              <UserRound size={20} />
              Datos personales
            </Link>

            <Link
              to="/mis-direcciones"
              className="profile-nav"
            >
              <MapPin size={20} />
              Mis direcciones
            </Link>

            <Link
              to="/cambiar-password"
              className="profile-nav"
            >
              <LockKeyhole size={20} />
              Seguridad
            </Link>

            <Link
              to="/mis-compras"
              className="profile-nav"
            >
              <ShoppingBag size={20} />
              Mis compras
            </Link>

            <button
              type="button"
              className="profile-nav profile-logout"
              onClick={logout}
            >
              <LogOut size={20} />
              Cerrar sesión
            </button>

          </aside>

          <section className="profile-card">

            <h2>Datos personales</h2>

            <p className="profile-description">
              Mantén actualizada tu información.
            </p>

            {loading && <p>Cargando perfil...</p>}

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

            {!loading && (

              <form
                className="profile-form"
                onSubmit={handleSubmit}
              >

                <div className="profile-form-grid">

                  <label>
                    Nombre

                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) =>
                        setFirstName(e.target.value)
                      }
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </label>

                  <label>
                    Apellido

                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) =>
                        setLastName(e.target.value)
                      }
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </label>

                  <label>
                    Correo electrónico

                    <input
                      type="email"
                      value={email}
                      readOnly
                    />
                  </label>

                  <label>
                    Teléfono

                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) =>
                        setPhone(e.target.value)
                      }
                      maxLength={20}
                      placeholder="9999-9999"
                    />
                  </label>

                </div>

                <button
                  type="submit"
                  className="profile-button"
                  disabled={saving}
                >
                  <Save size={18} />

                  {saving
                    ? "Guardando..."
                    : "Guardar cambios"}
                </button>

              </form>

            )}

          </section>

        </div>

        <div className="profile-shortcuts">

          <Link to="/mis-direcciones">
            <MapPin size={28} />
            <h3>Mis direcciones</h3>
            <p>Administra tus direcciones guardadas.</p>
            <ArrowRight size={18} />
          </Link>

          <Link to="/cambiar-password">
            <LockKeyhole size={28} />
            <h3>Seguridad</h3>
            <p>Protege tu cuenta y contraseña.</p>
            <ArrowRight size={18} />
          </Link>

          <Link to="/mis-compras">
            <ShoppingBag size={28} />
            <h3>Mis compras</h3>
            <p>Consulta tu historial de pedidos.</p>
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

    </main>
  );
}