
import { z } from "zod";

export const createMetodoPagoSchema = z.strictObject({
  nombre_metodo: z.string()
    .trim()
    .min(2)
    .max(100),

  descripcion: z.string()
    .trim()
    .max(255)
    .optional(),
});

export const updateMetodoPagoSchema =
  createMetodoPagoSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "Debes proporcionar al menos un campo",
    }
  );
