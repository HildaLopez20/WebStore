import type { RequestHandler } from "express";

import { userProfileService } from "../services/userProfileService.js";
import { userAuditService } from "../services/userAuditService.js";

import {
  updateProfileSchema,
  changePasswordSchema,
} from "../validators/userProfileSchema.js";

export const getProfile: RequestHandler =
  async (_req, res, next) => {
    try {
      const userId = res.locals.auth.userId;

      const profile =
        await userProfileService.getProfile(userId);

      res.json(profile);
    } catch (error) {
      next(error);
    }
  };

export const updateProfile: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;

      const result = updateProfileSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const profile =
        await userProfileService.updateProfile(
          userId,
          result.data
        );

      await userAuditService.recordProfileUpdate(
        userId
      );

      res.json({
        message: "Perfil actualizado correctamente",
        profile,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "Cliente no encontrado"
      ) {
        res.status(404).json({
          message: error.message,
        });
        return;
      }

      next(error);
    }
  };

export const changePassword: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;

      const result = changePasswordSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const response =
        await userProfileService.changePassword(
          userId,
          result.data.currentPassword,
          result.data.newPassword
        );

      await userAuditService.recordPasswordChange(
        userId
      );

      res.json(response);
    } catch (error) {
      if (
        error instanceof Error &&
        [
          "Contraseña actual incorrecta",
          "Nueva contraseña inválida",
        ].includes(error.message)
      ) {
        res.status(400).json({
          message: error.message,
        });
        return;
      }

      next(error);
    }
  };