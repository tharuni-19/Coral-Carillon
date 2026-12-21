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

test("getActiveGate and evaluateBellStrike resolve harmonic chords cleanly", () => {
  const gates = [
    { label: "First", chord: ["C4", "E4"], unlocked: true },
    { label: "Second", chord: ["C4", "E4", "G4"], unlocked: false },
  ];
  const bells = [
    { note: "C4", resonance: 3.0 },
    { note: "E4", resonance: 0 },
    { note: "G4", resonance: 2.5 },
    { note: "F#4", resonance: 0 },
  ];

  const active = Mechanics.getActiveGate(gates);
  assert.equal(active.label, "Second");

  const wrong = Mechanics.evaluateBellStrike(bells[3], active, bells);
  assert.equal(wrong.needed, false);
  assert.equal(wrong.allLit, false);
  assert.equal(wrong.litCount, 2);

  const partial = Mechanics.evaluateBellStrike(bells[0], active, [
    { note: "C4", resonance: 0 },
    { note: "E4", resonance: 0 },
    { note: "G4", resonance: 0 },
  ]);
  assert.equal(partial.needed, true);
  assert.equal(partial.allLit, false);
  assert.equal(partial.litCount, 1);

  const complete = Mechanics.evaluateBellStrike(bells[1], active, bells);
  assert.equal(complete.needed, true);
  assert.equal(complete.allLit, true);
  assert.equal(complete.litCount, 3);
});

test("computeStarRating, computeAccuracy, and getLevelDifficultyTag score runs accurately", () => {
  assert.equal(Mechanics.computeAccuracy(0, 0, 0), 100);
  assert.equal(Mechanics.computeAccuracy(10, 1, 1), 80);
  assert.equal(Mechanics.computeAccuracy(5, 3, 4), 0);

  const three = Mechanics.computeStarRating(90, 0, 0);
  assert.equal(three.stars, 3);

  const two = Mechanics.computeStarRating(80, 1, 0);
  assert.equal(two.stars, 2);
  assert.ok(two.nextStarHint.includes("avoid calcified barriers"));

  const one = Mechanics.computeStarRating(40, 2, 1);
  assert.equal(one.stars, 1);

  assert.equal(Mechanics.getLevelDifficultyTag({ barriers: [], surgePeriod: 0 }), "Calm");
  assert.equal(Mechanics.getLevelDifficultyTag({ barriers: [{}], surgePeriod: 0 }), "Patrol");
  assert.equal(Mechanics.getLevelDifficultyTag({ barriers: [{}], surgePeriod: 7.5 }), "Surge");
});
