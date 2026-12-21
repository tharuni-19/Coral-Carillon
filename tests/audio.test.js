const test = require("node:test");
const assert = require("node:assert/strict");

const { CarillonAudio, NOTE_FREQS } = require("../G1065 Coral Carillon/js/audio.js");
const { LEVELS } = require("../G1065 Coral Carillon/js/levels.js");

test("NOTE_FREQS maps every bell pitch used across all 10 shelves", () => {
  for (const lvl of LEVELS) {
    for (const bell of lvl.bells) {
      assert.ok(
        Number.isFinite(NOTE_FREQS[bell.note]) && NOTE_FREQS[bell.note] > 0,
        `Missing frequency mapping for bell note ${bell.note} on Shelf ${lvl.id}`
      );
    }
  }
});

test("CarillonAudio runs safely in headless mode and tracks mute state", () => {
  const audio = new CarillonAudio();
  assert.equal(audio.muted, false);
  assert.equal(audio.ensureContext(), null);

  assert.equal(audio.toggleMute(), true);
  assert.equal(audio.setMuted(false), false);

  assert.doesNotThrow(() => {
    audio.playPulseLaunch();
    audio.playBell("C4", false);
    audio.playBell("F#4", true);
    audio.playBarrierHit();
    audio.playGateUnlock(["C4", "E4", "G4"]);
    audio.playCrystalShatter();
    audio.playUIClick();
    audio.playChordProgress(2, 3);
    audio.playSurgeWarn();
  });
});
