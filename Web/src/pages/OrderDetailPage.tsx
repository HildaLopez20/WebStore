import { useEffect, useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Package,
  CalendarDays,
  CreditCard,
  CheckCircle2,
  ReceiptText,
  ShoppingBag,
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

export default function OrderDetailPage() {
  const { id } = useParams();
  const { token } = useAuth();

  const [order, setOrder] =
    useState<Order | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const orderId = Number(id);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      setError("El número de pedido no es válido.");
      setLoading(false);
      return;
    }

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    orderService
      .getOrderById(orderId, token)
      .then((response) => {
        if (active) {
          setOrder(response);
        }
      })
      .catch(() => {
        if (active) {
          setError(
            "No se pudo consultar este pedido."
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
  }, [id, token]);

  const totalItems =
    order?.detalle_ventas?.reduce(
      (total, detail) =>
        total + (detail.cantidad ?? 0),
      0
    ) ?? 0;

  return (
    <main className="orders-page">

      <header className="orders-header">

        <Link to="/" className="orders-brand">
          WebStore<span>.</span>
        </Link>

        <Link
          to="/mis-compras"
          className="orders-back"
        >
          <ArrowLeft size={18} />
          Volver a mis compras
        </Link>

      </header>

      <section className="orders-container">

        <div className="orders-heading">

          <span className="orders-eyebrow">
            INFORMACIÓN DE TU COMPRA
          </span>

          <h1>Detalle del pedido</h1>

          <p>
            Revisa toda la información
            de tu compra realizada.
          </p>

        </div>

        {loading && (
          <p className="orders-loading">
            Cargando detalle del pedido...
          </p>
        )}

        {error && (
          <div className="orders-error" role="alert">

            <p>{error}</p>

            <Link to="/mis-compras">
              Volver a mis compras
            </Link>

          </div>
        )}

        {!loading && !error && order && (

          <div className="order-detail-layout">

            <div className="order-detail-main">

              <section className="order-card">

                <div className="order-card-header">

                  <div>

                    <span className="orders-eyebrow">
                      PEDIDO REGISTRADO
                    </span>

                    <h2>
                      Pedido #
                      {String(order.id_venta).padStart(4, "0")}
                    </h2>

                  </div>

                  <span className="order-status">
                    <CheckCircle2 size={18} />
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

              </section>

              <section className="order-card">

                <h2 className="order-section-title">
                  Dirección de envío
                </h2>

                <p>
                  {order.direccion_envio ??
                    "No registrada en este pedido"}
                </p>

              </section>

              <section className="order-card">

                <h2 className="order-section-title">
                  Productos comprados
                </h2>

                <div className="order-products">

                  {(order.detalle_ventas ?? []).map(
                    (detail) => {

                      const image =
                        detail.id_producto !== null
                          ? productImages[detail.id_producto]
                          : undefined;

                      return (

                        <article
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
                              <Package size={35} />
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

                        </article>

                      );
                    }
                  )}

                </div>

              </section>

            </div>

            <aside className="order-summary">

              <h2>Resumen de compra</h2>

              <div className="order-summary-row">

                <span>
                  <ShoppingBag size={18} />
                  Productos
                </span>

                <strong>{totalItems}</strong>

              </div>

              <div className="order-summary-row">

                <span>
                  <CreditCard size={18} />
                  Método de pago
                </span>

                <strong>
                  {order.metodos_pago?.nombre_metodo ??
                    "No disponible"}
                </strong>

              </div>

              <div className="order-summary-row">

                <span>Subtotal</span>

                <strong>
                  {formatPrice(order.total)}
                </strong>

              </div>

              <div className="order-summary-divider" />

              <div className="order-summary-total">

                <span>Total de compra</span>

                <strong>
                  {formatPrice(order.total)}
                </strong>

              </div>

              <div className="order-notice">

                <ReceiptText size={22} />

                <p>
                  Esta compra se encuentra registrada
                  en WebStore.
                </p>

              </div>

              <Link
                to="/"
                className="orders-button"
              >
                Seguir comprando
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/mis-compras"
                className="orders-outline-button"
              >
                Ver todas mis compras
              </Link>

            </aside>

          </div>

        )}

      </section>

    </main>
  );
}