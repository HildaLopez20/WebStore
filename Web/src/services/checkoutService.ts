import api from "../config/api";

import type {
  PaymentMethod,
  CheckoutInput,
} from "../types/checkout";

export const checkoutService = {
  async getPaymentMethods(
    token: string
  ): Promise<PaymentMethod[]> {
    const response = await api.get<PaymentMethod[]>(
      "/metodos-pago",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },

  async createSale(
    data: CheckoutInput,
    token: string
  ): Promise<unknown> {
    const response = await api.post(
      "/ventas",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },
};