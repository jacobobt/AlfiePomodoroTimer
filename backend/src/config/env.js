import dotenv from "dotenv";

dotenv.config();

function readRequired(name) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Falta la variable de entorno obligatoria ${name}.`);
  }

  return value;
}

function readOptional(name, defaultValue) {
  return process.env[name]?.trim() || defaultValue;
}

// Centralizar process.env evita repartir la configuración por todo el backend.
export const env = Object.freeze({
  port: Number(readOptional("PORT", "4000")),
  nodeEnv: readOptional("NODE_ENV", "development"),
  corsOrigins: readOptional(
    "CORS_ORIGINS",
    "http://localhost:4173,http://127.0.0.1:4173",
  ).split(",").map((origin) => origin.trim()),
  mongoUri: readRequired("MONGO_URI"),
  mongoDbName: readRequired("MONGO_DB_NAME"),
  jwtSecret: readRequired("JWT_SECRET"),
  jwtExpiresIn: readOptional("JWT_EXPIRES_IN", "7d"),
});
