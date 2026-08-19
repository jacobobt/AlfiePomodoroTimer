import http from "node:http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";

import { env } from "./config/env.js";
import { closeMongo, connectToMongo, getDatabaseStatus } from "./config/db.js";
import { typeDefs } from "./graphql/typeDefs.js";
import { resolvers } from "./graphql/resolvers.js";
import { getUserFromRequest } from "./auth/auth.js";

const app = express();
const httpServer = http.createServer(app);
const apolloServer = new ApolloServer({ typeDefs, resolvers });

app.disable("x-powered-by");

// Render funciona detras de un proxy. Esta opcion permite que Express identifique
// correctamente la IP del visitante cuando aplicamos el limite de peticiones.
if (env.nodeEnv === "production") app.set("trust proxy", 1);

const corsOptions = {
  origin(origin, callback) {
    // Postman y curl no envían Origin. Los navegadores sí y deben estar autorizados.
    const allowed = !origin || env.corsOrigins.includes(origin);
    callback(allowed ? null : new Error("Origen no permitido por CORS."), allowed);
  },
};

const graphqlLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { errors: [{ message: "Demasiadas peticiones. Intentalo de nuevo mas tarde." }] },
});

async function startServer() {
  // El servidor solo empieza a aceptar peticiones si la base de datos responde.
  await connectToMongo();
  await apolloServer.start();

  // Helmet anade cabeceras HTTP de seguridad. CORS decide que webs pueden usar la API.
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "200kb" }));
  app.use(
    "/graphql",
    graphqlLimiter,
    expressMiddleware(apolloServer, {
      // El context se crea en cada petición y lleva el usuario del token JWT.
      context: async ({ req }) => ({
        usuario: await getUserFromRequest(req),
      }),
    }),
  );

  app.get("/api/status", (request, response) => {
    response.json({
      service: "Alfie Backend",
      status: "ok",
      database: getDatabaseStatus(),
    });
  });

  httpServer.listen(env.port, () => {
    console.log(`[server] API disponible en http://localhost:${env.port}/graphql`);
  });
}

async function shutdown(signal) {
  if (shutdown.inProgress) return;
  shutdown.inProgress = true;
  console.log(`[server] ${signal}: cerrando servidor...`);
  await apolloServer.stop();
  await closeMongo();
  httpServer.close(() => process.exit(0));
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer().catch((error) => {
  console.error("[server] No se pudo iniciar:", error.message);
  process.exit(1);
});
