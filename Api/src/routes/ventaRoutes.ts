
import { Router } from "express";

import { authenticate } from "../middlewares/authenticate.js";
import { requirePermission } from "../middlewares/requirePermission.js";

import {
  getVentas,
  getMySales,
  getVentaById,
  createVenta,
} from "../controllers/ventaController.js";

const router = Router();

router.use(authenticate);

// Consultar todas las ventas: administrador
router.get(
  "/",
  requirePermission("ventas.ver"),
  getVentas
);

// Consultar compras propias
router.get("/mis-compras", getMySales);

// Consultar una compra propia
router.get("/:id", getVentaById);

// Registrar compra desde el carrito
router.post("/", createVenta);

export default router;
