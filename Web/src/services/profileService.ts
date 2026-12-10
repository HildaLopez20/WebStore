import api from "../config/api";

import type {
  Profile,
  UpdateProfileInput,
  ChangePasswordInput,
} from "../types/profile";

export const profileService = {
  async getProfile(token: string): Promise<Profile> {
    const response = await api.get("/perfil", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data.data ?? response.data;
  },

  async updateProfile(
    data: UpdateProfileInput,
    token: string
  ) {
    const response = await api.put("/perfil", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  },

  async changePassword(
    data: ChangePasswordInput,
    token: string
  ) {
    const response = await api.put(
      "/perfil/password",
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