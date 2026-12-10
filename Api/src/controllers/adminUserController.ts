
import type { RequestHandler } from "express";

import { adminUserService } from "../services/adminUserService.js";
import { userAuditService } from "../services/userAuditService.js";

import {
  updateUserStatusSchema,
  assignRoleSchema,
} from "../validators/adminUserSchema.js";

function errorCode(error: unknown) {
  return typeof error === "object" &&
    error !== null &&
    "code" in error
    ? error.code
    : undefined;
}

export const getUsers: RequestHandler =
  async (_req, res, next) => {
    try {
      const users =
        await adminUserService.getAllUsers();

      res.json(users);
    } catch (error) {
      next(error);
    }
  };

export const getUserById: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const user =
        await adminUserService.getUserById(id);

      if (!user) {
        res.status(404).json({
          message: "Usuario no encontrado",
        });
        return;
      }

      res.json(user);
    } catch (error) {
      next(error);
    }
  };

export const updateUserStatus: RequestHandler =
  async (req, res, next) => {
    try {
      const adminId = res.locals.auth.userId;
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      if (adminId === id) {
        res.status(403).json({
          message:
            "No puedes modificar el estado de tu propia cuenta",
        });
        return;
      }

      const result =
        updateUserStatusSchema.safeParse(req.body);

      if (!result.success) {
        res.status(400).json({
          message: "Estado inválido",
          errors: result.error.issues,
        });
        return;
      }

      const user =
        await adminUserService.updateUserStatus(
          id,
          result.data.estado
        );

      await userAuditService.recordStatusChange(
        adminId,
        id
      );

      res.json({
        message: "Estado actualizado correctamente",
        user,
      });
    } catch (error) {
      if (errorCode(error) === "P2025") {
        res.status(404).json({
          message: "Usuario no encontrado",
        });
        return;
      }

      next(error);
    }
  };

export const getRoles: RequestHandler =
  async (_req, res, next) => {
    try {
      const roles =
        await adminUserService.getRoles();

      res.json(roles);
    } catch (error) {
      next(error);
    }
  };

export const getPermissions: RequestHandler =
  async (_req, res, next) => {
    try {
      const permissions =
        await adminUserService.getPermissions();

      res.json(permissions);
    } catch (error) {
      next(error);
    }
  };

export const assignRole: RequestHandler =
  async (req, res, next) => {
    try {
      const adminId = res.locals.auth.userId;
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      if (adminId === id) {
        res.status(403).json({
          message: "No puedes cambiar tu propio rol",
        });
        return;
      }

      const result =
        assignRoleSchema.safeParse(req.body);

      if (!result.success) {
        res.status(400).json({
          message: "Rol inválido",
          errors: result.error.issues,
        });
        return;
      }

      const user =
        await adminUserService.assignRole(
          id,
          result.data.role_id
        );

      await userAuditService.record({
        userId: adminId,
        targetUserId: id,
        action: "ROLE_CHANGE",
      });

      res.json({
        message: "Rol asignado correctamente",
        user,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        [
          "Usuario no encontrado",
          "Rol no disponible",
        ].includes(error.message)
      ) {
        res.status(404).json({
          message: error.message,
        });
        return;
      }

      next(error);
    }
  };
