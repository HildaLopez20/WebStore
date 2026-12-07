
import { Router } from "express";

import {
  getCarrito,
  agregarProducto,
  actualizarCantidad,
  eliminarProducto,
} from "../controllers/carritoController.js";

import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

router.use(authenticate);

router.get("/", getCarrito);
router.post("/", agregarProducto);
router.put("/:id", actualizarCantidad);
router.delete("/:id", eliminarProducto);

export default router;
