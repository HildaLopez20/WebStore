
import { z } from "zod";

export const createCategoriaSchema = z.strictObject({
  nombre: z.string().trim().min(2).max(100),

  descripcion: z.string()
    .trim()
    .max(255)
    .optional(),
});

export const updateCategoriaSchema =
  createCategoriaSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "Debes proporcionar al menos un campo",
    }
  );
