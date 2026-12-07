
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import type { RegisterInput } from "../validators/registerSchema.js";
import type { LoginInput } from "../validators/loginSchema.js";
import {
    signAccessToken,
    ACCESS_TOKEN_EXPIRES_IN,
} from "../lib/jwt.js";

const dummyHash = bcrypt.hashSync("dummy-password", 12);

// REGISTRO DE CLIENTES

export async function registerCustomer(input: RegisterInput) {
    const passwordHash = await bcrypt.hash(input.password, 12);

    return prisma.$transaction(async (tx) => {

        const customerRole = await tx.roles.findUnique({
            where: {
                nombre: "cliente",
            },
            select: {
                id: true,
                estado: true,
            },
        });

        if (!customerRole || customerRole.estado !== "activo") {
            throw new Error("El rol cliente no está disponible");
        }

        const cliente = await tx.clientes.create({
            data: {
                nombre: input.first_name,
                apellido: input.last_name,
                email: input.email,
                telefono: input.phone ?? null,
            },
        });

        const user = await tx.usuarios.create({
            data: {
                identidad_cliente: cliente.identidad_cliente,
                usuario: input.email,
                contrasena: passwordHash,
                rol: "cliente",
                estado: "activo",
            },

            select: {
                id_usuario: true,
                usuario: true,
                estado: true,
                creado_en: true,
            },
        });

        await tx.roles_usuario.create({
            data: {
                user_id: user.id_usuario,
                role_id: customerRole.id,
            },
        });

        return {
            ...user,
            first_name: cliente.nombre,
            last_name: cliente.apellido,
            email: cliente.email,
            role: "cliente",
        };
    });
}

// INICIO DE SESION

export async function login(input: LoginInput) {

    const user = await prisma.usuarios.findUnique({
        where: {
            usuario: input.email,
        },
        include: {
            clientes: true,
            roles_usuario: {
                include: {
                    roles: true,
                },
            },
        },
    });

    const passwordValid = await bcrypt.compare(
        input.password,
        user?.contrasena ?? dummyHash
    );

    if (
        !user ||
        !passwordValid ||
        user.estado !== "activo"
    ) {
        return null;
    }

    await prisma.usuarios.update({
        where: {
            id_usuario: user.id_usuario,
        },
        data: {
            last_login_at: new Date(),
            actualizado_en: new Date(),
        },
    });

    const accessToken = signAccessToken(user.id_usuario);

    const roles = user.roles_usuario
        .filter((item) => item.roles.estado === "activo")
        .map((item) => item.roles.nombre);

    return {
        accessToken,
        tokenType: "Bearer",
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,

        user: {
            id: user.id_usuario,
            usuario: user.usuario,
            first_name: user.clientes?.nombre ?? null,
            last_name: user.clientes?.apellido ?? null,
            email: user.clientes?.email ?? null,
            roles,
        },
    };
}
