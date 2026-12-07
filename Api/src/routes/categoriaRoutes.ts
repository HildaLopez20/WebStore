
import { Router } from "express";

import {
  getCategorias,
  getCategoriaById,
  createCategoria,
  updateCategoria,
  deleteCategoria,
} from "../controllers/categoriaController.js";

import { authenticate } from "../middlewares/authenticate.js";

import { requirePermission } from "../middlewares/requirePermission.js";

const router = Router();

// Rutas públicas
router.get("/", getCategorias);
router.get("/:id", getCategoriaById);

// Rutas administrativas
router.post(
  "/",
  authenticate,
  requirePermission("categorias.crear"),
  createCategoria
);

router.put(
  "/:id",
  authenticate,
  requirePermission("categorias.editar"),
  updateCategoria
);

router.delete(
  "/:id",
  authenticate,
  requirePermission("categorias.eliminar"),
  deleteCategoria
);

export default router;
