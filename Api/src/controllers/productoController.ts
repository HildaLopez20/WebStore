
import type { RequestHandler } from "express";

import { productoService } from "../services/productoService.js";

import {
  createProductoSchema,
  updateProductoSchema,
} from "../validators/productoSchema.js";

function errorCode(error: unknown) {
  return typeof error === "object" &&
    error !== null &&
    "code" in error
    ? error.code
    : undefined;
}

export const getProductos: RequestHandler =
  async (_req, res, next) => {
    try {
      const productos = await productoService.getAll();
      res.json(productos);
    } catch (error) {
      next(error);
    }
  };

export const getProductoById: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const producto = await productoService.getById(id);

      if (!producto) {
        res.status(404).json({
          message: "Producto no encontrado",
        });
        return;
      }

      res.json(producto);
    } catch (error) {
      next(error);
    }
  };

export const createProducto: RequestHandler =
  async (req, res, next) => {
    try {
      const result = createProductoSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const producto = await productoService.create(
        result.data
      );

      res.status(201).json({
        message: "Producto creado correctamente",
        producto,
      });
    } catch (error) {
      if (errorCode(error) === "P2003") {
        res.status(400).json({
          message: "La categoría no existe",
        });
        return;
      }

      next(error);
    }
  };

export const updateProducto: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const result = updateProductoSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const producto = await productoService.update(
        id,
        result.data
      );

      res.json({
        message: "Producto actualizado correctamente",
        producto,
      });
    } catch (error) {
      if (errorCode(error) === "P2025") {
        res.status(404).json({
          message: "Producto no encontrado",
        });
        return;
      }

      if (errorCode(error) === "P2003") {
        res.status(400).json({
          message: "La categoría no existe",
        });
        return;
      }

      next(error);
    }
  };

export const deleteProducto: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      await productoService.remove(id);

      res.json({
        message: "Producto eliminado correctamente",
      });
    } catch (error) {
      if (errorCode(error) === "P2025") {
        res.status(404).json({
          message: "Producto no encontrado",
        });
        return;
      }

      if (errorCode(error) === "P2003") {
        res.status(409).json({
          message:
            "El producto está relacionado con carritos o ventas",
        });
        return;
      }

      next(error);
    }
  };
