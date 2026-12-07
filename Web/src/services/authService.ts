import api from "../config/api";

import type {
  LoginInput,
  LoginResponse,
  RegisterInput,
} from "../types/auth";

export const authService = {
  async login(data: LoginInput): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(
      "/auth/login",
      data
    );

    return response.data;
  },

  async register(data: RegisterInput): Promise<unknown> {
    const response = await api.post(
      "/auth/register",
      data
    );

    return response.data;
  },

  async me(token: string): Promise<unknown> {
    const response = await api.get("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  },
};