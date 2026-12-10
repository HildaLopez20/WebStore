
import { prisma } from "../lib/prisma.js";

const userSelect = {
  id_usuario: true,
  usuario: true,
  estado: true,
  rol: true,
  creado_en: true,
  last_login_at: true,
  clientes: true,
  roles_usuario: {
    include: {
      roles: true,
    },
  },
} as const;

export const adminUserService = {

  async getAllUsers() {
    return prisma.usuarios.findMany({
      select: userSelect,
      orderBy: {
        id_usuario: "asc",
      },
    });
  },

  async getUserById(userId: number) {
    return prisma.usuarios.findUnique({
      where: {
        id_usuario: userId,
      },
      select: userSelect,
    });
  },

  async updateUserStatus(
    userId: number,
    estado: "activo" | "inactivo" | "bloqueado"
  ) {
    return prisma.usuarios.update({
      where: {
        id_usuario: userId,
      },
      data: {
        estado,
        actualizado_en: new Date(),
      },
      select: userSelect,
    });
  },

  async getRoles() {
    return prisma.roles.findMany({
      where: {
        estado: "activo",
      },
      include: {
        roles_permisos: {
          include: {
            permisos: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });
  },

  async getPermissions() {
    return prisma.permisos.findMany({
      orderBy: {
        id: "asc",
      },
    });
  },

  async assignRole(
    userId: number,
    roleId: number
  ) {
    return prisma.$transaction(async (tx) => {

      const user = await tx.usuarios.findUnique({
        where: {
          id_usuario: userId,
        },
      });

      if (!user) {
        throw new Error("Usuario no encontrado");
      }

      const role = await tx.roles.findFirst({
        where: {
          id: roleId,
          estado: "activo",
        },
      });

      if (!role) {
        throw new Error("Rol no disponible");
      }

      await tx.roles_usuario.deleteMany({
        where: {
          user_id: userId,
        },
      });

      await tx.roles_usuario.create({
        data: {
          user_id: userId,
          role_id: roleId,
        },
      });

      return tx.usuarios.update({
        where: {
          id_usuario: userId,
        },
        data: {
          rol: role.nombre,
          actualizado_en: new Date(),
        },
        select: userSelect,
      });
    });
  },
};

