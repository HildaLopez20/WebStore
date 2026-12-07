export interface CartProduct {
  id_producto: number;
  id_categoria: number | null;
  nombre: string | null;
  precio: string | number | null;
  stock: number | null;
}

export interface CartItem {
  id_detalle_carrito: number;
  id_carrito: number;
  id_producto: number;
  cantidad: number;
  productos: CartProduct | null;
}

export interface CartResponse {
  id_carrito: number | null;
  productos: CartItem[];
  total: number;
}

export interface AddCartInput {
  id_producto: number;
  cantidad: number;
}

export interface UpdateCartInput {
  cantidad: number;
}