import api from "../config/api";

import type {
  CartResponse,
  AddCartInput,
  UpdateCartInput,
} from "../types/cart";

export const cartService = {
  async getCart(token: string): Promise<CartResponse> {
    const response = await api.get<CartResponse>(
      "/carrito",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },

  async addProduct(
    data: AddCartInput,
    token: string
  ): Promise<void> {
    await api.post("/carrito", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async updateQuantity(
    id: number,
    data: UpdateCartInput,
    token: string
  ): Promise<void> {
    await api.put(`/carrito/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async removeProduct(
    id: number,
    token: string
  ): Promise<void> {
    await api.delete(`/carrito/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};