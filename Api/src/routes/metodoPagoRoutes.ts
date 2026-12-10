
import { Router } from "express";

import { authenticate } from "../middlewares/authenticate.js";
import { requirePermission } from "../middlewares/requirePermission.js";

import {
  getMetodosPago,
  getMetodoPagoById,
  createMetodoPago,
  updateMetodoPago,
  deleteMetodoPago,
} from "../controllers/metodoPagoController.js";

const router = Router();

router.use(authenticate);

router.get("/", getMetodosPago);

router.get("/:id", getMetodoPagoById);

router.post(
  "/",
  requirePermission("metodos_pago.crear"),
  createMetodoPago
);

router.put(
  "/:id",
  requirePermission("metodos_pago.editar"),
  updateMetodoPago
);

router.delete(
  "/:id",
  requirePermission("metodos_pago.eliminar"),
  deleteMetodoPago
);

export default router;
