
import type { RequestHandler } from "express";

import { metodoPagoService } from "../services/metodoPagoService.js";

import {
  createMetodoPagoSchema,
  updateMetodoPagoSchema,
} from "../validators/metodoPagoSchema.js";

function errorCode(error: unknown) {
  return typeof error === "object" &&
    error !== null &&
    "code" in error
    ? error.code
    : undefined;
}

export const getMetodosPago: RequestHandler =
  async (_req, res, next) => {
    try {
      const metodos =
        await metodoPagoService.getAll();

      res.json(metodos);
    } catch (error) {
      next(error);
    }
  };

export const getMetodoPagoById: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const metodo =
        await metodoPagoService.getById(id);

      if (!metodo) {
        res.status(404).json({
          message: "Método de pago no encontrado",
        });
        return;
      }

      res.json(metodo);
    } catch (error) {
      next(error);
    }
  };

export const createMetodoPago: RequestHandler =
  async (req, res, next) => {
    try {
      const result =
        createMetodoPagoSchema.safeParse(req.body);

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const metodo =
        await metodoPagoService.create(result.data);

      res.status(201).json({
        message: "Método de pago creado",
        metodo,
      });
    } catch (error) {
      next(error);
    }
  };

export const updateMetodoPago: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const result =
        updateMetodoPagoSchema.safeParse(req.body);

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const metodo =
        await metodoPagoService.update(
          id,
          result.data
        );

      res.json({
        message: "Método de pago actualizado",
        metodo,
      });
    } catch (error) {
      if (errorCode(error) === "P2025") {
        res.status(404).json({
          message: "Método de pago no encontrado",
        });
        return;
      }

      next(error);
    }
  };

export const deleteMetodoPago: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      await metodoPagoService.remove(id);

      res.json({
        message: "Método de pago eliminado",
      });
    } catch (error) {
      if (errorCode(error) === "P2025") {
        res.status(404).json({
          message: "Método de pago no encontrado",
        });
        return;
      }

      if (errorCode(error) === "P2003") {
        res.status(409).json({
          message: "El método está asociado a ventas",
        });
        return;
      }

      next(error);
    }
  };
