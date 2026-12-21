const test = require("node:test");
const assert = require("node:assert/strict");

const Storage = require("../G1065 Coral Carillon/js/storage.js");

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, val) {
      map.set(key, String(val));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

test("recordLevelWin retains best stars, fastest time, highest integrity, and campaign summary", () => {
  const mem = createMemoryStorage();
  Storage.recordLevelWin(1, { stars: 2, time: 18.4, integrity: 70 }, mem);
  Storage.recordLevelWin(1, { stars: 3, time: 12.1, integrity: 100 }, mem);
  Storage.recordLevelWin(1, { stars: 1, time: 25.0, integrity: 50 }, mem);

  const loaded = Storage.loadProgress(mem);
  assert.deepEqual(loaded.completed["1"], {
    stars: 3,
    bestTime: 12.1,
    bestIntegrity: 100,
    plays: 3,
  });

  const summary = Storage.getCampaignSummary(10, mem);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.totalStars, 3);
  assert.equal(summary.nextShelfId, 2);
});

test("loadPreferences and savePreferences validate allowed speed multipliers", () => {
  const mem = createMemoryStorage();
  assert.deepEqual(Storage.loadPreferences(mem), Storage.DEFAULT_PREFS);

  Storage.savePreferences({ muted: true, highContrast: true, speedMultiplier: 1.25 }, mem);
  assert.deepEqual(Storage.loadPreferences(mem), {
    muted: true,
    highContrast: true,
    speedMultiplier: 1.25,
  });

  Storage.savePreferences({ muted: false, highContrast: false, speedMultiplier: 99 }, mem);
  assert.equal(Storage.loadPreferences(mem).speedMultiplier, 1.0);
});
