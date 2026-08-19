import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectToMongo() {
  // Mongoose abre y mantiene el grupo de conexiones con MongoDB.
  await mongoose.connect(env.mongoUri, {
    dbName: env.mongoDbName,
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`[db] Conectado a MongoDB: ${mongoose.connection.name}`);
}

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1 ? "conectada" : "desconectada";
}

export async function closeMongo() {
  await mongoose.disconnect();
  console.log("[db] Conexión a MongoDB cerrada.");
}

