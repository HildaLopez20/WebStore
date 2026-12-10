import { z } from "zod";

export const updateProfileSchema = z.strictObject({
  nombre: z.string().trim().min(2).max(100).optional(),
  apellido: z.string().trim().min(2).max(100).optional(),
  telefono: z.string().trim().max(20).optional(),
  direccion: z.string().trim().max(255).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "Debes proporcionar al menos un campo",
  }
);

export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1).max(255),

  newPassword: z.string()
    .min(12)
    .max(72)
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      {
        message: "La contraseña supera el límite permitido",
      }
    ),
});