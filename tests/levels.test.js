const test = require("node:test");
const assert = require("node:assert/strict");

const { LEVELS, validateAllLevels } = require("../G1065 Coral Carillon/js/levels.js");

test("campaign contains 10 valid shelves in sequential order", () => {
  assert.equal(LEVELS.length, 10);
  const result = validateAllLevels(LEVELS);
  assert.equal(result.valid, true, `Unexpected validation errors: ${result.errors.join("; ")}`);
  assert.deepEqual(result.errors, []);
});

test("each shelf defines positive physics bounds and non-empty notes", () => {
  LEVELS.forEach((lvl, idx) => {
    assert.equal(lvl.id, idx + 1);
    assert.ok(lvl.beamHalfLen >= 80);
    assert.ok(lvl.resonanceTime > 0);
    assert.ok(lvl.pulseSpeed > 0);
    assert.ok(lvl.bells.length >= 2);
    assert.ok(lvl.gates.length >= 1);
  });
});
