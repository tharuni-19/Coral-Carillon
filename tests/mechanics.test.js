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

test("getCrystalWorldPos and stepBeamAndCrystal simulate beam tilt and crystal slide", () => {
  const flatBeam = { x: 500, y: 540, angle: 0, angularVel: 0, halfLen: 120, maxAngle: 0.48 };
  const flatPos = Mechanics.getCrystalWorldPos(flatBeam, 0);
  assert.deepEqual(flatPos, { x: 500, y: 520 });

  const tiltedBeam = { x: 500, y: 540, angle: 0.3, angularVel: 0, halfLen: 120, maxAngle: 0.48 };
  const crystal = { offset: 0, vel: 0 };
  const lvl = { currentDrift: 0, currentFreq: 1 };

  const res = Mechanics.stepBeamAndCrystal(tiltedBeam, crystal, lvl, { tiltRight: true, time: 0 }, 0.02);
  assert.equal(res.fellOffBeam, false);
  assert.ok(tiltedBeam.angle > 0.3);
  assert.ok(crystal.offset > 0, "positive beam tilt slides crystal to the right");

  const edgeCrystal = { offset: 119.5, vel: 90 };
  const edgeRes = Mechanics.stepBeamAndCrystal(tiltedBeam, edgeCrystal, lvl, { tiltRight: true, time: 0 }, 0.05);
  assert.equal(edgeRes.fellOffBeam, true);
});

test("circleIntersectsRect and segmentIntersectsRect detect direct and swept collisions", () => {
  assert.equal(Mechanics.circleIntersectsRect(100, 100, 10, 95, 95, 40, 20), true);
  assert.equal(Mechanics.circleIntersectsRect(50, 50, 9, 95, 95, 40, 20), false);

  // Fast pulse tunneling straight through a thin horizontal barrier without swept steps
  const swept = Mechanics.segmentIntersectsRect(200, 180, 200, 260, 8, 160, 215, 80, 12);
  assert.equal(swept.hit, true);
  assert.ok(swept.y >= 205 && swept.y <= 235);

  const missed = Mechanics.segmentIntersectsRect(50, 180, 50, 260, 8, 160, 215, 80, 12);
  assert.equal(missed.hit, false);
});
