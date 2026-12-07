import express from "express";
import cors from "cors";
import helmet from "helmet";

import { requestLogger } from "./middlewares/requestLogger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFoundHandler } from "./middlewares/notFoundhandler.js";
import { apiRateLimiter } from "./middlewares/rateLimiter.js";

import { corsOptions } from "./config/cors.js";
import { env } from "./config/env.js";

import authRoutes from "./routes/authRoutes.js";
import productoRoutes from "./routes/productoRoutes.js";
import categoriaRoutes from "./routes/categoriaRoutes.js";
import carritoRoutes from "./routes/carritoRoutes.js";

const app = express();

app.set(
  "trust proxy",
  env.TRUST_PROXY === "loopback"
    ? "loopback"
    : false
);

app.use(helmet());
app.use(cors(corsOptions));
app.use(requestLogger);
app.use(apiRateLimiter);

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "webstore-api",
    timeStamp: new Date().toISOString(),
  });
});

if (process.env.NODE_ENV === "development") {
  app.get("/debug/ip", (req, res) => {
    res.json({
      ip: req.ip,
      ips: req.ips,
    });
  });
}

app.use("/api/auth", authRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/categorias", categoriaRoutes);
app.use("/api/carrito", carritoRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;