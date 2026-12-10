import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CreditCard,
  Landmark,
  ShoppingBag,
  ShieldCheck,
  Package,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";

import { addressService } from "../services/addressService";
import type { Address } from "../types/address";
import { checkoutService } from "../services/checkoutService";
import { productImages } from "../config/productImages";

import type { PaymentMethod } from "../types/checkout";

import "../styles/checkout.css";

function formatPrice(value: number) {
  return `L ${value.toLocaleString("es-HN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function PaymentIcon({ name }: { name: string }) {
  const value = name.toLowerCase();

  if (value.includes("efectivo")) {
    return <Banknote size={27} />;
  }

  if (value.includes("tarjeta")) {
    return <CreditCard size={27} />;
  }

  if (value.includes("transferencia")) {
    return <Landmark size={27} />;
  }

  return <CreditCard size={27} />;
}

export default function CheckoutPage() {
  const navigate = useNavigate();

  const { token, user } = useAuth();

  const {
    items,
    total,
    totalItems,
    loading: cartLoading,
    error: cartError,
    loadCart,
  } = useCart();

  const [addresses, setAddresses] =
    useState<Address[]>([]);

  const [selectedAddress, setSelectedAddress] =
    useState<number | null>(null);

  const [methods, setMethods] =
    useState<PaymentMethod[]>([]);

  const [selectedMethod, setSelectedMethod] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [processing, setProcessing] =
    useState(false);

  const [error, setError] = useState("");

  const submitting = useRef(false);

  useEffect(() => {
    let active = true;

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    setSelectedAddress(null);
    setAddresses([]);

    Promise.all([
      checkoutService.getPaymentMethods(token),
      addressService.getAddresses(token),
    ])
      .then(([response, allAddresses]) => {
        if (!active) return;

        const shipping = allAddresses.filter(
          (a) => a.tipo === "envío"
        );

        setAddresses(shipping);

        setSelectedAddress(
          (
            shipping.find((a) => a.is_default) ??
            shipping[0]
          )?.id ?? null
        );

        setMethods(response);

        if (response.length > 0) {
          setSelectedMethod(
            response[0].id_metodo_pago
          );
        }
      })
      .catch(() => {
        if (active) {
          setError(
            "No se pudieron cargar las direcciones o los métodos de pago."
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
  }, [token]);

  async function confirmPurchase() {
    if (submitting.current) return;

    if (!token) {
      navigate("/login");
      return;
    }

    if (!selectedAddress) {
      setError("Selecciona una dirección de envío.");
      return;
    }

    if (!selectedMethod) {
      setError("Selecciona un método de pago.");
      return;
    }

    if (items.length === 0 || cartError || cartLoading) {
      setError("Verifica tu carrito antes de continuar.");
      return;
    }

    const paymentName =
      methods.find(
        (method) =>
          method.id_metodo_pago === selectedMethod
      )?.nombre_metodo ?? "Método seleccionado";

    const purchaseTotal = total;
    const purchaseItems = totalItems;

    submitting.current = true;
    setProcessing(true);
    setError("");

    try {
      await checkoutService.createSale(
        {
          id_metodo_pago: selectedMethod,
          id_direccion: selectedAddress,
        },
        token
      );

      await loadCart();

      navigate("/compra-exitosa", {
        replace: true,
        state: {
          completed: true,
          total: purchaseTotal,
          totalItems: purchaseItems,
          paymentMethod: paymentName,
        },
      });
    } catch {
      setError(
        "No se pudo confirmar la compra. Verifica tu historial antes de volver a intentarlo."
      );

      await loadCart();
    } finally {
      submitting.current = false;
      setProcessing(false);
    }
  }

  return (
    <main className="checkout-page">

      <header className="checkout-header">
        <Link to="/" className="checkout-brand">
          WebStore<span>.</span>
        </Link>

        <Link
          to="/carrito"
          className="checkout-back"
        >
          <ArrowLeft size={18} />
          Volver al carrito
        </Link>
      </header>

      <section className="checkout-container">

        <div className="checkout-heading">

          <span className="checkout-eyebrow">
            ÚLTIMO PASO DE TU COMPRA
          </span>

          <h1>Finalizar compra</h1>

          <p>
            Selecciona tu dirección y método de pago
            y confirma tu pedido.
          </p>

        </div>

        {(error || cartError) && (
          <div
            className="checkout-error"
            role="alert"
          >
            {error || cartError}
          </div>
        )}

        {cartLoading && (
          <p className="checkout-loading">
            Actualizando pedido...
          </p>
        )}

        {!cartLoading &&
          !processing &&
          !cartError &&
          items.length === 0 && (
            <div className="checkout-empty">

              <ShoppingBag size={50} />

              <h2>Tu carrito está vacío</h2>

              <p>
                Agrega productos antes de realizar
                una compra.
              </p>

              <Link
                to="/"
                className="checkout-button"
              >
                Volver a la tienda
                <ArrowRight size={18} />
              </Link>

            </div>
          )}

        {items.length > 0 && (
          <div className="checkout-layout">

            <div className="checkout-information">

              <section className="checkout-card">

                <span className="checkout-eyebrow">
                  INFORMACIÓN DEL CLIENTE
                </span>

                <h2>Datos de tu cuenta</h2>

                <div className="checkout-customer">

                  <strong>
                    {user?.first_name ?? "Cliente"}{" "}
                    {user?.last_name ?? ""}
                  </strong>

                  <p>{user?.email ?? ""}</p>

                </div>

              </section>

              <section className="checkout-card">

                <span className="checkout-eyebrow">
                  ENTREGA
                </span>

                <h2>Dirección de envío</h2>

                {loading && (
                  <p>Cargando direcciones...</p>
                )}

                {!loading && addresses.length === 0 && (
                  <p>
                    No tienes direcciones de envío registradas.
                  </p>
                )}

                <div className="checkout-methods">

                  {addresses.map((a) => (
                    <label
                      key={a.id}
                      className={
                        selectedAddress === a.id
                          ? "checkout-method selected"
                          : "checkout-method"
                      }
                    >

                      <input
                        type="radio"
                        name="shippingAddress"
                        checked={selectedAddress === a.id}
                        disabled={processing}
                        onChange={() =>
                          setSelectedAddress(a.id)
                        }
                      />

                      <div>

                        <strong>
                          {a.nombre_destinatario}
                        </strong>

                        <p>
                          {[
                            a.linea_direccion1,
                            a.linea_direccion2,
                            a.ciudad,
                            a.estado,
                            a.pais,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>

                      </div>

                    </label>
                  ))}

                </div>

                <Link to="/mis-direcciones">
                  Administrar direcciones
                </Link>

              </section>

              <section className="checkout-card">

                <span className="checkout-eyebrow">
                  FORMA DE PAGO
                </span>

                <h2>Métodos de pago</h2>

                {loading && (
                  <p className="checkout-loading">
                    Cargando métodos de pago...
                  </p>
                )}

                {!loading &&
                  methods.length === 0 && (
                    <p>
                      No hay métodos de pago disponibles.
                    </p>
                  )}

                <div className="checkout-methods">

                  {methods.map((method) => (
                    <label
                      key={method.id_metodo_pago}
                      className={
                        selectedMethod ===
                        method.id_metodo_pago
                          ? "checkout-method selected"
                          : "checkout-method"
                      }
                    >

                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={
                          selectedMethod ===
                          method.id_metodo_pago
                        }
                        disabled={processing}
                        onChange={() =>
                          setSelectedMethod(
                            method.id_metodo_pago
                          )
                        }
                      />

                      <div className="checkout-method-icon">
                        <PaymentIcon
                          name={
                            method.nombre_metodo ?? ""
                          }
                        />
                      </div>

                      <div>
                        <strong>
                          {method.nombre_metodo}
                        </strong>

                        <p>
                          Método de pago disponible
                        </p>
                      </div>

                    </label>
                  ))}

                </div>

                <div className="checkout-notice">

                  <ShieldCheck size={23} />

                  <p>
                    Compra de demostración.
                    No se realizarán cobros
                    bancarios reales.
                  </p>

                </div>

              </section>

            </div>

            <aside className="checkout-summary">

              <h2>Resumen del pedido</h2>

              <div className="checkout-products">

                {items.map((item) => {
                  const product = item.productos;

                  const price = Number(
                    product?.precio ?? 0
                  );

                  const image =
                    productImages[item.id_producto];

                  return (
                    <article
                      key={item.id_detalle_carrito}
                      className="checkout-product"
                    >

                      <div className="checkout-product-image">

                        {image ? (
                          <img
                            src={image}
                            alt={
                              product?.nombre ??
                              "Producto"
                            }
                          />
                        ) : (
                          <Package size={30} />
                        )}

                      </div>

                      <div className="checkout-product-info">

                        <h3>
                          {product?.nombre ??
                            "Producto"}
                        </h3>

                        <p>
                          Cantidad: {item.cantidad}
                        </p>

                      </div>

                      <strong>
                        {formatPrice(
                          price * item.cantidad
                        )}
                      </strong>

                    </article>
                  );
                })}

              </div>

              <div className="checkout-summary-row">
                <span>Productos</span>
                <span>{totalItems}</span>
              </div>

              <div className="checkout-summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>

              <div className="checkout-divider" />

              <div className="checkout-total">
                <span>Total a pagar</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <button
                type="button"
                className="checkout-button"
                disabled={
                  processing ||
                  loading ||
                  cartLoading ||
                  Boolean(cartError) ||
                  !selectedAddress ||
                  !selectedMethod ||
                  items.length === 0
                }
                onClick={() => void confirmPurchase()}
              >
                {processing
                  ? "Procesando compra..."
                  : "Confirmar compra"}

                {!processing && (
                  <ArrowRight size={19} />
                )}
              </button>

              <div className="checkout-security">
                <ShieldCheck size={20} />
                Compra de demostración WebStore
              </div>

            </aside>

          </div>
        )}

      </section>

    </main>
  );
}