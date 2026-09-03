const assert = require("node:assert/strict");

global.window = {};
require("../js/worldCatalog.js");

const catalog = window.AlfieWorldCatalog;

assert.equal(catalog.ERAS.length, 9, "Deben existir nueve eras");
assert.equal(catalog.MILESTONES.length, 69, "progression-v1 debe conservar sus 69 hitos");

catalog.ERAS.forEach((era, index) => {
  assert.equal(era.id, index, "Las eras deben mantener un orden continuo");
  assert.ok(era.name, `La era ${index} necesita un nombre`);
  assert.ok(era.shortName, `La era ${index} necesita un nombre corto para la cronología`);
  assert.ok(era.location, `La era ${index} necesita una ubicación`);
  assert.ok(era.tagline, `La era ${index} necesita un lema`);
});

catalog.MILESTONES.forEach((milestone, index) => {
  if (index > 0) {
    assert.ok(
      milestone.minutes > catalog.MILESTONES[index - 1].minutes,
      `${milestone.id} debe estar después del hito anterior`,
    );
  }

  const era = catalog.ERAS.find((item) => item.id === milestone.era);
  assert.ok(era, `${milestone.id} debe pertenecer a una era conocida`);
  assert.ok(milestone.minutes >= era.start, `${milestone.id} no puede aparecer antes de su era`);
  assert.ok(milestone.minutes <= era.end, `${milestone.id} no puede superar su era`);
});

assert.equal(catalog.getEra(0).id, 0);
assert.equal(catalog.getEra(300).id, 1);
assert.equal(catalog.getEra(60000).id, 8);
assert.equal(catalog.getNextMilestone(96000).id, "infinite-star");
assert.equal(catalog.getNextMilestone(96000).minutes, 96025);

console.log("Mundo de Alfie: catálogo válido (9 eras, 69 hitos).");
