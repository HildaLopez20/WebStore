import { prisma } from "../lib/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";

export const ventaService = {

  async getAll() {
    return prisma.ventas.findMany({
      include: {
        clientes: true,
        metodos_pago: true,
        detalle_ventas: {
          include: {
            productos: true,
          },
        },
      },
      orderBy: {
        id_venta: "desc",
      },
    });
  },

  async getMySales(userId: number) {
    return prisma.ventas.findMany({
      where: {
        clientes: {
          usuarios: {
            some: {
              id_usuario: userId,
            },
          },
        },
      },
      include: {
        metodos_pago: true,
        detalle_ventas: {
          include: {
            productos: true,
          },
        },
      },
      orderBy: {
        id_venta: "desc",
      },
    });
  },

  async getById(
    userId: number,
    ventaId: number
  ) {
    return prisma.ventas.findFirst({
      where: {
        id_venta: ventaId,
        clientes: {
          usuarios: {
            some: {
              id_usuario: userId,
            },
          },
        },
      },
      include: {
        metodos_pago: true,
        detalle_ventas: {
          include: {
            productos: true,
          },
        },
      },
    });
  },

  async create(
    userId: number,
    metodoPagoId: number,
    direccionId: number
  ) {
    return prisma.$transaction(async (tx) => {

      const user = await tx.usuarios.findUnique({
        where: {
          id_usuario: userId,
        },
      });

      if (
        !user?.identidad_cliente ||
        user.estado !== "activo"
      ) {
        throw new Error("Cliente no disponible");
      }

      const direccion = await tx.direcciones.findFirst({
        where: {
          id: direccionId,
          user_id: userId,
          tipo: "envío",
        },
      });

      if (!direccion) {
        throw new Error("Dirección de envío no encontrada");
      }

      const direccionEnvio = [
        direccion.nombre_destinatario,
        direccion.telefono,
        direccion.linea_direccion1,
        direccion.linea_direccion2,
        direccion.ciudad,
        direccion.estado,
        direccion.pais,
        direccion.codigo_postal,
      ].filter(Boolean).join(", ");

      const metodo = await tx.metodos_pago.findUnique({
        where: {
          id_metodo_pago: metodoPagoId,
        },
      });

      if (!metodo) {
        throw new Error("Método de pago no encontrado");
      }

      const carrito = await tx.carrito.findFirst({
        where: {
          id_cliente: user.identidad_cliente,
        },
        orderBy: {
          id_carrito: "asc",
        },
        include: {
          detalle_carrito: {
            include: {
              productos: true,
            },
          },
        },
      });

      if (
        !carrito ||
        carrito.detalle_carrito.length === 0
      ) {
        throw new Error("El carrito está vacío");
      }

      let total = new Prisma.Decimal(0);

      const detalles = [];

      for (const item of carrito.detalle_carrito) {

        const producto = item.productos;
        const cantidad = item.cantidad;

        if (
          !producto ||
          producto.precio === null ||
          producto.precio.lte(0) ||
          cantidad === null ||
          !Number.isInteger(cantidad) ||
          cantidad <= 0
        ) {
          throw new Error("Producto inválido en carrito");
        }

        const actualizado =
          await tx.productos.updateMany({
            where: {
              id_producto: producto.id_producto,
              stock: {
                gte: cantidad,
              },
            },
            data: {
              stock: {
                decrement: cantidad,
              },
            },
          });

        if (actualizado.count === 0) {
          throw new Error(
            `Stock insuficiente: ${producto.nombre}`
          );
        }

        const precio = producto.precio;
        const subtotal = precio.mul(cantidad);

        total = total.plus(subtotal);

        detalles.push({
          id_producto: producto.id_producto,
          cantidad,
          precio_unitario: precio,
          subtotal,
        });
      }

      if (total.gt("9999999999.99")) {
        throw new Error("El total supera el límite permitido");
      }

      const venta = await tx.ventas.create({
        data: {
          id_cliente: user.identidad_cliente,
          id_metodo_pago: metodoPagoId,
          direccion_envio: direccionEnvio,
          total,

          detalle_ventas: {
            create: detalles,
          },
        },

        include: {
          metodos_pago: true,
          detalle_ventas: {
            include: {
              productos: true,
            },
          },
        },
      });

      await tx.detalle_carrito.deleteMany({
        where: {
          id_carrito: carrito.id_carrito,
        },
      });

      return venta;

    }, {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
    });
  },
};