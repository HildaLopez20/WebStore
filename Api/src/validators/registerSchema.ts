import { z } from "zod";

export const registerSchema = z.strictObject({
  first_name: z.string().trim().min(2).max(100),

  last_name: z.string().trim().min(2).max(100),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email().max(100)),

  password: z
    .string()
    .min(12)
    .max(72)
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "La contraseña no debe superar los 72 bytes"
    ),

  phone: z.string().trim().max(20).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;