import { getDatabaseStatus } from "../config/db.js";
import bcrypt from "bcryptjs";
import { GraphQLError } from "graphql";

import { createToken, requireUser } from "../auth/auth.js";
import { Usuario } from "../models/Usuario.js";
import { studyResolvers } from "./studyResolvers.js";

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    throw new GraphQLError("La contraseña debe tener entre 8 y 72 caracteres.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
}

export const resolvers = {
  Usuario: {
    id: (usuario) => usuario._id.toString(),
  },
  Query: {
    status: () => ({
      service: "Alfie Backend",
      status: "ok",
      database: getDatabaseStatus(),
    }),
    miUsuario: (parent, args, context) => requireUser(context.usuario),
    ...studyResolvers.Query,
  },
  Mutation: {
    registrarUsuario: async (parent, { datos }) => {
      validatePassword(datos.password);
      const email = normalizeEmail(datos.email);
      const existingUser = await Usuario.findOne({ email });

      if (existingUser) {
        throw new GraphQLError("Ya existe una cuenta con ese email.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const passwordHash = await bcrypt.hash(datos.password, 12);

      try {
        const usuario = await Usuario.create({
          nombre: datos.nombre,
          email,
          passwordHash,
        });

        return { token: createToken(usuario), usuario };
      } catch (error) {
        if (error.code === 11000) {
          throw new GraphQLError("Ya existe una cuenta con ese email.", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }
        throw error;
      }
    },
    iniciarSesion: async (parent, { email, password }) => {
      const usuario = await Usuario.findOne({ email: normalizeEmail(email) }).select("+passwordHash");
      const validPassword = usuario && await bcrypt.compare(password, usuario.passwordHash);

      // El mismo mensaje para email y contraseña evita revelar qué cuentas existen.
      if (!validPassword) {
        throw new GraphQLError("Email o contraseña incorrectos.", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }

      return { token: createToken(usuario), usuario };
    },
    ...studyResolvers.Mutation,
  },
};
