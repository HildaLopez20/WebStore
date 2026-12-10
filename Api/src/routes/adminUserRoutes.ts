
import { Router } from "express";

import { authenticate } from "../middlewares/authenticate.js";
import { requirePermission } from "../middlewares/requirePermission.js";

import {
  getUsers,
  getUserById,
  updateUserStatus,
  getRoles,
  getPermissions,
  assignRole,
} from "../controllers/adminUserController.js";

const router = Router();

router.use(authenticate);

router.get(
  "/roles",
  requirePermission("roles.ver"),
  getRoles
);

router.get(
  "/permisos",
  requirePermission("roles.ver"),
  getPermissions
);

router.get(
  "/usuarios",
  requirePermission("usuarios.ver"),
  getUsers
);

router.get(
  "/usuarios/:id",
  requirePermission("usuarios.ver"),
  getUserById
);

router.put(
  "/usuarios/:id/estado",
  requirePermission("usuarios.editar"),
  updateUserStatus
);

router.put(
  "/usuarios/:id/rol",
  requirePermission("usuarios.roles"),
  assignRole
);

export default router;
