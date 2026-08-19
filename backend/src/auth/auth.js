import jwt from "jsonwebtoken";
import { GraphQLError } from "graphql";

import { env } from "../config/env.js";
import { Usuario } from "../models/Usuario.js";

export function createToken(usuario) {
  // sub (subject) es el identificador estándar del propietario del token.
  return jwt.sign(
    { sub: usuario._id.toString(), email: usuario.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

export async function getUserFromRequest(request) {
  const authorization = request.headers.authorization || "";
  const [type, token] = authorization.split(" ");

  if (type !== "Bearer" || !token) return null;

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return await Usuario.findById(payload.sub);
  } catch {
    return null;
  }
}

export function requireUser(usuario) {
  if (!usuario) {
    throw new GraphQLError("Debes iniciar sesión para realizar esta operación.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  return usuario;
}

