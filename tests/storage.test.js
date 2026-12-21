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

test("loadProgress migrates legacy level ID arrays and handles corrupt JSON safely", () => {
  const legacy = createMemoryStorage({
    [Storage.LEGACY_DONE_KEY]: JSON.stringify([1, 3]),
  });
  const migrated = Storage.loadProgress(legacy);
  assert.equal(migrated.completed["1"].stars, 1);
  assert.equal(migrated.completed["3"].stars, 1);
  assert.equal(migrated.lastLevelId, 3);

  const corrupt = createMemoryStorage({
    [Storage.PROGRESS_KEY]: "{not-json",
    [Storage.PREFS_KEY]: "{bad",
  });
  assert.deepEqual(Storage.loadProgress(corrupt), { completed: {}, lastLevelId: 1 });
  assert.deepEqual(Storage.loadPreferences(corrupt), Storage.DEFAULT_PREFS);
});

test("resetAllProgress clears both v2 progress and legacy completion keys", () => {
  const mem = createMemoryStorage();
  Storage.recordLevelWin(2, { stars: 3, time: 9.5, integrity: 100 }, mem);
  const reset = Storage.resetAllProgress(mem);
  assert.deepEqual(reset, { completed: {}, lastLevelId: 1 });
  assert.equal(mem.getItem(Storage.PROGRESS_KEY), null);
  assert.equal(mem.getItem(Storage.LEGACY_DONE_KEY), null);
});
