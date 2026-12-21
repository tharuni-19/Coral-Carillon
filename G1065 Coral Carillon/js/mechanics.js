// Pure physics, kinematics, collision, and scoring helpers for G1065: Coral Carillon
(function (root) {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Compute world-space crystal center resting atop the tilting beam.
   */
  function getCrystalWorldPos(beam, crystalOffset, lift = -20) {
    const cos = Math.cos(beam.angle);
    const sin = Math.sin(beam.angle);
    return {
      x: beam.x + cos * crystalOffset - sin * lift,
      y: beam.y + sin * crystalOffset + cos * lift,
    };
  }

  /**
   * Test intersection between a circle and an axis-aligned rectangle.
   */
  function circleIntersectsRect(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  /**
   * Swept sub-step collision test from (x1, y1) to (x2, y2) against an expanded rect.
   */
  function segmentIntersectsRect(x1, y1, x2, y2, radius, rx, ry, rw, rh) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(dist / Math.max(4, radius * 0.6)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      if (circleIntersectsRect(sx, sy, radius, rx, ry, rw, rh)) {
        return { hit: true, x: sx, y: sy };
      }
    }
    return { hit: false, x: x2, y: y2 };
  }

  /**
   * Compute deterministic barrier center coordinates at simulation timestamp t.
   */
  function computeBarrierPosition(bar, time) {
    const arg = time * bar.speed + bar.phase;
    if (bar.mode === "horizontal") {
      return { x: bar.cx + Math.sin(arg) * bar.ampX, y: bar.cy };
    }
    if (bar.mode === "vertical") {
      return { x: bar.cx, y: bar.cy + Math.sin(arg) * bar.ampY };
    }
    if (bar.mode === "orbit") {
      return { x: bar.cx + Math.cos(arg) * bar.ampX, y: bar.cy + Math.sin(arg) * bar.ampY };
    }
    return { x: bar.cx, y: bar.cy };
  }

  /**
   * Advance tilting beam and crystal payload state by dt seconds.
   */
  function stepBeamAndCrystal(beam, crystal, lvl, opts, dt) {
    const controlInput = (opts.tiltRight ? 1 : 0) - (opts.tiltLeft ? 1 : 0);
    const surgeTorque = opts.surgeTorque || 0;
    const simTime = opts.time || 0;

    const naturalCurrent = Math.sin(simTime * lvl.currentFreq) * lvl.currentDrift;
    const totalTorque = controlInput * 2.95 + naturalCurrent + surgeTorque;

    beam.angularVel += totalTorque * dt;
    beam.angularVel *= Math.exp(-3.6 * dt);
    beam.angle += beam.angularVel * dt;

    if (beam.angle > beam.maxAngle) {
      beam.angle = beam.maxAngle;
      beam.angularVel = Math.min(0, beam.angularVel);
    } else if (beam.angle < -beam.maxAngle) {
      beam.angle = -beam.maxAngle;
      beam.angularVel = Math.max(0, beam.angularVel);
    }

    const slideAccel = Math.sin(beam.angle) * 630;
    crystal.vel += slideAccel * dt;
    crystal.vel *= Math.exp(-1.6 * dt);
    crystal.offset += crystal.vel * dt;

    return {
      fellOffBeam: Math.abs(crystal.offset) > beam.halfLen,
      naturalCurrent,
      totalTorque,
    };
  }

  /**
   * Find the first gate whose chord has not yet been unlocked.
   */
  function getActiveGate(gates) {
    return Array.isArray(gates) ? gates.find((g) => !g.unlocked) || null : null;
  }

  /**
   * Evaluate whether striking `bell` progresses or unlocks `activeGate`.
   */
  function evaluateBellStrike(bell, activeGate, bells) {
    if (!bell || !activeGate || !Array.isArray(activeGate.chord)) {
      return { needed: false, allLit: false, litCount: 0, totalNotes: 0 };
    }
    const needed = activeGate.chord.includes(bell.note);
    if (!needed) {
      const litCount = activeGate.chord.filter((note) =>
        bells.some((b) => b.note === note && b.resonance > 0)
      ).length;
      return {
        needed: false,
        allLit: false,
        litCount,
        totalNotes: activeGate.chord.length,
      };
    }

    const litCount = activeGate.chord.filter((note) =>
      note === bell.note ? true : bells.some((b) => b.note === note && b.resonance > 0)
    ).length;

    return {
      needed: true,
      allLit: litCount === activeGate.chord.length,
      litCount,
      totalNotes: activeGate.chord.length,
    };
  }

  /**
   * Compute clean strike accuracy percentage (0-100).
   */
  function computeAccuracy(totalStrikes, wrongStrikes, barrierHits) {
    if (!totalStrikes || totalStrikes <= 0) return 100;
    const mistakes = Math.min(totalStrikes, Math.max(0, wrongStrikes) + Math.max(0, barrierHits));
    return Math.max(0, Math.min(100, Math.round(((totalStrikes - mistakes) / totalStrikes) * 100)));
  }

  /**
   * Calculate 1-3 star rating and actionable hint for replay improvement.
   */
  function computeStarRating(integrity, barrierHits = 0, wrongStrikes = 0) {
    const cleanPct = Math.max(0, Math.round(integrity));
    if (cleanPct >= 80 && barrierHits === 0 && wrongStrikes === 0) {
      return {
        stars: 3,
        nextStarHint: "Perfect harmonic resonance achieved!",
      };
    }
    if (cleanPct >= 50 && barrierHits <= 1) {
      const tips = [];
      if (barrierHits > 0) tips.push("avoid calcified barriers");
      if (wrongStrikes > 0) tips.push("avoid dissonant bells");
      if (cleanPct < 80) tips.push("keep integrity >= 80%");
      return {
        stars: 2,
        nextStarHint: `For 3 stars: ${tips.join(" and ")}.`,
      };
    }
    return {
      stars: 1,
      nextStarHint: "For 2+ stars: finish with >= 50% integrity and at most 1 barrier hit.",
    };
  }

  /**
   * Categorize shelf hazard profile for UI display.
   */
  function getLevelDifficultyTag(lvl) {
    if (!lvl) return "Calm";
    if (lvl.surgePeriod > 0) return "Surge";
    if (Array.isArray(lvl.barriers) && lvl.barriers.length > 0) return "Patrol";
    return "Calm";
  }

  const CarillonMechanics = {
    clamp,
    getCrystalWorldPos,
    circleIntersectsRect,
    segmentIntersectsRect,
    computeBarrierPosition,
    stepBeamAndCrystal,
    getActiveGate,
    evaluateBellStrike,
    computeAccuracy,
    computeStarRating,
    getLevelDifficultyTag,
  };

  root.CarillonMechanics = CarillonMechanics;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CarillonMechanics;
  }
})(typeof window !== "undefined" ? window : globalThis);
