import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Package,
  CalendarDays,
  CreditCard,
  CheckCircle2,
  ReceiptText,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { orderService } from "../services/orderService";
import { productImages } from "../config/productImages";

import type { Order } from "../types/orders";

import "../styles/orders.css";

function formatPrice(value: string | number | null) {
  return `L ${Number(value ?? 0).toLocaleString("es-HN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Fecha no disponible";

  return new Date(value).toLocaleDateString("es-HN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function OrdersPage() {
  const { token } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    orderService
      .getMyOrders(token)
      .then((response) => {
        if (!active) return;

        setOrders(
          [...response].sort(
            (a, b) => b.id_venta - a.id_venta
          )
        );
      })
      .catch(() => {
        if (active) {
          setError(
            "No se pudo cargar tu historial de compras."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token, reload]);

  return (
    <main className="orders-page">

      <header className="orders-header">

        <Link to="/" className="orders-brand">
          WebStore<span>.</span>
        </Link>

        <Link to="/" className="orders-back">
          <ArrowLeft size={18} />
          Volver a la tienda
        </Link>

      </header>

      <section className="orders-container">

        <div className="orders-heading">

          <span className="orders-eyebrow">
            HISTORIAL DE PEDIDOS
          </span>

          <h1>Mis compras</h1>

          <p>
            Consulta y revisa los detalles de
            tus compras realizadas.
          </p>

        </div>

        {loading && (
          <p className="orders-loading">
            Cargando tus compras...
          </p>
        )}

        {error && (
          <div className="orders-error" role="alert">

            <p>{error}</p>

            <button
              type="button"
              onClick={() => setReload((value) => value + 1)}
            >
              Volver a intentar
            </button>

          </div>
        )}

        {!loading && !error && orders.length === 0 && (

          <div className="orders-empty">

            <div className="orders-empty-icon">
              <ShoppingBag size={45} />
            </div>

            <h2>Todavía no tienes compras</h2>

            <p>
              Explora nuestra colección y realiza
              tu primera compra.
            </p>

            <Link to="/" className="orders-button">
              Explorar productos
              <ArrowRight size={18} />
            </Link>

          </div>
        )}

        {!loading && !error && orders.length > 0 && (

          <div className="orders-list">

            <p className="orders-count">
              Tienes {orders.length} pedidos registrados.
            </p>

            {orders.map((order) => (

              <article
                key={order.id_venta}
                className="order-card"
              >

                <div className="order-card-header">

                  <div>

                    <span className="orders-eyebrow">
                      NÚMERO DE PEDIDO
                    </span>

                    <h2>
                      Pedido #
                      {String(order.id_venta).padStart(4, "0")}
                    </h2>

                  </div>

                  <span className="order-status">
                    <CheckCircle2 size={17} />
                    Registrado
                  </span>

                </div>

                <div className="order-meta">

                  <span>
                    <CalendarDays size={18} />
                    {formatDate(order.fecha_venta)}
                  </span>

                  <span>
                    <CreditCard size={18} />
                    {order.metodos_pago?.nombre_metodo ??
                      "Método no disponible"}
                  </span>

                </div>

                <div className="order-products">

                  {(order.detalle_ventas ?? []).map(
                    (detail) => {

                      const image =
                        detail.id_producto !== null
                          ? productImages[detail.id_producto]
                          : undefined;

                      return (

                        <div
                          className="order-product"
                          key={detail.id_detalle_venta}
                        >

                          <div className="order-product-image">

                            {image ? (
                              <img
                                src={image}
                                alt={
                                  detail.productos?.nombre ??
                                  "Producto"
                                }
                              />
                            ) : (
                              <Package size={30} />
                            )}

                          </div>

                          <div className="order-product-info">

                            <h3>
                              {detail.productos?.nombre ??
                                `Producto #${detail.id_producto ?? ""}`}
                            </h3>

                            <p>
                              Cantidad: {detail.cantidad ?? 0}
                            </p>

                            <span>
                              Precio unitario:{" "}
                              {formatPrice(detail.precio_unitario)}
                            </span>

                          </div>

                          <strong>
                            {formatPrice(detail.subtotal)}
                          </strong>

                        </div>

                      );
                    }
                  )}

                </div>

                <div className="order-card-footer">

                  <div className="order-total">

                    <span>
                      <ReceiptText size={18} />
                      Total de compra
                    </span>

                    <strong>
                      {formatPrice(order.total)}
                    </strong>

                  </div>

                  <Link
                    to={`/mis-compras/${order.id_venta}`}
                    className="orders-outline-button"
                  >
                    Ver detalle del pedido
                    <ArrowRight size={18} />
                  </Link>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}