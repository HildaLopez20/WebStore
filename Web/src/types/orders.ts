export interface OrderProduct {
  id_producto: number;
  nombre: string | null;
  precio: string | number | null;
}

export interface OrderPaymentMethod {
  id_metodo_pago: number;
  nombre_metodo: string | null;
}

export interface OrderDetail {
  id_detalle_venta: number;
  id_venta: number | null;
  id_producto: number | null;
  cantidad: number | null;
  precio_unitario: string | number | null;
  subtotal: string | number | null;
  productos?: OrderProduct | null;
}

export interface Order {
  direccion_envio?: string | null;
  id_venta: number;
  id_cliente: number | null;
  id_metodo_pago: number | null;
  fecha_venta: string | null;
  total: string | number | null;
  metodos_pago?: OrderPaymentMethod | null;
  detalle_ventas?: OrderDetail[];
}