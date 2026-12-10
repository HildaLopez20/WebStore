
import { prisma } from "../lib/prisma.js";

interface MetodoPagoInput {
  nombre_metodo: string;
  descripcion?: string;
}

export const metodoPagoService = {

  async getAll() {
    return prisma.metodos_pago.findMany({
      include: {
        detalle_metodo_pago: true,
      },
      orderBy: {
        id_metodo_pago: "asc",
      },
    });
  },

  async getById(id: number) {
    return prisma.metodos_pago.findUnique({
      where: {
        id_metodo_pago: id,
      },
      include: {
        detalle_metodo_pago: true,
      },
    });
  },

  async create(input: MetodoPagoInput) {
    return prisma.metodos_pago.create({
      data: {
        nombre_metodo: input.nombre_metodo,

        detalle_metodo_pago: input.descripcion
          ? {
              create: {
                descripcion: input.descripcion,
              },
            }
          : undefined,
      },
      include: {
        detalle_metodo_pago: true,
      },
    });
  },

  async update(
    id: number,
    input: Partial<MetodoPagoInput>
  ) {
    return prisma.$transaction(async (tx) => {

      await tx.metodos_pago.update({
        where: {
          id_metodo_pago: id,
        },
        data: {
          nombre_metodo: input.nombre_metodo,
        },
      });

      if (input.descripcion !== undefined) {
        await tx.detalle_metodo_pago.deleteMany({
          where: {
            id_metodo_pago: id,
          },
        });

        await tx.detalle_metodo_pago.create({
          data: {
            id_metodo_pago: id,
            descripcion: input.descripcion,
          },
        });
      }

      return tx.metodos_pago.findUnique({
        where: {
          id_metodo_pago: id,
        },
        include: {
          detalle_metodo_pago: true,
        },
      });
    });
  },

  async remove(id: number) {
    return prisma.$transaction(async (tx) => {

      await tx.detalle_metodo_pago.deleteMany({
        where: {
          id_metodo_pago: id,
        },
      });

      return tx.metodos_pago.delete({
        where: {
          id_metodo_pago: id,
        },
      });
    });
  },
};
