import api from "../config/api";

export const adminService = {
  async list(
    path: string,
    token: string
  ): Promise<Record<string, unknown>[]> {

    const response = await api.get(path, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = response.data.data ?? response.data;

    if (!Array.isArray(data)) {
      throw new Error("Respuesta inesperada de la API");
    }

    return data;
  },

  async write(
    method: "post" | "put" | "delete",
    path: string,
    token: string,
    data?: Record<string, unknown>
  ) {
    return api.request({
      method,
      url: path,
      data,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};