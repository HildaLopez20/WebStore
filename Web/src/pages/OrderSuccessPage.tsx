import {
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";

import {
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  PackageCheck,
  CreditCard,
  ReceiptText,
} from "lucide-react";

import "../styles/checkout.css";

interface OrderSuccessState {
  completed: boolean;
  total: number;
  totalItems: number;
  paymentMethod: string;
}

function formatPrice(value: number) {
  return `L ${value.toLocaleString("es-HN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function OrderSuccessPage() {
  const location = useLocation();

  const order =
    location.state as OrderSuccessState | null;

  if (!order?.completed) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="checkout-page">

      <header className="checkout-header">

        <Link to="/" className="checkout-brand">
          WebStore<span>.</span>
        </Link>

      </header>

      <section className="order-success-container">

        <div className="order-success-card">

          <div className="order-success-icon">
            <CheckCircle2 size={65} />
          </div>

          <span className="checkout-eyebrow">
            PEDIDO CONFIRMADO
          </span>

          <h1>¡Gracias por tu compra!</h1>

          <p className="order-success-description">
            Tu pedido ha sido registrado correctamente.
            Gracias por elegir WebStore.
          </p>

          <div className="order-success-details">

            <div className="order-detail-row">

              <PackageCheck size={24} />

              <div>
                <span>Productos comprados</span>
                <strong>{order.totalItems}</strong>
              </div>

            </div>

            <div className="order-detail-row">

              <CreditCard size={24} />

              <div>
                <span>Método de pago</span>
                <strong>{order.paymentMethod}</strong>
              </div>

            </div>

            <div className="order-detail-row">

              <ReceiptText size={24} />

              <div>
                <span>Total de la compra</span>
                <strong>
                  {formatPrice(order.total)}
                </strong>
              </div>

            </div>

          </div>

          <div className="order-success-message">
            <ShoppingBag size={22} />

            <p>
              Tu compra de demostración ha sido
              registrada. No se realizaron cobros
              bancarios reales.
            </p>
          </div>

          <Link
            to="/"
            className="checkout-button"
          >
            Seguir comprando
            <ArrowRight size={19} />
          </Link>

          <p className="order-success-footer">
            Tecnología, calidad y estilo en un solo lugar.
          </p>

        </div>

      </section>

    </main>
  );
}