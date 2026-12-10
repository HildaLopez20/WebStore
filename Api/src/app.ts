
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { requestLogger } from "./middlewares/requestLogger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFoundHandler } from "./middlewares/notFoundhandler.js";
import { apiRateLimiter } from "./middlewares/rateLimiter.js";

import { corsOptions } from "./config/cors.js";
import { env } from "./config/env.js";

// Importación de rutas
import authRoutes from "./routes/authRoutes.js";
import productoRoutes from "./routes/productoRoutes.js";
import categoriaRoutes from "./routes/categoriaRoutes.js";
import carritoRoutes from "./routes/carritoRoutes.js";
import userProfileRoutes from "./routes/userProfileRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import adminUserRoutes from "./routes/adminUserRoutes.js";
import metodoPagoRoutes from "./routes/metodoPagoRoutes.js";
import ventaRoutes from "./routes/ventaRoutes.js";

const app = express();

// Configuración del proxy
app.set(
  "trust proxy",
  env.TRUST_PROXY === "loopback"
    ? "loopback"
    : false
);

// Middlewares de seguridad
app.use(helmet());
app.use(cors(corsOptions));
app.use(requestLogger);
app.use(apiRateLimiter);

app.use(
  express.json({
    limit: "1mb",
  })
);

// Estado del servidor
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "webstore-api",
    timeStamp: new Date().toISOString(),
  });
});

// Diagnóstico en desarrollo
if (process.env.NODE_ENV === "development") {
  app.get("/debug/ip", (req, res) => {
    res.json({
      ip: req.ip,
      ips: req.ips,
    });
  });
}

// Rutas de autenticación
app.use("/api/auth", authRoutes);

// Rutas de productos
app.use("/api/productos", productoRoutes);

// Rutas de categorías
app.use("/api/categorias", categoriaRoutes);

// Rutas del carrito
app.use("/api/carrito", carritoRoutes);

// Rutas del perfil
app.use("/api/perfil", userProfileRoutes);

// Rutas de direcciones
app.use("/api/direcciones", addressRoutes);

// Rutas administrativas
app.use("/api/admin", adminUserRoutes);

// Rutas de métodos de pago
app.use("/api/metodos-pago", metodoPagoRoutes);

// Rutas de ventas
app.use("/api/ventas", ventaRoutes);

// Manejo de rutas inexistentes
app.use(notFoundHandler);

// Manejo de errores
app.use(errorHandler);

export default app;
