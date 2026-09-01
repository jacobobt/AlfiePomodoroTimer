import assert from "node:assert/strict";

import { Usuario } from "../backend/src/models/Usuario.js";

// Esta prueba protege el contrato entre los ajustes del navegador y MongoDB.
const expectedLimits = {
  "settings.focus": 420,
  "settings.shortBreak": 60,
  "settings.longBreak": 90,
};

Object.entries(expectedLimits).forEach(([path, expectedMaximum]) => {
  const schemaPath = Usuario.schema.path(path);

  assert.ok(schemaPath, `No existe el campo ${path} en el modelo Usuario.`);
  assert.equal(
    schemaPath.options.max,
    expectedMaximum,
    `${path} debe aceptar hasta ${expectedMaximum} minutos.`,
  );
});

console.log("Ajustes de Alfie: limites del backend validos.");
