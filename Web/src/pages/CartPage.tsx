import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Package,
  ShieldCheck,
} from "lucide-react";

import { useCart } from "../hooks/useCart";
import { productImages } from "../config/productImages";

import "../styles/cart.css";

function formatPrice(value: number) {
  return `L ${value.toLocaleString("es-HN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CartPage() {
  const navigate = useNavigate();

  const {
    items,
    total,
    totalItems,
    loading,
    error,
    loadCart,
    updateQuantity,
    removeProduct,
  } = useCart();

  async function changeQuantity(
    id: number,
    cantidad: number
  ) {
    try {
      await updateQuantity(id, cantidad);
    } catch {
      // El contexto muestra el error.
    }
  }

  async function deleteProduct(id: number) {
    try {
      await removeProduct(id);
    } catch {
      // El contexto muestra el error.
    }
  }

  return (
    <main className="cart-page">

      <header className="cart-header">

        <Link to="/" className="cart-brand">
          WebStore<span>.</span>
        </Link>

        <Link to="/" className="cart-back">
          <ArrowLeft size={18} />
          Volver a la tienda
        </Link>

      </header>

      <section className="cart-container">

        <div className="cart-heading">

          <span className="cart-eyebrow">
            TUS PRODUCTOS FAVORITOS
          </span>

          <h1>Mi carrito</h1>

          <p>
            Tienes {totalItems} artículos en tu carrito.
          </p>

        </div>

        {error && (
          <div className="cart-error" role="alert">

            <p>{error}</p>

            <button
              type="button"
              onClick={() => void loadCart()}
              disabled={loading}
            >
              Volver a intentar
            </button>

          </div>
        )}

        {loading && (
          <p className="cart-loading">
            Actualizando carrito...
          </p>
        )}

        {!loading &&
          items.length === 0 &&
          !error && (

            <div className="cart-empty">

              <div className="cart-empty-icon">
                <ShoppingBag size={45} />
              </div>

              <h2>Tu carrito está vacío</h2>

              <p>
                Descubre nuestros productos y
                agrega tus favoritos.
              </p>

              <Link
                to="/#productos"
                className="cart-button"
              >
                Explorar productos
                <ArrowRight size={19} />
              </Link>

            </div>
          )}

        {items.length > 0 && (

          <div className="cart-layout">

            <div className="cart-products">

              {items.map((item) => {
                const product = item.productos;

                const price = Number(
                  product?.precio ?? 0
                );

                const stock = product?.stock ?? 0;

                const image =
                  productImages[item.id_producto];

                return (

                  <article
                    className="cart-item"
                    key={item.id_detalle_carrito}
                  >

                    <div className="cart-item-image">

                      {image ? (
                        <img
                          src={image}
                          alt={
                            product?.nombre ?? "Producto"
                          }
                        />
                      ) : (
                        <Package size={45} />
                      )}

                    </div>

                    <div className="cart-item-info">

                      <span className="cart-item-label">
                        WEBSTORE
                      </span>

                      <h3>
                        {product?.nombre ?? "Producto"}
                      </h3>

                      <p className="cart-item-price">
                        {formatPrice(price)}
                      </p>

                      <span className="cart-item-stock">
                        {stock} unidades disponibles
                      </span>

                      <div className="cart-quantity">

                        <button
                          type="button"
                          aria-label="Disminuir cantidad"
                          disabled={
                            loading ||
                            item.cantidad <= 1
                          }
                          onClick={() =>
                            void changeQuantity(
                              item.id_detalle_carrito,
                              item.cantidad - 1
                            )
                          }
                        >
                          <Minus size={17} />
                        </button>

                        <span>{item.cantidad}</span>

                        <button
                          type="button"
                          aria-label="Aumentar cantidad"
                          disabled={
                            loading ||
                            item.cantidad >= stock
                          }
                          onClick={() =>
                            void changeQuantity(
                              item.id_detalle_carrito,
                              item.cantidad + 1
                            )
                          }
                        >
                          <Plus size={17} />
                        </button>

                      </div>

                    </div>

                    <div className="cart-item-actions">

                      <button
                        type="button"
                        className="cart-remove"
                        aria-label="Eliminar producto"
                        disabled={loading}
                        onClick={() =>
                          void deleteProduct(
                            item.id_detalle_carrito
                          )
                        }
                      >
                        <Trash2 size={20} />
                      </button>

                      <strong>
                        {formatPrice(
                          price * item.cantidad
                        )}
                      </strong>

                    </div>

                  </article>

                );
              })}

              <Link
                to="/#productos"
                className="cart-back"
              >
                <ArrowLeft size={18} />
                Seguir comprando
              </Link>

            </div>

            <aside className="cart-summary">

              <h2>Resumen del pedido</h2>

              <div className="cart-summary-row">

                <span>Productos</span>

                <span>{totalItems}</span>

              </div>

              <div className="cart-summary-row">

                <span>Subtotal</span>

                <span>{formatPrice(total)}</span>

              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total">

                <span>Total</span>

                <strong>{formatPrice(total)}</strong>

              </div>

              <button
                type="button"
                className="cart-button"
                disabled={
                  loading ||
                  Boolean(error) ||
                  items.length === 0
                }
                onClick={() => navigate("/checkout")}
              >
                Continuar compra
                <ArrowRight size={19} />
              </button>

              <p className="cart-checkout-note">
                Selecciona tu método de pago
                en el siguiente paso.
              </p>

              <div className="cart-security">

                <ShieldCheck size={22} />

                <span>
                  Compra de demostración WebStore.
                </span>

              </div>

            </aside>

          </div>

        )}

      </section>

    </main>
  );
}