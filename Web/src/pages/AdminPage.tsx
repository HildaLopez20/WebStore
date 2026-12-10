import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  LayoutGrid,
  Users,
  ReceiptText,
  CreditCard,
  ShieldCheck,
  KeyRound,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Eye,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { adminService } from "../services/adminService";

import "../styles/management.css";

type Row = Record<string, unknown>;

type Field = {
  key: string;
  label: string;
  number?: boolean;
  optional?: boolean;
};

const modules = [
  {
    title: "Productos",
    path: "/productos",
    id: "id_producto",
    icon: Package,
    fields: [
      { key: "nombre", label: "Nombre" },
      { key: "precio", label: "Precio", number: true },
      { key: "stock", label: "Existencias", number: true },
      {
        key: "id_categoria",
        label: "ID de categoría",
        number: true,
      },
    ] as Field[],
  },
  {
    title: "Categorías",
    path: "/categorias",
    id: "id_categoria",
    icon: LayoutGrid,
    fields: [
      { key: "nombre", label: "Nombre" },
      {
        key: "descripcion",
        label: "Descripción",
        optional: true,
      },
    ] as Field[],
  },
  {
    title: "Usuarios",
    path: "/admin/usuarios",
    id: "id_usuario",
    icon: Users,
    fields: [] as Field[],
  },
  {
    title: "Ventas",
    path: "/ventas",
    id: "id_venta",
    icon: ReceiptText,
    fields: [] as Field[],
  },
  {
    title: "Métodos de pago",
    path: "/metodos-pago",
    id: "id_metodo_pago",
    icon: CreditCard,
    fields: [
      {
        key: "nombre_metodo",
        label: "Nombre del método",
      },
    ] as Field[],
  },
  {
    title: "Roles",
    path: "/admin/roles",
    id: "id",
    icon: ShieldCheck,
    fields: [] as Field[],
  },
  {
    title: "Permisos",
    path: "/admin/permisos",
    id: "id",
    icon: KeyRound,
    fields: [] as Field[],
  },
];

function isSensitive(key: string) {
  return /password|contrase[ñn]a|token|secret/i.test(key);
}

function display(value: unknown): string {
  if (value === null || value === undefined) {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(
      value,
      (key, item) => isSensitive(key) ? undefined : item,
      2
    );
  }

  return String(value);
}

export default function AdminPage() {
  const { token, user, logout } = useAuth();

  const [tab, setTab] = useState(0);

  const module = modules[tab]!;

  const [rows, setRows] = useState<Row[]>([]);
  const [roles, setRoles] = useState<Row[]>([]);
  const [categories, setCategories] = useState<Row[]>([]);

  const [form, setForm] =
    useState<Record<string, string>>({});

  const [editing, setEditing] =
    useState<number | null>(null);

  const [detail, setDetail] =
    useState<Row | null>(null);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;

    if (!token) return;

    setLoading(true);
    setRows([]);
    setError("");

    adminService
      .list(module.path, token)
      .then((data) => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) {
          setError("No se pudo cargar este módulo.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (tab === 2) {
      adminService
        .list("/admin/roles", token)
        .then((data) => {
          if (active) setRoles(data);
        })
        .catch(() => {
          if (active) setRoles([]);
        });
    }

    if (tab === 0) {
      adminService
        .list("/categorias", token)
        .then((data) => {
          if (active) setCategories(data);
        })
        .catch(() => {
          if (active) setCategories([]);
        });
    }

    return () => {
      active = false;
    };
  }, [token, module.path, revision, tab]);

  function selectModule(index: number) {
    setTab(index);
    setOpen(false);
    setEditing(null);
    setDetail(null);
    setMessage("");
    setError("");
    setSearch("");
  }

  function editRecord(row?: Row) {
    setEditing(
      row ? Number(row[module.id]) : null
    );

    setForm(
      Object.fromEntries(
        module.fields.map((field) => [
          field.key,
          row ? String(row[field.key] ?? "") : "",
        ])
      )
    );

    setOpen(true);
    setError("");
    setMessage("");
  }

  async function write(
    method: "post" | "put" | "delete",
    path: string,
    data?: Row
  ) {
    if (!token || saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await adminService.write(
        method,
        path,
        token,
        data
      );

      setMessage("Operación realizada correctamente.");
      setOpen(false);
      setDetail(null);

      setRevision((previous) => previous + 1);

    } catch (error) {

      const err = error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      setError(
        err.response?.data?.message ??
          "No se pudo realizar la operación. Revisa los datos o permisos."
      );

    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const data: Row = {};

    for (const field of module.fields) {
      const value = (form[field.key] ?? "").trim();

      if (!value && !field.optional) {
        setError(`Completa el campo ${field.label}.`);
        return;
      }

      if (field.optional && !value) continue;

      if (field.number) {
        const number = Number(value);

        if (!Number.isFinite(number) || number < 0) {
          setError(`El campo ${field.label} no es válido.`);
          return;
        }

        data[field.key] = number;
      } else {
        data[field.key] = value;
      }
    }

    void write(
      editing === null ? "post" : "put",
      editing === null
        ? module.path
        : `${module.path}/${editing}`,
      data
    );
  }

  function deleteRecord(row: Row) {
    const confirmed = window.confirm(
      "¿Estás seguro de eliminar este registro?"
    );

    if (!confirmed) return;

    void write(
      "delete",
      `${module.path}/${row[module.id]}`
    );
  }

  const columns = Array.from(
    new Set(
      rows.flatMap((row) => Object.keys(row))
    )
  )
    .filter(
      (key) =>
        !isSensitive(key) &&
        rows.some(
          (row) =>
            row[key] === null ||
            typeof row[key] !== "object"
        )
    )
    .slice(0, 9);

  const filteredRows = rows.filter((row) =>
    Object.entries(row).some(
      ([key, value]) =>
        !isSensitive(key) &&
        display(value)
          .toLowerCase()
          .includes(search.toLowerCase())
    )
  );

  return (
    <main className="management">

      <header className="management-header">

        <Link to="/" className="profile-brand">
          WebStore<span>.</span>
        </Link>

        <div className="management-header-actions">

          <Link to="/">
            Ir a la tienda
          </Link>

          <button type="button" onClick={logout}>
            <LogOut size={17} />
            Cerrar sesión
          </button>

        </div>

      </header>

      <section className="management-welcome">

        <span className="eyebrow">
          ADMINISTRACIÓN WEBSTORE
        </span>

        <h1>Panel administrativo</h1>

        <p>
          Bienvenido,{" "}
          {user?.first_name ?? "Administrador"}.
          Administra tu tienda desde un solo lugar.
        </p>

      </section>

      <nav className="management-nav">

        {modules.map((item, index) => {

          const Icon = item.icon;

          return (
            <button
              key={item.path}
              type="button"
              disabled={saving}
              className={tab === index ? "selected" : ""}
              onClick={() => selectModule(index)}
            >
              <Icon size={22} />
              {item.title}
            </button>
          );
        })}

      </nav>

      <section className="management-card">

        <header className="management-header">

          <div>
            <h2>{module.title}</h2>

            <p className="management-count">
              {rows.length} registros
            </p>
          </div>

          <div className="management-header-actions">

            {module.fields.length > 0 && (

              <button
                type="button"
                disabled={saving}
                onClick={() => editRecord()}
              >
                <Plus size={17} />
                Nuevo registro
              </button>

            )}

            <button
              type="button"
              disabled={saving || loading}
              onClick={() =>
                setRevision((previous) => previous + 1)
              }
            >
              <RefreshCw size={17} />
              Actualizar
            </button>

          </div>

        </header>

        <div className="management-search">

          <input
            type="search"
            placeholder={`Buscar en ${module.title.toLowerCase()}...`}
            aria-label={`Buscar en ${module.title}`}
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

        </div>

        {loading && <p>Cargando información...</p>}

        {error && (
          <div className="management-error" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="management-success" role="status">
            {message}
          </div>
        )}

        {open && (

          <form
            className="management-form"
            onSubmit={handleSubmit}
          >

            <h3>
              {editing === null
                ? "Nuevo registro"
                : "Editar registro"}
            </h3>

            <div className="management-form-grid">

              {module.fields.map((field) => (

                <label key={field.key}>

                  {field.label}

                  {field.key === "id_categoria" &&
                  categories.length > 0 ? (

                    <select
                      required
                      value={form[field.key] ?? ""}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          [field.key]: event.target.value,
                        }))
                      }
                    >

                      <option value="">
                        Selecciona una categoría
                      </option>

                      {categories.map((category) => (

                        <option
                          key={String(category.id_categoria)}
                          value={String(category.id_categoria)}
                        >
                          {String(category.nombre)}
                        </option>

                      ))}

                    </select>

                  ) : (

                    <input
                      required={!field.optional}
                      type={field.number ? "number" : "text"}
                      min={
                        field.key === "id_categoria"
                          ? 1
                          : field.number
                            ? 0
                            : undefined
                      }
                      step={
                        field.key === "precio"
                          ? "0.01"
                          : field.number
                            ? "1"
                            : undefined
                      }
                      value={form[field.key] ?? ""}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          [field.key]: event.target.value,
                        }))
                      }
                    />

                  )}

                </label>

              ))}

            </div>

            <div className="management-header-actions">

              <button
                type="submit"
                disabled={saving}
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => setOpen(false)}
              >
                Cancelar
              </button>

            </div>

          </form>

        )}

        <div className="management-table">

          <table>

            <thead>

              <tr>

                {columns.map((key) => (
                  <th key={key}>
                    {key.replaceAll("_", " ")}
                  </th>
                ))}

                <th>Acciones</th>

              </tr>

            </thead>

            <tbody>

              {filteredRows.map((row, index) => (

                <tr key={String(row[module.id] ?? index)}>

                  {columns.map((key) => (

                    <td key={key}>
                      {display(row[key])}
                    </td>

                  ))}

                  <td>

                    <div className="management-actions">

                      <button
                        type="button"
                        onClick={() => setDetail(row)}
                      >
                        <Eye size={15} />
                        Ver
                      </button>

                      {module.fields.length > 0 && (

                        <>

                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => editRecord(row)}
                          >
                            <Pencil size={15} />
                            Editar
                          </button>

                          <button
                            type="button"
                            className="management-delete"
                            disabled={saving}
                            onClick={() => deleteRecord(row)}
                          >
                            <Trash2 size={15} />
                            Eliminar
                          </button>

                        </>

                      )}

                      {tab === 2 && (

                        <>

                          <select
                            aria-label="Estado del usuario"
                            value={String(row.estado ?? "")}
                            disabled={saving}
                            onChange={(event) => {

                              const estado = event.target.value;

                              if (
                                window.confirm(
                                  "¿Cambiar estado del usuario?"
                                )
                              ) {
                                void write(
                                  "put",
                                  `${module.path}/${row[module.id]}/estado`,
                                  { estado }
                                );
                              }
                            }}
                          >

                            <option value="activo">
                              Activo
                            </option>

                            <option value="inactivo">
                              Inactivo
                            </option>

                            <option value="bloqueado">
                              Bloqueado
                            </option>

                          </select>

                          <select
                            aria-label="Cambiar rol"
                            value=""
                            disabled={saving}
                            onChange={(event) => {

                              const roleId =
                                Number(event.target.value);

                              if (
                                roleId > 0 &&
                                window.confirm(
                                  "¿Cambiar rol del usuario?"
                                )
                              ) {
                                void write(
                                  "put",
                                  `${module.path}/${row[module.id]}/rol`,
                                  { role_id: roleId }
                                );
                              }
                            }}
                          >

                            <option value="">
                              Cambiar rol
                            </option>

                            {roles.map((role) => (

                              <option
                                key={String(role.id)}
                                value={String(role.id)}
                              >
                                {String(role.nombre ?? role.name)}
                              </option>

                            ))}

                          </select>

                        </>

                      )}

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {!loading &&
          filteredRows.length === 0 &&
          !error && (

            <div className="management-empty">
              No se encontraron registros.
            </div>

          )}

        {detail && (

          <section className="management-card">

            <header className="management-header">

              <h2>Detalle del registro</h2>

              <button
                type="button"
                onClick={() => setDetail(null)}
              >
                Cerrar detalle
              </button>

            </header>

            <dl className="management-detail">

              {Object.entries(detail)
                .filter(([key]) => !isSensitive(key))
                .map(([key, value]) => (

                  <div key={key}>

                    <dt>
                      {key.replaceAll("_", " ")}
                    </dt>

                    <dd>{display(value)}</dd>

                  </div>

                ))}

            </dl>

          </section>

        )}

      </section>

    </main>
  );
}