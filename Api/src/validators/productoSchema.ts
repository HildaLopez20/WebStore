
import { z } from "zod";

export const createProductoSchema = z.strictObject({
  id_categoria: z.number().int().positive(),

  nombre: z.string().trim().min(2).max(150),

  precio: z.number()
    .positive()
    .max(9999999999.99)
    .multipleOf(0.01),

  stock: z.number()
    .int()
    .min(0)
    .max(2147483647),
});

export const updateProductoSchema =
  createProductoSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "Debes proporcionar al menos un campo",
    }
  );
