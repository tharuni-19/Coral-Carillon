const test = require("node:test");
const assert = require("node:assert/strict");

const { LEVELS } = require("../G1065 Coral Carillon/js/levels.js");
const Mechanics = require("../G1065 Coral Carillon/js/mechanics.js");

test("sequential chord progression unlocks all gates on multi-gate shelves", () => {
  const shelf = LEVELS[4]; // Shelf 5 has multiple gates
  assert.ok(shelf.gates.length >= 2);

  const bells = shelf.bells.map((b) => ({ ...b, resonance: 0, maxResonance: shelf.resonanceTime }));
  const gates = shelf.gates.map((g, idx) => ({ ...g, unlocked: false, active: idx === 0 }));

  while (Mechanics.getActiveGate(gates)) {
    const activeGate = Mechanics.getActiveGate(gates);
    for (const note of activeGate.chord) {
      const bell = bells.find((b) => b.note === note);
      assert.ok(bell, `Expected bell ${note} on shelf ${shelf.id}`);
      const res = Mechanics.evaluateBellStrike(bell, activeGate, bells);
      assert.equal(res.needed, true);
      bell.resonance = bell.maxResonance;
      if (res.allLit) {
        activeGate.unlocked = true;
      }
    }
  }

  assert.equal(gates.every((g) => g.unlocked), true);
  assert.equal(Mechanics.getActiveGate(gates), null);
});

test("10-shelf physics and barrier soak simulation remains finite and balanced with counter-tilt", () => {
  const dt = 1 / 60;
  for (const lvl of LEVELS) {
    const beam = {
      x: 500,
      y: 540,
      angle: 0,
      angularVel: 0,
      halfLen: lvl.beamHalfLen,
      maxAngle: 0.48,
    };
    const crystal = { offset: 0, vel: 0 };

    for (let step = 0; step < 300; step++) {
      const simTime = step * dt;
      const tiltLeft = beam.angle > 0.015 || crystal.offset > 6;
      const tiltRight = beam.angle < -0.015 || crystal.offset < -6;
      const res = Mechanics.stepBeamAndCrystal(
        beam,
        crystal,
        lvl,
        { tiltLeft, tiltRight, time: simTime },
        dt
      );

      assert.ok(Number.isFinite(beam.angle) && Math.abs(beam.angle) <= beam.maxAngle + 1e-9);
      assert.ok(Number.isFinite(crystal.offset));
      assert.equal(res.fellOffBeam, false, `Unexpected beam fall on Shelf ${lvl.id} at step ${step}`);

      for (const bar of lvl.barriers) {
        const bPos = Mechanics.computeBarrierPosition(bar, simTime);
        assert.ok(Number.isFinite(bPos.x) && Number.isFinite(bPos.y));
        assert.ok(bPos.x >= 0 && bPos.x <= 1000 && bPos.y >= 0 && bPos.y <= 640);
      }
    }
  }
});
