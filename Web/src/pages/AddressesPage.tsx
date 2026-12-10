import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Save,
  X,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { addressService } from "../services/addressService";

import type {
  Address,
  AddressInput,
  AddressType,
} from "../types/address";

import "../styles/profile.css";

const emptyAddress: AddressInput = {
  tipo: "envío",
  nombre_destinatario: "",
  telefono: "",
  pais: "Honduras",
  estado: "",
  ciudad: "",
  linea_direccion1: "",
  linea_direccion2: "",
  codigo_postal: "",
  is_default: false,
};

export default function AddressesPage() {
  const { token } = useAuth();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<AddressInput>({
    ...emptyAddress,
  });

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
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

    addressService
      .getAddresses(token)
      .then((data) => {
        if (active) setAddresses(data);
      })
      .catch(() => {
        if (active) {
          setError("No se pudieron cargar las direcciones.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function loadAddresses() {
    if (!token) return;

    const data = await addressService.getAddresses(token);
    setAddresses(data);
  }

  function updateField<K extends keyof AddressInput>(
    field: K,
    value: AddressInput[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openNewAddress() {
    setForm({ ...emptyAddress });
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function editAddress(address: Address) {
    setEditingId(address.id);

    setForm({
      tipo: address.tipo,
      nombre_destinatario: address.nombre_destinatario,
      telefono: address.telefono ?? "",
      pais: address.pais,
      estado: address.estado ?? "",
      ciudad: address.ciudad,
      linea_direccion1: address.linea_direccion1,
      linea_direccion2: address.linea_direccion2 ?? "",
      codigo_postal: address.codigo_postal ?? "",
      is_default: address.is_default,
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyAddress });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!token || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId !== null) {
        await addressService.updateAddress(
          editingId,
          form,
          token
        );
      } else {
        await addressService.createAddress(form, token);
      }

      closeForm();

      await loadAddresses();

      setSuccess("Dirección guardada correctamente.");
    } catch {
      setError(
        "No se pudo guardar o actualizar la lista de direcciones."
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeAddress(id: number) {
    if (!token || saving) return;

    const confirmed = window.confirm(
      "¿Deseas eliminar esta dirección?"
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await addressService.deleteAddress(id, token);
      await loadAddresses();

      if (editingId === id) closeForm();

      setSuccess("Dirección eliminada correctamente.");
    } catch {
      setError("No se pudo eliminar o actualizar la dirección.");
    } finally {
      setSaving(false);
    }
  }

  async function setDefaultAddress(id: number) {
    if (!token || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await addressService.updateAddress(
        id,
        { is_default: true },
        token
      );

      await loadAddresses();

      setSuccess("Dirección principal actualizada.");
    } catch {
      setError("No se pudo actualizar la dirección principal.");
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
            INFORMACIÓN DE ENVÍO
          </span>

          <h1>Mis direcciones</h1>

          <p>
            Guarda y administra tus direcciones personales.
          </p>

        </div>

        <div className="address-toolbar">

          <h2>Direcciones guardadas</h2>

          <button
            type="button"
            className="profile-button"
            onClick={openNewAddress}
            disabled={saving}
          >
            <Plus size={19} />
            Nueva dirección
          </button>

        </div>

        {loading && <p>Cargando direcciones...</p>}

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

        {!loading && addresses.length === 0 && !error && (

          <div className="profile-empty">

            <MapPin size={45} />

            <h2>No tienes direcciones guardadas</h2>

            <p>Agrega tu primera dirección.</p>

            <button
              type="button"
              className="profile-button"
              onClick={openNewAddress}
            >
              <Plus size={18} />
              Agregar dirección
            </button>

          </div>

        )}

        <div className="address-grid">

          {addresses.map((address) => (

            <article
              className="address-card"
              key={address.id}
            >

              <div className="address-card-header">

                <MapPin size={25} />

                {address.is_default && (
                  <span className="address-default">
                    <CheckCircle2 size={15} />
                    Principal
                  </span>
                )}

              </div>

              <span className="profile-eyebrow">
                {address.tipo.toUpperCase()}
              </span>

              <h3>{address.nombre_destinatario}</h3>

              <p>{address.linea_direccion1}</p>

              {address.linea_direccion2 && (
                <p>{address.linea_direccion2}</p>
              )}

              <p>
                {address.ciudad}
                {address.estado ? `, ${address.estado}` : ""}
              </p>

              <p>{address.pais}</p>

              {address.codigo_postal && (
                <p>Código postal: {address.codigo_postal}</p>
              )}

              {address.telefono && (
                <p>Teléfono: {address.telefono}</p>
              )}

              <div className="address-actions">

                <button
                  type="button"
                  onClick={() => editAddress(address)}
                  disabled={saving}
                >
                  <Pencil size={16} />
                  Editar
                </button>

                <button
                  type="button"
                  className="address-delete"
                  onClick={() => removeAddress(address.id)}
                  disabled={saving}
                >
                  <Trash2 size={16} />
                  Eliminar
                </button>

              </div>

              {!address.is_default && (

                <button
                  type="button"
                  className="address-set-default"
                  onClick={() =>
                    setDefaultAddress(address.id)
                  }
                  disabled={saving}
                >
                  Establecer como principal
                </button>

              )}

            </article>

          ))}

        </div>

        {showForm && (

          <section className="profile-card address-form">

            <div className="address-toolbar">

              <h2>
                {editingId !== null
                  ? "Editar dirección"
                  : "Nueva dirección"}
              </h2>

              <button
                type="button"
                className="profile-close"
                onClick={closeForm}
                aria-label="Cerrar formulario"
                disabled={saving}
              >
                <X size={23} />
              </button>

            </div>

            <form
              className="profile-form"
              onSubmit={handleSubmit}
            >

              <div className="profile-form-grid">

                <label>
                  Tipo de dirección

                  <select
                    value={form.tipo}
                    onChange={(e) =>
                      updateField(
                        "tipo",
                        e.target.value as AddressType
                      )
                    }
                  >
                    <option value="envío">Envío</option>

                    <option value="facturación">
                      Facturación
                    </option>
                  </select>
                </label>

                <label>
                  Nombre del destinatario

                  <input
                    value={form.nombre_destinatario}
                    onChange={(e) =>
                      updateField(
                        "nombre_destinatario",
                        e.target.value
                      )
                    }
                    maxLength={200}
                    required
                  />
                </label>

                <label>
                  Teléfono

                  <input
                    type="tel"
                    value={form.telefono}
                    onChange={(e) =>
                      updateField("telefono", e.target.value)
                    }
                    maxLength={30}
                  />
                </label>

                <label>
                  País

                  <input
                    value={form.pais}
                    onChange={(e) =>
                      updateField("pais", e.target.value)
                    }
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Departamento o estado

                  <input
                    value={form.estado}
                    onChange={(e) =>
                      updateField("estado", e.target.value)
                    }
                    maxLength={100}
                  />
                </label>

                <label>
                  Ciudad

                  <input
                    value={form.ciudad}
                    onChange={(e) =>
                      updateField("ciudad", e.target.value)
                    }
                    maxLength={100}
                    required
                  />
                </label>

                <label className="profile-full-width">
                  Dirección principal

                  <input
                    value={form.linea_direccion1}
                    onChange={(e) =>
                      updateField(
                        "linea_direccion1",
                        e.target.value
                      )
                    }
                    placeholder="Barrio, colonia, calle o casa"
                    maxLength={255}
                    required
                  />
                </label>

                <label className="profile-full-width">
                  Referencia adicional

                  <input
                    value={form.linea_direccion2}
                    onChange={(e) =>
                      updateField(
                        "linea_direccion2",
                        e.target.value
                      )
                    }
                    maxLength={255}
                  />
                </label>

                <label>
                  Código postal

                  <input
                    value={form.codigo_postal}
                    onChange={(e) =>
                      updateField(
                        "codigo_postal",
                        e.target.value
                      )
                    }
                    maxLength={20}
                  />
                </label>

              </div>

              <label className="profile-checkbox">

                <input
                  type="checkbox"
                  checked={form.is_default}
                  onChange={(e) =>
                    updateField("is_default", e.target.checked)
                  }
                />

                Establecer como dirección principal

              </label>

              <div className="profile-form-actions">

                <button
                  type="submit"
                  className="profile-button"
                  disabled={saving}
                >
                  <Save size={18} />

                  {saving
                    ? "Guardando..."
                    : "Guardar dirección"}
                </button>

                <button
                  type="button"
                  className="profile-secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancelar
                </button>

              </div>

            </form>

          </section>

        )}

      </section>

    </main>
  );
}