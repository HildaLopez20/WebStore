
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { prisma } from "../lib/prisma.js";
import { rbacService } from "../services/rbacService.js";
import { userAuditService } from "../services/userAuditService.js";

import {
  registerCustomer,
  login,
} from "../services/authService.js";

import { registerSchema } from "../validators/registerSchema.js";
import { loginSchema } from "../validators/loginSchema.js";

// Registrar un nuevo cliente
export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Datos de registro inválidos",
        errors: result.error.issues,
      });
    }

    const user = await registerCustomer(result.data);

    // Consultar el identificador del usuario registrado
    const registeredUser = await prisma.usuarios.findUnique({
      where: {
        usuario: result.data.email,
      },
      select: {
        id_usuario: true,
      },
    });

    // Registrar evento de auditoría
   if (registeredUser) {
  userAuditService.recordRegister(
    registeredUser.id_usuario
  );
}

    return res.status(201).json({
      message: "Cliente registrado correctamente",
      user,
    });

  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "El correo ya está registrado",
      });
    }

    next(error);
  }
}

// Iniciar sesión
export async function loginUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Datos de inicio de sesión inválidos",
        errors: result.error.issues,
      });
    }

    const session = await login(result.data);

    if (!session) {
      return res.status(401).json({
        message: "Correo o contraseña incorrectos",
      });
    }

    // Registrar inicio de sesión en auditoría
    userAuditService.recordLogin(
  session.user.id
);

    return res.status(200).json({
      message: "Inicio de sesión exitoso",
      ...session,
    });

  } catch (error) {
    next(error);
  }
}

// Consultar usuario autenticado
export async function me(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const auth = res.locals.auth as
      | { userId: number }
      | undefined;

    if (!auth) {
      return res.status(401).json({
        message: "Autenticación requerida",
      });
    }

    const user = await prisma.usuarios.findUnique({
      where: {
        id_usuario: auth.userId,
      },
      select: {
        id_usuario: true,
        usuario: true,
        estado: true,
        clientes: true,
      },
    });

    if (!user || user.estado !== "activo") {
      return res.status(401).json({
        message: "Usuario no disponible",
      });
    }

    const roles = await rbacService.getUserRoles(
      auth.userId
    );

    const permissions =
      await rbacService.getUserPermissions(
        auth.userId
      );

    return res.status(200).json({
      success: true,
      data: {
        ...user,
        roles,
        permissions,
      },
    });

  } catch (error) {
    next(error);
  }
}
