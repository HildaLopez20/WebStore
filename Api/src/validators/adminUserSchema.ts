
import { z } from "zod";

export const updateUserStatusSchema = z.strictObject({
  estado: z.enum([
    "activo",
    "inactivo",
    "bloqueado",
  ]),
});

export const assignRoleSchema = z.strictObject({
  role_id: z.number()
    .int()
    .positive()
    .max(2147483647),
});
