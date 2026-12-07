import { useEffect, useState } from "react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  Package,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";

import api from "../config/api";
import { productImages } from "../config/productImages";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";

import "../styles/management.css";

interface Product {
  id_producto: number;
  nombre: string | null;
  precio: number | string | null;
  stock: number | null;

  categorias?: {
    nombre: string | null;
  } | null;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated, isAdmin } = useAuth();

  const {
    addProduct,
    loading: busy,
    error: cartError,
  } = useCart();

  const [product, setProduct] =
    useState<Product | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setMessage("");
    setProduct(null);

    api
      .get<Product[]>("/productos")
      .then((response) => {
        if (!active) return;

        const found = response.data.find(
          (item) => item.id_producto === Number(id)
        );

        if (found) {
          setProduct(found);
        } else {
          setError("Producto no encontrado.");
        }
      })
      .catch(() => {
        if (active) {
          setError("No se pudo consultar el producto.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleAdd() {
    if (!product || busy || isAdmin) return;

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setMessage("");

    try {
      await addProduct(product.id_producto, 1);

      setMessage("Producto agregado al carrito.");
    } catch {
      setMessage("No se pudo agregar el producto.");
    }
  }

  return (
    <main className="management">

      <header className="management-header">

        <Link to="/" className="profile-brand">
          WebStore<span>.</span>
        </Link>

        <Link to="/#productos">
          <ArrowLeft size={18} />
          Volver al catálogo
        </Link>

      </header>

      <h1>Detalle del producto</h1>

      {loading && <p>Cargando producto...</p>}

      {error && (
        <p className="management-error" role="alert">
          {error}
        </p>
      )}

      {product && (

        <section className="management-card product-detail">

          <div className="product-detail-image">

            {productImages[product.id_producto] ? (

              <img
                src={productImages[product.id_producto]}
                alt={product.nombre ?? "Producto"}
              />

            ) : (

              <Package size={100} />

            )}

          </div>

          <div className="product-detail-info">

            <span className="eyebrow">
              {product.categorias?.nombre ?? "Productos"}
            </span>

            <h2>
              {product.nombre ?? "Producto sin nombre"}
            </h2>

            <h2>
              {product.precio === null
                ? "Precio no disponible"
                : `L ${Number(product.precio).toLocaleString(
                    "es-HN",
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}`}
            </h2>

            <p>
              Existencias: {product.stock ?? 0}
            </p>

            <p>
              {(product.stock ?? 0) > 0
                ? "Producto disponible"
                : "Producto agotado"}
            </p>

            {!isAdmin && (

              <button
                type="button"
                disabled={
                  busy ||
                  (product.stock ?? 0) < 1 ||
                  product.precio === null
                }
                onClick={() => void handleAdd()}
              >
                <ShoppingBag size={18} />

                {busy
                  ? "Procesando..."
                  : "Añadir al carrito"}
              </button>

            )}

            {message && (
              <p role="status">{message}</p>
            )}

            {cartError && !isAdmin && (
              <p
                className="management-error"
                role="alert"
              >
                {cartError}
              </p>
            )}

            {!isAdmin && (

              <Link
                to="/carrito"
                className="secondary-button"
              >
                Ver carrito
              </Link>

            )}

          </div>

        </section>

      )}

    </main>
  );
}