
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";

interface AddressInput {
  tipo?: "envío" | "facturación";
  nombre_destinatario: string;
  telefono?: string;
  pais: string;
  estado?: string;
  ciudad: string;
  linea_direccion1: string;
  linea_direccion2?: string;
  codigo_postal?: string;
  is_default?: boolean;
}

export const addressService = {

  // Consultar todas las direcciones del usuario
  async getAddresses(userId: number) {
    return prisma.direcciones.findMany({
      where: {
        user_id: userId,
      },
      orderBy: {
        id: "asc",
      },
    });
  },

  // Consultar una dirección específica
  async getAddressById(
    userId: number,
    addressId: number
  ) {
    return prisma.direcciones.findFirst({
      where: {
        id: addressId,
        user_id: userId,
      },
    });
  },

  // Registrar una dirección
  async createAddress(
    userId: number,
    input: AddressInput
  ) {
    return prisma.$transaction(async (tx) => {

      const tipo = input.tipo ?? "envío";
      const isDefault = input.is_default ?? false;

      if (isDefault) {
        await tx.direcciones.updateMany({
          where: {
            user_id: userId,
            tipo,
            is_default: true,
          },
          data: {
            is_default: false,
            actualizado_en: new Date(),
          },
        });
      }

      return tx.direcciones.create({
        data: {
          ...input,
          user_id: userId,
          tipo,
          is_default: isDefault,
        },
      });

    }, {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
    });
  },

  // Actualizar una dirección
  async updateAddress(
    userId: number,
    addressId: number,
    input: Partial<AddressInput>
  ) {
    return prisma.$transaction(async (tx) => {

      const address = await tx.direcciones.findFirst({
        where: {
          id: addressId,
          user_id: userId,
        },
      });

      if (!address) {
        throw new Error("Dirección no encontrada");
      }

      const tipo = input.tipo ?? address.tipo;

      const isDefault =
        input.is_default ?? address.is_default;

      if (isDefault) {
        await tx.direcciones.updateMany({
          where: {
            user_id: userId,
            tipo,
            is_default: true,
            id: {
              not: addressId,
            },
          },
          data: {
            is_default: false,
            actualizado_en: new Date(),
          },
        });
      }

      return tx.direcciones.update({
        where: {
          id: addressId,
          user_id: userId,
        },
        data: {
          ...input,
          tipo,
          is_default: isDefault,
          actualizado_en: new Date(),
        },
      });

    }, {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
    });
  },

  // Eliminar una dirección
  async deleteAddress(
    userId: number,
    addressId: number
  ) {
    return prisma.direcciones.deleteMany({
      where: {
        id: addressId,
        user_id: userId,
      },
    });
  },
};
