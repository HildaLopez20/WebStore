
import { Router } from "express";

import {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto,
} from "../controllers/productoController.js";

import { authenticate } from "../middlewares/authenticate.js";

import { requirePermission } from "../middlewares/requirePermission.js";

const router = Router();

// Rutas públicas
router.get("/", getProductos);
router.get("/:id", getProductoById);

// Rutas administrativas
router.post(
  "/",
  authenticate,
  requirePermission("productos.crear"),
  createProducto
);

router.put(
  "/:id",
  authenticate,
  requirePermission("productos.editar"),
  updateProducto
);

router.delete(
  "/:id",
  authenticate,
  requirePermission("productos.eliminar"),
  deleteProducto
);

export default router;
