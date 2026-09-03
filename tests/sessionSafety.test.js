const assert = require("node:assert/strict");

global.window = {};
require("../js/sessionSafety.js");

const safety = window.AlfieSessionSafety;

assert.equal(safety.CHECKPOINT_INTERVAL_SECONDS, 2700, "El control debe aparecer cada 45 minutos");
assert.equal(safety.CHECKPOINT_GRACE_SECONDS, 120, "La respuesta debe esperar dos minutos");
assert.equal(safety.shouldUseCheckpoints(3600, true), false, "Una hora no necesita controles");
assert.equal(safety.shouldUseCheckpoints(3601, true), true, "Más de una hora sí necesita controles");
assert.equal(safety.shouldUseCheckpoints(7200, false), false, "El ajuste debe poder desactivar los controles");
assert.equal(safety.getElapsedSeconds(6000, 3300), 2700);
assert.equal(safety.getNextCheckpointElapsed(2700), 5400);
assert.equal(safety.getRemainingAtCheckpoint(6000, 2700), 3300);
assert.equal(safety.getRemainingAtCheckpoint(6000, 9000), 0, "La duración nunca puede ser negativa");

console.log("Seguridad de sesiones: reglas de control válidas.");
