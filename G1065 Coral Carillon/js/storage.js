// Persistent progress & preferences store for G1065: Coral Carillon
(function (root) {
  const LEGACY_DONE_KEY = "g1065_coral_carillon_done";
  const PROGRESS_KEY = "g1065_coral_carillon_progress_v2";
  const PREFS_KEY = "g1065_coral_carillon_prefs_v1";

  const DEFAULT_PREFS = Object.freeze({
    muted: false,
    highContrast: false,
    speedMultiplier: 1.0,
  });

  function resolveStorage(customStorage) {
    if (customStorage) return customStorage;
    try {
      return typeof root !== "undefined" && root.localStorage ? root.localStorage : null;
    } catch {
      return null;
    }
  }

  function createEmptyProgress() {
    return {
      completed: {},
      lastLevelId: 1,
    };
  }

  function normalizeEntry(entry) {
    if (!entry || typeof entry !== "object") {
      return { stars: 1, bestTime: null, bestIntegrity: null, plays: 1 };
    }
    const stars = Number.isFinite(entry.stars) ? Math.max(0, Math.min(3, Math.round(entry.stars))) : 0;
    const bestTime = Number.isFinite(entry.bestTime) && entry.bestTime >= 0 ? entry.bestTime : null;
    const bestIntegrity =
      Number.isFinite(entry.bestIntegrity) && entry.bestIntegrity >= 0 ? Math.min(100, entry.bestIntegrity) : null;
    const plays = Number.isInteger(entry.plays) && entry.plays > 0 ? entry.plays : 1;
    return { stars, bestTime, bestIntegrity, plays };
  }

  function loadProgress(customStorage) {
    const store = resolveStorage(customStorage);
    const fallback = createEmptyProgress();
    if (!store) return fallback;

    try {
      const raw = store.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed.completed && typeof parsed.completed === "object") {
          const completed = {};
          for (const [id, entry] of Object.entries(parsed.completed)) {
            completed[id] = normalizeEntry(entry);
          }
          return {
            completed,
            lastLevelId: Number.isInteger(parsed.lastLevelId) && parsed.lastLevelId >= 1 ? parsed.lastLevelId : 1,
          };
        }
      }
    } catch {
      // ignore corrupted v2 JSON and fall back cleanly
    }

    // Migrate legacy array of completed level IDs if present
    try {
      const legacyRaw = store.getItem(LEGACY_DONE_KEY);
      if (legacyRaw) {
        const legacyIds = JSON.parse(legacyRaw);
        if (Array.isArray(legacyIds)) {
          const migrated = createEmptyProgress();
          for (const id of legacyIds) {
            if (Number.isInteger(id) && id >= 1) {
              migrated.completed[String(id)] = { stars: 1, bestTime: null, bestIntegrity: null, plays: 1 };
              migrated.lastLevelId = Math.max(migrated.lastLevelId, id);
            }
          }
          saveProgress(migrated, store);
          return migrated;
        }
      }
    } catch {
      // ignore legacy parse failures
    }

    return fallback;
  }

  function saveProgress(progress, customStorage) {
    const store = resolveStorage(customStorage);
    if (!store) return false;
    try {
      store.setItem(PROGRESS_KEY, JSON.stringify(progress));
      const ids = Object.keys(progress.completed).map(Number).filter(Number.isInteger);
      store.setItem(LEGACY_DONE_KEY, JSON.stringify(ids));
      return true;
    } catch {
      return false;
    }
  }

  function recordLevelWin(levelId, stats = {}, customStorage) {
    const progress = loadProgress(customStorage);
    const key = String(levelId);
    const prev = progress.completed[key];

    const stars = Number.isFinite(stats.stars) ? Math.max(1, Math.min(3, Math.round(stats.stars))) : 1;
    const elapsed = Number.isFinite(stats.time) && stats.time >= 0 ? Number(stats.time.toFixed(2)) : null;
    const integrity =
      Number.isFinite(stats.integrity) && stats.integrity >= 0 ? Math.min(100, Math.round(stats.integrity)) : null;

    if (!prev) {
      progress.completed[key] = {
        stars,
        bestTime: elapsed,
        bestIntegrity: integrity,
        plays: 1,
      };
    } else {
      progress.completed[key] = {
        stars: Math.max(prev.stars, stars),
        bestTime:
          prev.bestTime === null
            ? elapsed
            : elapsed === null
            ? prev.bestTime
            : Math.min(prev.bestTime, elapsed),
        bestIntegrity:
          prev.bestIntegrity === null
            ? integrity
            : integrity === null
            ? prev.bestIntegrity
            : Math.max(prev.bestIntegrity, integrity),
        plays: prev.plays + 1,
      };
    }

    progress.lastLevelId = levelId;
    saveProgress(progress, customStorage);
    return progress;
  }

  function getCampaignSummary(totalLevels = 10, customStorage) {
    const progress = loadProgress(customStorage);
    const entries = Object.entries(progress.completed);
    let completedCount = 0;
    let totalStars = 0;
    for (const [, entry] of entries) {
      if (entry && entry.stars > 0) {
        completedCount += 1;
        totalStars += entry.stars;
      }
    }
    let nextShelfId = 1;
    for (let id = 1; id <= totalLevels; id++) {
      if (!progress.completed[String(id)]) {
        nextShelfId = id;
        break;
      }
      if (id === totalLevels) {
        nextShelfId = totalLevels;
      }
    }
    return {
      completedCount,
      totalLevels,
      totalStars,
      maxStars: totalLevels * 3,
      nextShelfId,
    };
  }

  function resetAllProgress(customStorage) {
    const store = resolveStorage(customStorage);
    const empty = createEmptyProgress();
    if (store) {
      try {
        store.removeItem(PROGRESS_KEY);
        store.removeItem(LEGACY_DONE_KEY);
      } catch {
        // ignore storage errors
      }
    }
    return empty;
  }

  function loadPreferences(customStorage) {
    const store = resolveStorage(customStorage);
    if (!store) return { ...DEFAULT_PREFS };
    try {
      const raw = store.getItem(PREFS_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw);
      return {
        muted: Boolean(parsed && parsed.muted),
        highContrast: Boolean(parsed && parsed.highContrast),
        speedMultiplier: [0.8, 1.0, 1.25].includes(parsed && parsed.speedMultiplier)
          ? parsed.speedMultiplier
          : DEFAULT_PREFS.speedMultiplier,
      };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePreferences(prefs, customStorage) {
    const store = resolveStorage(customStorage);
    const next = {
      muted: Boolean(prefs && prefs.muted),
      highContrast: Boolean(prefs && prefs.highContrast),
      speedMultiplier: [0.8, 1.0, 1.25].includes(prefs && prefs.speedMultiplier)
        ? prefs.speedMultiplier
        : DEFAULT_PREFS.speedMultiplier,
    };
    if (!store) return next;
    try {
      store.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    return next;
  }

  const CarillonStorage = {
    LEGACY_DONE_KEY,
    PROGRESS_KEY,
    PREFS_KEY,
    DEFAULT_PREFS,
    loadProgress,
    saveProgress,
    recordLevelWin,
    getCampaignSummary,
    resetAllProgress,
    loadPreferences,
    savePreferences,
  };

  root.CarillonStorage = CarillonStorage;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CarillonStorage;
  }
})(typeof window !== "undefined" ? window : globalThis);
