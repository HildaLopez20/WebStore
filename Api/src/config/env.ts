import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(3000),

  DATABASE_URL: z.string().min(1),

  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET debe tener al menos 32 caracteres"),

  CORS_ORIGINS: z.string().default(
    "http://localhost:5173"
  ),

  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(900000),

  RATE_LIMIT_MAX: z.coerce
    .number()
    .int()
    .positive()
    .default(100),

  TRUST_PROXY: z
    .enum(["none", "loopback"])
    .default("none"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Configuración de entorno inválida:");

  for (const issue of result.error.issues) {
    console.error(
      `- ${issue.path.join(".")}: ${issue.message}`
    );
  }

  throw new Error("No se pudo validar la configuración");
}

export const env = Object.freeze(result.data);

export type Env = typeof env;