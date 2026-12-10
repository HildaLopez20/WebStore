import type { RequestHandler } from "express";

import { ventaService } from "../services/ventaService.js";
import { createVentaSchema } from "../validators/ventaSchema.js";

export const getVentas: RequestHandler =
  async (_req, res, next) => {
    try {
      const ventas = await ventaService.getAll();

      res.json(ventas);
    } catch (error) {
      next(error);
    }
  };

export const getMySales: RequestHandler =
  async (_req, res, next) => {
    try {
      const userId = res.locals.auth.userId;

      const ventas =
        await ventaService.getMySales(userId);

      res.json(ventas);
    } catch (error) {
      next(error);
    }
  };

export const getVentaById: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const venta =
        await ventaService.getById(userId, id);

      if (!venta) {
        res.status(404).json({
          message: "Venta no encontrada",
        });
        return;
      }

      res.json(venta);
    } catch (error) {
      next(error);
    }
  };

export const createVenta: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.auth.userId;

      const result =
        createVentaSchema.safeParse(req.body);

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const venta = await ventaService.create(
        userId,
        result.data.id_metodo_pago,
        result.data.id_direccion
      );

      res.status(201).json({
        message: "Venta registrada correctamente",
        venta,
      });
    } catch (error) {

      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2034"
      ) {
        res.status(409).json({
          message:
            "El carrito o inventario cambió. Intenta nuevamente",
        });
        return;
      }

      if (error instanceof Error) {

        if (
          error.message === "Dirección de envío no encontrada" ||
          error.message === "Cliente no disponible" ||
          error.message === "Método de pago no encontrado"
        ) {
          res.status(404).json({
            message: error.message,
          });
          return;
        }

        if (
          error.message === "El carrito está vacío" ||
          error.message === "Producto inválido en carrito" ||
          error.message === "El total supera el límite permitido" ||
          error.message.startsWith("Stock insuficiente")
        ) {
          res.status(409).json({
            message: error.message,
          });
          return;
        }
      }

      next(error);
    }
  };