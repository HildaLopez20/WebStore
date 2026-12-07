
import { prisma } from "../lib/prisma.js";

interface ProductoInput {
  id_categoria: number;
  nombre: string;
  precio: number;
  stock: number;
}

export const productoService = {

  async getAll() {
    return prisma.productos.findMany({
      include: {
        categorias: true,
      },
      orderBy: {
        id_producto: "asc",
      },
    });
  },

  async getById(id: number) {
    return prisma.productos.findUnique({
      where: {
        id_producto: id,
      },
      include: {
        categorias: true,
      },
    });
  },

  async create(input: ProductoInput) {
    return prisma.productos.create({
      data: input,
      include: {
        categorias: true,
      },
    });
  },

  async update(
    id: number,
    input: Partial<ProductoInput>
  ) {
    return prisma.productos.update({
      where: {
        id_producto: id,
      },
      data: input,
      include: {
        categorias: true,
      },
    });
  },

  async remove(id: number) {
    return prisma.productos.delete({
      where: {
        id_producto: id,
      },
    });
  },
};
