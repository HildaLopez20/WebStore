
import type { RequestHandler } from "express";

import { categoriaService } from "../services/categoriaService.js";

import {
  createCategoriaSchema,
  updateCategoriaSchema,
} from "../validators/categoriaSchema.js";

function errorCode(error: unknown) {
  return typeof error === "object" &&
    error !== null &&
    "code" in error
    ? error.code
    : undefined;
}

export const getCategorias: RequestHandler =
  async (_req, res, next) => {
    try {
      const categorias = await categoriaService.getAll();

      res.json(categorias);
    } catch (error) {
      next(error);
    }
  };

export const getCategoriaById: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const categoria = await categoriaService.getById(id);

      if (!categoria) {
        res.status(404).json({
          message: "Categoría no encontrada",
        });
        return;
      }

      res.json(categoria);
    } catch (error) {
      next(error);
    }
  };

export const createCategoria: RequestHandler =
  async (req, res, next) => {
    try {
      const result = createCategoriaSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const categoria = await categoriaService.create(
        result.data
      );

      res.status(201).json({
        message: "Categoría creada correctamente",
        categoria,
      });
    } catch (error) {
      next(error);
    }
  };

export const updateCategoria: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      const result = updateCategoriaSchema.safeParse(
        req.body
      );

      if (!result.success) {
        res.status(400).json({
          message: "Datos inválidos",
          errors: result.error.issues,
        });
        return;
      }

      const categoria = await categoriaService.update(
        id,
        result.data
      );

      res.json({
        message: "Categoría actualizada correctamente",
        categoria,
      });
    } catch (error) {
      if (errorCode(error) === "P2025") {
        res.status(404).json({
          message: "Categoría no encontrada",
        });
        return;
      }

      next(error);
    }
  };

export const deleteCategoria: RequestHandler =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
          message: "ID inválido",
        });
        return;
      }

      await categoriaService.remove(id);

      res.json({
        message: "Categoría eliminada correctamente",
      });
    } catch (error) {
      if (errorCode(error) === "P2025") {
        res.status(404).json({
          message: "Categoría no encontrada",
        });
        return;
      }

      if (errorCode(error) === "P2003") {
        res.status(409).json({
          message:
            "No puedes eliminar una categoría con productos",
        });
        return;
      }

      next(error);
    }
  };
