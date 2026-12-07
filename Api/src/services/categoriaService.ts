
import { prisma } from "../lib/prisma.js";

interface CategoriaInput {
  nombre: string;
  descripcion?: string;
}

export const categoriaService = {

  async getAll() {
    return prisma.categorias.findMany({
      orderBy: {
        id_categoria: "asc",
      },
    });
  },

  async getById(id: number) {
    return prisma.categorias.findUnique({
      where: {
        id_categoria: id,
      },
      include: {
        productos: true,
      },
    });
  },

  async create(input: CategoriaInput) {
    return prisma.categorias.create({
      data: input,
    });
  },

  async update(
    id: number,
    input: Partial<CategoriaInput>
  ) {
    return prisma.categorias.update({
      where: {
        id_categoria: id,
      },
      data: input,
    });
  },

  async remove(id: number) {
    return prisma.categorias.delete({
      where: {
        id_categoria: id,
      },
    });
  },
};
