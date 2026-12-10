import api from "../config/api";

import type { Order } from "../types/orders";

export const orderService = {
  async getMyOrders(
    token: string
  ): Promise<Order[]> {
    const response = await api.get<Order[]>(
      "/ventas/mis-compras",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },

  async getOrderById(
    id: number,
    token: string
  ): Promise<Order> {
    const response = await api.get<Order>(
      `/ventas/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },
};