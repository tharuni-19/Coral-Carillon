const test = require("node:test");
const assert = require("node:assert/strict");

const Mechanics = require("../G1065 Coral Carillon/js/mechanics.js");

test("computeBarrierPosition handles horizontal, vertical, and orbit patrols", () => {
  const horiz = { mode: "horizontal", cx: 500, cy: 300, ampX: 80, ampY: 0, speed: 1, phase: 0 };
  const vert = { mode: "vertical", cx: 400, cy: 250, ampX: 0, ampY: 50, speed: 1, phase: 0 };
  const orbit = { mode: "orbit", cx: 600, cy: 320, ampX: 60, ampY: 30, speed: 1, phase: 0 };

  const hAtQuarter = Mechanics.computeBarrierPosition(horiz, Math.PI / 2);
  assert.ok(Math.abs(hAtQuarter.x - 580) < 1e-6);
  assert.equal(hAtQuarter.y, 300);

  const vAtQuarter = Mechanics.computeBarrierPosition(vert, Math.PI / 2);
  assert.equal(vAtQuarter.x, 400);
  assert.ok(Math.abs(vAtQuarter.y - 300) < 1e-6);

  const oAtZero = Mechanics.computeBarrierPosition(orbit, 0);
  assert.ok(Math.abs(oAtZero.x - 660) < 1e-6);
  assert.ok(Math.abs(oAtZero.y - 320) < 1e-6);

  const oAtHalfPi = Mechanics.computeBarrierPosition(orbit, Math.PI / 2);
  assert.ok(Math.abs(oAtHalfPi.x - 600) < 1e-6);
  assert.ok(Math.abs(oAtHalfPi.y - 350) < 1e-6);
});
