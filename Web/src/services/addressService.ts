import api from "../config/api";

import type {
  Address,
  AddressInput,
  UpdateAddressInput,
} from "../types/address";

export const addressService = {
  async getAddresses(token: string): Promise<Address[]> {
    const response = await api.get("/direcciones", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data.data ?? response.data;
  },

  async createAddress(
    data: AddressInput,
    token: string
  ) {
    const response = await api.post(
      "/direcciones",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },

  async updateAddress(
    id: number,
    data: UpdateAddressInput,
    token: string
  ) {
    const response = await api.put(
      `/direcciones/${id}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },

  async deleteAddress(
    id: number,
    token: string
  ) {
    const response = await api.delete(
      `/direcciones/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  },
};