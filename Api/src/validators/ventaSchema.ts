import { z } from "zod";

export const createVentaSchema = z.strictObject({
  id_direccion: z.number().int().positive().max(2147483647),

  id_metodo_pago: z.number()
    .int()
    .positive()
    .max(2147483647),
});