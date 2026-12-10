
import bcrypt from "bcryptjs";

import { prisma } from "../lib/prisma.js";
import { rbacService } from "./rbacService.js";

interface ProfileInput {
  nombre?: string;
  apellido?: string;
  telefono?: string;
  direccion?: string;
}

export const userProfileService = {

  async getProfile(userId: number) {
    const user = await prisma.usuarios.findUnique({
      where: {
        id_usuario: userId,
      },

      select: {
        id_usuario: true,
        usuario: true,
        estado: true,
        creado_en: true,
        last_login_at: true,

        clientes: true,
        direcciones: true,
      },
    });

    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    const roles =
      await rbacService.getUserRoles(userId);

    const permissions =
      await rbacService.getUserPermissions(userId);

    return {
      ...user,
      roles,
      permissions,
    };
  },

  async updateProfile(
    userId: number,
    input: ProfileInput
  ) {
    return prisma.$transaction(async (tx) => {

      const user = await tx.usuarios.findUnique({
        where: {
          id_usuario: userId,
        },
      });

      if (!user?.identidad_cliente) {
        throw new Error("Cliente no encontrado");
      }

      const cliente = await tx.clientes.update({
        where: {
          identidad_cliente:
            user.identidad_cliente,
        },
        data: {
          ...input,
        },
      });

      await tx.usuarios.update({
        where: {
          id_usuario: userId,
        },
        data: {
          actualizado_en: new Date(),
        },
      });

      return cliente;
    });
  },

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await prisma.usuarios.findUnique({
      where: {
        id_usuario: userId,
      },
    });

    if (!user || user.estado !== "activo") {
      throw new Error("Usuario no disponible");
    }

    const passwordValid = await bcrypt.compare(
      currentPassword,
      user.contrasena
    );

    if (!passwordValid) {
      throw new Error("Contraseña actual incorrecta");
    }

    if (
      newPassword.length < 12 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      throw new Error("Nueva contraseña inválida");
    }

    const passwordHash = await bcrypt.hash(
      newPassword,
      12
    );

    await prisma.usuarios.update({
      where: {
        id_usuario: userId,
      },
      data: {
        contrasena: passwordHash,
        actualizado_en: new Date(),
      },
    });

    return {
      message: "Contraseña actualizada correctamente",
    };
  },
};
