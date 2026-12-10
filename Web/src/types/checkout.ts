export interface PaymentMethod {
  id_metodo_pago: number;
  nombre_metodo: string | null;
}

export interface CheckoutInput {
  id_direccion: number;
  id_metodo_pago: number;
}

export interface SaleDetail {
  id_detalle_venta: number;
  id_producto: number | null;
  cantidad: number | null;
  precio_unitario: string | number | null;
  subtotal: string | number | null;
}

export interface Sale {
  id_venta: number;
  id_cliente: number | null;
  id_metodo_pago: number | null;
  fecha_venta: string | null;
  total: string | number | null;
  detalle_ventas?: SaleDetail[];
  metodos_pago?: PaymentMethod | null;
}