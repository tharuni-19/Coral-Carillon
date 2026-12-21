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
