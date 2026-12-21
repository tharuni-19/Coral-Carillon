const test = require("node:test");
const assert = require("node:assert/strict");

const { LEVELS, validateLevel, validateAllLevels } = require("../G1065 Coral Carillon/js/levels.js");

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

test("validateLevel rejects gate chord notes absent from shelf bells", () => {
  const broken = structuredClone(LEVELS[0]);
  broken.gates[0].chord.push("Z9");
  const errors = validateLevel(broken);
  assert.ok(errors.some((e) => e.includes("missing from bells")));
});

test("validateLevel rejects unsupported barrier movement modes", () => {
  const broken = structuredClone(LEVELS[1]);
  broken.barriers[0].mode = "zigzag";
  const errors = validateLevel(broken);
  assert.ok(errors.some((e) => e.includes("unsupported mode")));
});

test("validateAllLevels flags non-sequential level IDs", () => {
  const broken = structuredClone(LEVELS.slice(0, 2));
  broken[1].id = 5;
  const result = validateAllLevels(broken);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("expected 2")));
});
