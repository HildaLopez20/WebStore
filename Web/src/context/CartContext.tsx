import {
  createContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import type { ReactNode } from "react";

import { useAuth } from "../hooks/useAuth";
import { cartService } from "../services/cartService";

import type {
  CartResponse,
  CartItem,
} from "../types/cart";

interface CartContextType {
  cart: CartResponse;
  items: CartItem[];
  total: number;
  totalItems: number;
  loading: boolean;
  error: string;
  loadCart: () => Promise<void>;
  addProduct: (
    id: number,
    cantidad?: number
  ) => Promise<void>;
  updateQuantity: (
    id: number,
    cantidad: number
  ) => Promise<void>;
  removeProduct: (id: number) => Promise<void>;
}

const emptyCart: CartResponse = {
  id_carrito: null,
  productos: [],
  total: 0,
};

export const CartContext = createContext<
  CartContextType | undefined
>(undefined);

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { token, isAuthenticated, isAdmin } = useAuth();

  const [cart, setCart] =
    useState<CartResponse>(emptyCart);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canUseCart =
    isAuthenticated && Boolean(token) && !isAdmin;

  const loadCart = useCallback(async () => {
    if (!token || !canUseCart) {
      setCart(emptyCart);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await cartService.getCart(token);

      setCart(response);
    } catch {
      setError("No se pudo cargar el carrito.");
    } finally {
      setLoading(false);
    }
  }, [token, canUseCart]);

  useEffect(() => {
    let active = true;

    setCart(emptyCart);
    setError("");

    if (!token || !canUseCart) {
      setLoading(false);
      return;
    }

    setLoading(true);

    cartService
      .getCart(token)
      .then((response) => {
        if (active) {
          setCart(response);
        }
      })
      .catch(() => {
        if (active) {
          setError("No se pudo cargar el carrito.");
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
  }, [token, canUseCart]);

  async function addProduct(
    id: number,
    cantidad = 1
  ) {
    if (!token || !canUseCart) {
      throw new Error(
        "Debes iniciar sesión como cliente."
      );
    }

    setLoading(true);
    setError("");

    try {
      await cartService.addProduct(
        {
          id_producto: id,
          cantidad,
        },
        token
      );

      await loadCart();
    } catch (err) {
      setError(
        "No se pudo agregar el producto. Verifica las existencias."
      );

      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function updateQuantity(
    id: number,
    cantidad: number
  ) {
    if (!token || !canUseCart) {
      throw new Error("Sesión no válida.");
    }

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      throw new Error("Cantidad no válida.");
    }

    setLoading(true);
    setError("");

    try {
      await cartService.updateQuantity(
        id,
        { cantidad },
        token
      );

      await loadCart();
    } catch (err) {
      setError(
        "No se pudo actualizar la cantidad."
      );

      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function removeProduct(id: number) {
    if (!token || !canUseCart) {
      throw new Error("Sesión no válida.");
    }

    setLoading(true);
    setError("");

    try {
      await cartService.removeProduct(id, token);

      await loadCart();
    } catch (err) {
      setError(
        "No se pudo eliminar el producto."
      );

      throw err;
    } finally {
      setLoading(false);
    }
  }

  const items = canUseCart ? cart.productos : [];

  const total = canUseCart ? cart.total : 0;

  const totalItems = items.reduce(
    (sum, item) => sum + item.cantidad,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart: canUseCart ? cart : emptyCart,
        items,
        total,
        totalItems,
        loading,
        error,
        loadCart,
        addProduct,
        updateQuantity,
        removeProduct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}