import { connectToMongo, closeMongo } from "../config/db.js";
import { Proyecto } from "../models/Proyecto.js";
import { Sesion } from "../models/Sesion.js";
import { Usuario } from "../models/Usuario.js";

try {
  await connectToMongo();

  // Esta comprobación muestra cantidades, pero nunca emails, hashes ni notas.
  const [users, projects, sessions] = await Promise.all([
    Usuario.countDocuments(),
    Proyecto.countDocuments(),
    Sesion.countDocuments(),
  ]);

  console.log({ users, projects, sessions });
} finally {
  await closeMongo();
}
