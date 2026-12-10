
import { z } from "zod";

export const createAddressSchema = z.strictObject({
  tipo: z.enum(["envío", "facturación"]).optional(),

  nombre_destinatario: z.string()
    .trim()
    .min(2)
    .max(200),

  telefono: z.string().trim().max(30).optional(),

  pais: z.string().trim().min(2).max(100),

  estado: z.string().trim().max(100).optional(),

  ciudad: z.string().trim().min(2).max(100),

  linea_direccion1: z.string()
    .trim()
    .min(3)
    .max(255),

  linea_direccion2: z.string()
    .trim()
    .max(255)
    .optional(),

  codigo_postal: z.string()
    .trim()
    .max(20)
    .optional(),

  is_default: z.boolean().optional(),
});

export const updateAddressSchema =
  createAddressSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "Debes proporcionar al menos un campo",
    }
  );
