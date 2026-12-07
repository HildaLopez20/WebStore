
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { carritoService } from "../services/carritoService.js";

function responderError(
  error: unknown,
  res: Response,
  next: NextFunction
) {
  if (error instanceof Error) {
    if (
      error.message === "Cliente no encontrado" ||
      error.message === "Producto no encontrado" ||
      error.message === "Producto no encontrado en el carrito"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (error.message === "Stock insuficiente") {
      return res.status(409).json({
        message: error.message,
      });
    }
  }

  next(error);
}

export async function getCarrito(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = res.locals.auth.userId;

    const carrito =
      await carritoService.getCarrito(userId);

    return res.status(200).json(carrito);
  } catch (error) {
    responderError(error, res, next);
  }
}

export async function agregarProducto(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = res.locals.auth.userId;

    const { id_producto, cantidad } = req.body;

    if (
      !Number.isSafeInteger(id_producto) ||
      id_producto <= 0 ||
      !Number.isSafeInteger(cantidad) ||
      cantidad <= 0
    ) {
      return res.status(400).json({
        message: "Producto o cantidad inválidos",
      });
    }

    const detalle = await carritoService.agregarProducto(
      userId,
      id_producto,
      cantidad
    );

    return res.status(201).json({
      message: "Producto agregado al carrito",
      detalle,
    });
  } catch (error) {
    responderError(error, res, next);
  }
}

export async function actualizarCantidad(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = res.locals.auth.userId;
    const id = Number(req.params.id);
    const { cantidad } = req.body;

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !Number.isSafeInteger(cantidad) ||
      cantidad <= 0
    ) {
      return res.status(400).json({
        message: "Identificador o cantidad inválidos",
      });
    }

    const detalle =
      await carritoService.actualizarCantidad(
        userId,
        id,
        cantidad
      );

    return res.status(200).json({
      message: "Cantidad actualizada",
      detalle,
    });
  } catch (error) {
    responderError(error, res, next);
  }
}

export async function eliminarProducto(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = res.locals.auth.userId;
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Identificador inválido",
      });
    }

    const resultado =
      await carritoService.eliminarProducto(userId, id);

    if (resultado.count === 0) {
      return res.status(404).json({
        message: "Producto no encontrado en el carrito",
      });
    }

    return res.status(200).json({
      message: "Producto eliminado del carrito",
    });
  } catch (error) {
    responderError(error, res, next);
  }
}
