
import { prisma } from "../lib/prisma.js";

export const carritoService = {

  async getCarrito(userId: number) {
    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario: userId },
    });

    if (!usuario?.identidad_cliente) {
      throw new Error("Cliente no encontrado");
    }

    const carrito = await prisma.carrito.findFirst({
      where: {
        id_cliente: usuario.identidad_cliente,
      },
      include: {
        detalle_carrito: {
          include: {
            productos: true,
          },
        },
      },
    });

    const detalles = carrito?.detalle_carrito ?? [];

    const total = detalles.reduce((sum, item) => {
      return sum +
        Number(item.productos?.precio ?? 0) *
        (item.cantidad ?? 0);
    }, 0);

    return {
      id_carrito: carrito?.id_carrito ?? null,
      productos: detalles,
      total,
    };
  },

  async agregarProducto(
    userId: number,
    idProducto: number,
    cantidad: number
  ) {
    return prisma.$transaction(async (tx) => {

      const usuario = await tx.usuarios.findUnique({
        where: { id_usuario: userId },
      });

      if (!usuario?.identidad_cliente) {
        throw new Error("Cliente no encontrado");
      }

      const producto = await tx.productos.findUnique({
        where: { id_producto: idProducto },
      });

      if (!producto) {
        throw new Error("Producto no encontrado");
      }

      let carrito = await tx.carrito.findFirst({
        where: {
          id_cliente: usuario.identidad_cliente,
        },
      });

      if (!carrito) {
        carrito = await tx.carrito.create({
          data: {
            id_cliente: usuario.identidad_cliente,
          },
        });
      }

      const detalle = await tx.detalle_carrito.findFirst({
        where: {
          id_carrito: carrito.id_carrito,
          id_producto: idProducto,
        },
      });

      const nuevaCantidad =
        (detalle?.cantidad ?? 0) + cantidad;

      if (nuevaCantidad > (producto.stock ?? 0)) {
        throw new Error("Stock insuficiente");
      }

      if (detalle) {
        return tx.detalle_carrito.update({
          where: {
            id_detalle_carrito:
              detalle.id_detalle_carrito,
          },
          data: {
            cantidad: nuevaCantidad,
          },
        });
      }

      return tx.detalle_carrito.create({
        data: {
          id_carrito: carrito.id_carrito,
          id_producto: idProducto,
          cantidad,
        },
      });
    });
  },

  async actualizarCantidad(
    userId: number,
    idDetalle: number,
    cantidad: number
  ) {
    return prisma.$transaction(async (tx) => {

      const detalle = await tx.detalle_carrito.findFirst({
        where: {
          id_detalle_carrito: idDetalle,
          carrito: {
            clientes: {
              usuarios: {
                some: { id_usuario: userId },
              },
            },
          },
        },
        include: {
          productos: true,
        },
      });

      if (!detalle) {
        throw new Error("Producto no encontrado en el carrito");
      }

      if (cantidad > (detalle.productos?.stock ?? 0)) {
        throw new Error("Stock insuficiente");
      }

      return tx.detalle_carrito.update({
        where: {
          id_detalle_carrito: idDetalle,
        },
        data: {
          cantidad,
        },
      });
    });
  },

  async eliminarProducto(
    userId: number,
    idDetalle: number
  ) {
    return prisma.detalle_carrito.deleteMany({
      where: {
        id_detalle_carrito: idDetalle,
        carrito: {
          clientes: {
            usuarios: {
              some: { id_usuario: userId },
            },
          },
        },
      },
    });
  },
};
