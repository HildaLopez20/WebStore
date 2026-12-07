import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import { verifyAccessToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";

export const authenticate: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AppError(
        "Token de autenticación requerido",
        401,
        "AUTH_TOKEN_REQUIRED"
      );
    }

    const match = /^Bearer (\S+)$/i.exec(authorization);

    if (!match) {
      throw new AppError(
        "Formato de autorización inválido",
        401,
        "AUTH_TOKEN_INVALID"
      );
    }

    let payload: ReturnType<typeof verifyAccessToken>;

    try {
      payload = verifyAccessToken(match[1]!);
    } catch {
      throw new AppError(
        "Token inválido o expirado",
        401,
        "AUTH_TOKEN_INVALID"
      );
    }

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !/^[1-9]\d*$/.test(payload.sub)
    ) {
      throw new AppError(
        "Token de autenticación inválido",
        401,
        "AUTH_TOKEN_INVALID"
      );
    }

    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId)) {
      throw new AppError(
        "Identificador de usuario inválido",
        401,
        "AUTH_TOKEN_INVALID"
      );
    }

    const user = await prisma.usuarios.findUnique({
      where: {
        id_usuario: userId,
      },
      select: {
        estado: true,
      },
    });

    if (!user || user.estado !== "activo") {
      throw new AppError(
        "Usuario inactivo o inexistente",
        401,
        "USER_NOT_AVAILABLE"
      );
    }

    res.locals.auth = { userId };
    res.locals.authenticatedUserId = userId;

    next();
  } catch (error) {
    next(error);
  }
};