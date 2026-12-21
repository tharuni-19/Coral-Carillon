// Core 2D Canvas Engine for G1065: Coral Carillon
(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const W = canvas.width;
  const H = canvas.height;

  // DOM Elements
  const levelDisplay = document.getElementById("level-display");
  const gateDisplay = document.getElementById("gate-display");
  const timeDisplay = document.getElementById("time-display");
  const accuracyDisplay = document.getElementById("accuracy-display");
  const integrityFill = document.getElementById("integrity-fill");
  const integrityText = document.getElementById("integrity-text");
  const hudIntegrity = document.getElementById("hud-integrity");

  const overlay = document.getElementById("overlay");
  const overlayBadge = document.getElementById("overlay-badge");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySubtitle = document.getElementById("overlay-subtitle");
  const overlayStats = document.getElementById("overlay-stats");
  const levelGrid = document.getElementById("level-grid");
  const btnPrimary = document.getElementById("btn-primary");
  const btnSecondary = document.getElementById("btn-secondary");

  const btnPause = document.getElementById("btn-pause");
  const btnSpeed = document.getElementById("btn-speed");
  const btnLevels = document.getElementById("btn-levels");
  const btnMute = document.getElementById("btn-mute");
  const btnContrast = document.getElementById("btn-contrast");
  const btnRestart = document.getElementById("btn-restart");
  const btnTiltLeft = document.getElementById("btn-tilt-left");
  const btnTiltRight = document.getElementById("btn-tilt-right");

  const audio = new window.CarillonAudio();
  const LEVELS = window.CARILLON_LEVELS;
  const Storage = window.CarillonStorage;
  const Mechanics = window.CarillonMechanics;

  const reducedMotionQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  // Ambient plankton & reef fronds
  const plankton = Array.from({ length: 48 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1 + Math.random() * 2.2,
    speedY: -8 - Math.random() * 14,
    drift: Math.random() * Math.PI * 2,
    alpha: 0.2 + Math.random() * 0.55,
    hue: Math.random() > 0.35 ? 174 : 265,
  }));

  const coralFronds = Array.from({ length: 14 }, (_, i) => ({
    x: 35 + i * 74 + (Math.random() * 20 - 10),
    h: 55 + Math.random() * 75,
    w: 14 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    color: i % 3 === 0 ? "rgba(72,245,230,0.14)" : i % 3 === 1 ? "rgba(167,139,250,0.13)" : "rgba(255,122,158,0.12)",
  }));

  function loadProgressState() {
    const progress = Storage.loadProgress();
    return {
      progress,
      completed: new Set(Object.keys(progress.completed).map(Number)),
    };
  }

  const SPEED_OPTIONS = [0.8, 1.0, 1.25];
  function formatSpeedLabel(mult) {
    return `${mult === 1.25 ? "1.25" : mult.toFixed(1)}x`;
  }

  const initialProgress = loadProgressState();
  const initialPrefs = Storage.loadPreferences();
  audio.setMuted(initialPrefs.muted);
  btnMute.textContent = initialPrefs.muted ? "Audio: OFF" : "Audio: ON";
  btnMute.setAttribute("aria-pressed", String(initialPrefs.muted));
  btnSpeed.textContent = `Tempo: ${formatSpeedLabel(initialPrefs.speedMultiplier)}`;
  document.body.classList.toggle("high-contrast", initialPrefs.highContrast);
  btnContrast.textContent = initialPrefs.highContrast ? "Contrast: ON" : "Contrast: OFF";
  btnContrast.setAttribute("aria-pressed", String(initialPrefs.highContrast));

  const state = {
    mode: "menu", // 'menu' | 'playing' | 'won' | 'lost' | 'campaign_complete' | 'level_select'
    returnMode: "menu",
    levelIndex: 0,
    prefs: initialPrefs,
    progress: initialProgress.progress,
    completed: initialProgress.completed,
    time: 0,
    simTime: 0,
    levelElapsed: 0,
    strikesFired: 0,
    wrongStrikes: 0,
    barrierHits: 0,
    streak: 0,
    bestStreak: 0,
    hoverBellIndex: -1,
    keys: { left: false, right: false },
    touchTilt: { left: false, right: false },
    beam: { x: 500, y: 540, angle: 0, angularVel: 0, halfLen: 125, maxAngle: 0.48 },
    crystal: { offset: 0, vel: 0, radius: 16, integrity: 100, flashTimer: 0 },
    bells: [],
    gates: [],
    pulses: [],
    barriers: [],
    particles: [],
    ripples: [],
    floatingTexts: [],
    surgeTimer: 0,
    surgeDir: 1,
    surgeActiveTimer: 0,
    screenShake: 0,
  };

  function clearTiltInputs() {
    state.keys.left = false;
    state.keys.right = false;
    state.touchTilt.left = false;
    state.touchTilt.right = false;
  }

  function currentLevel() {
    return LEVELS[state.levelIndex];
  }

  function loadLevel(index) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = currentLevel();

    state.simTime = 0;
    state.levelElapsed = 0;
    state.strikesFired = 0;
    state.wrongStrikes = 0;
    state.barrierHits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.screenShake = 0;
    clearTiltInputs();

    state.beam = {
      x: W / 2,
      y: 540,
      angle: 0,
      angularVel: 0,
      halfLen: lvl.beamHalfLen,
      maxAngle: 0.48,
    };

    state.crystal = {
      offset: 0,
      vel: 0,
      radius: 16,
      integrity: 100,
      flashTimer: 0,
    };

    state.bells = lvl.bells.map((b, i) => ({
      ...b,
      keyIndex: i + 1,
      radius: 30,
      resonance: 0,
      maxResonance: lvl.resonanceTime,
      hitScale: 0,
    }));

    state.gates = lvl.gates.map((g, i) => ({
      ...g,
      unlocked: false,
      active: i === 0,
      unlockAnim: 0,
    }));

    state.barriers = lvl.barriers.map((b) => {
      const pos = Mechanics.computeBarrierPosition(b, 0);
      return {
        ...b,
        x: pos.x,
        y: pos.y,
        flash: 0,
      };
    });

    state.pulses = [];
    state.particles = [];
    state.ripples = [];
    state.floatingTexts = [];
    state.surgeTimer = lvl.surgePeriod > 0 ? lvl.surgePeriod * 0.7 : 0;
    state.surgeDir = 1;
    state.surgeActiveTimer = 0;
    state.surgeWarned = false;

    state.mode = "playing";
    btnPause.textContent = "Pause";
    btnPause.setAttribute("aria-pressed", "false");
    btnPause.disabled = false;
    hideOverlay();
    syncHUD();
  }

  function syncHUD() {
    const lvl = currentLevel();
    levelDisplay.textContent = `${lvl.id} / ${LEVELS.length}`;
    const unlockedCount = state.gates.filter((g) => g.unlocked).length;
    const activeGate = getActiveGate();
    const chordSummary = activeGate ? ` (${activeGate.chord.join("·")})` : "";
    gateDisplay.textContent = `${unlockedCount} / ${state.gates.length}${chordSummary}`;
    timeDisplay.textContent = `${state.levelElapsed.toFixed(1)}s`;
    accuracyDisplay.textContent = `${Mechanics.computeAccuracy(
      state.strikesFired,
      state.wrongStrikes,
      state.barrierHits
    )}%`;

    const pct = Math.max(0, Math.round(state.crystal.integrity));
    integrityFill.style.width = `${pct}%`;
    integrityText.textContent = `${pct}%`;

    if (pct > 60) {
      integrityFill.style.background = "linear-gradient(90deg, #48f5e6, #7ef9c8)";
    } else if (pct > 30) {
      integrityFill.style.background = "linear-gradient(90deg, #ffcf6e, #ff9f43)";
    } else {
      integrityFill.style.background = "linear-gradient(90deg, #ff5b73, #ff7a9e)";
    }
    hudIntegrity.classList.toggle("critical", pct <= 30);
  }

  function showOverlay(opts) {
    overlayBadge.textContent = opts.badge || "G1065 • CORAL CARILLON";
    overlayTitle.textContent = opts.title;
    overlaySubtitle.textContent = opts.subtitle;

    if (opts.stats && opts.stats.length) {
      overlayStats.innerHTML = opts.stats
        .map(
          (s) =>
            `<div class="stat-chip ${s.highlight ? "highlight-stars" : ""}"><strong>${s.label}:</strong> ${
              s.value
            }</div>`
        )
        .join("");
      overlayStats.classList.remove("hidden");
    } else {
      overlayStats.classList.add("hidden");
    }

    if (opts.showLevels) {
      renderLevelGrid();
      levelGrid.classList.remove("hidden");
    } else {
      levelGrid.classList.add("hidden");
    }

    if (opts.primaryText) {
      btnPrimary.textContent = opts.primaryText;
      btnPrimary.classList.remove("hidden");
      btnPrimary.onclick = opts.onPrimary;
    } else {
      btnPrimary.classList.add("hidden");
    }

    if (opts.secondaryText) {
      btnSecondary.textContent = opts.secondaryText;
      btnSecondary.classList.remove("hidden");
      btnSecondary.onclick = opts.onSecondary;
    } else {
      btnSecondary.classList.add("hidden");
    }

    overlay.classList.remove("hidden");
    overlay.setAttribute("aria-hidden", "false");
  }

  function hideOverlay() {
    overlay.classList.add("hidden");
    overlay.setAttribute("aria-hidden", "true");
  }

  function renderLevelGrid() {
    levelGrid.innerHTML = LEVELS.map((lvl, idx) => {
      const entry = state.progress.completed[String(lvl.id)];
      const isDone = Boolean(entry && entry.stars > 0);
      const isCurr = idx === state.levelIndex;
      const starsStr = isDone ? formatStars(entry.stars) : "☆☆☆";
      const bestStr = entry && entry.bestTime !== null ? `${entry.bestTime.toFixed(1)}s` : "Unplayed";
      const diffTag = Mechanics.getLevelDifficultyTag(lvl);
      const tagClass = diffTag === "Surge" ? "tag-surge" : diffTag === "Patrol" ? "tag-patrol" : "";
      return `
        <button class="level-tile ${isDone ? "completed" : ""} ${isCurr ? "current" : ""}" data-idx="${idx}">
          <span class="level-num">${lvl.id}${isDone ? " ✓" : ""}</span>
          <span class="level-name">${lvl.name}</span>
          <span class="level-stars">${starsStr}</span>
          <span class="level-meta">${bestStr}</span>
          <span class="level-tag ${tagClass}">${diffTag}</span>
        </button>
      `;
    }).join("");

    levelGrid.querySelectorAll(".level-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        audio.ensureContext();
        loadLevel(idx);
      });
    });
  }

  function openMenu() {
    state.mode = "menu";
    const summary = Storage.getCampaignSummary(LEVELS.length);
    const hasProgress = summary.completedCount > 0;
    const resumeIdx = hasProgress ? Math.max(0, Math.min(LEVELS.length - 1, summary.nextShelfId - 1)) : 0;
    const resumeLvl = LEVELS[resumeIdx];

    const menuStats = [
      { label: "Balance", value: "A / D or ← / →" },
      { label: "Strike Bell", value: "Click or Keys 1–6" },
      { label: "Pause / Speed", value: "P / T" },
    ];
    if (hasProgress) {
      menuStats.push({
        label: "Campaign",
        value: `${summary.completedCount}/10 (${summary.totalStars}★)`,
        highlight: true,
      });
    }

    showOverlay({
      badge: "G1065 • 10-LEVEL REEF ADVENTURE",
      title: "Coral Carillon",
      subtitle:
        "Strike tuned bioluminescent coral bells to ring harmonic chords that unlock acoustic gates, keep your fragile crystal centered on a tilting beam, and time every pulse around calcifying tide barriers.",
      stats: menuStats,
      primaryText: hasProgress
        ? `Continue Shelf ${resumeLvl.id}: ${resumeLvl.name}`
        : "Start Level 1: Whispering Shallows",
      secondaryText: "Select Any Shelf (1–10)",
      onPrimary: () => {
        audio.ensureContext();
        audio.playUIClick();
        loadLevel(resumeIdx);
      },
      onSecondary: () => openLevelSelect(),
    });
  }

  function closeLevelSelect() {
    if (state.mode !== "level_select") return;
    if (state.returnMode === "playing") {
      state.mode = "playing";
      btnPause.textContent = "Pause";
      hideOverlay();
    } else if (state.returnMode === "paused") {
      pauseGame();
    } else {
      openMenu();
    }
  }

  function pauseGame() {
    if (state.mode !== "playing") return;
    clearTiltInputs();
    state.mode = "paused";
    btnPause.textContent = "Resume";
    btnPause.setAttribute("aria-pressed", "true");
    const lvl = currentLevel();
    const unlockedCount = state.gates.filter((g) => g.unlocked).length;
    showOverlay({
      badge: `SHELF ${lvl.id} • PAUSED`,
      title: "Resonance Paused",
      subtitle: `${lvl.name} — Catch your breath before resuming the harmonic currents.`,
      stats: [
        { label: "Gates", value: `${unlockedCount} / ${state.gates.length}` },
        { label: "Integrity", value: `${Math.round(state.crystal.integrity)}%` },
        { label: "Elapsed", value: `${state.levelElapsed.toFixed(1)}s` },
      ],
      primaryText: "Resume (P / Esc)",
      secondaryText: "Restart Shelf (R)",
      onPrimary: () => {
        audio.ensureContext();
        audio.playUIClick();
        resumeGame();
      },
      onSecondary: () => {
        audio.ensureContext();
        audio.playUIClick();
        loadLevel(state.levelIndex);
      },
    });
  }

  function resumeGame() {
    if (state.mode !== "paused") return;
    clearTiltInputs();
    state.mode = "playing";
    btnPause.textContent = "Pause";
    btnPause.setAttribute("aria-pressed", "false");
    hideOverlay();
  }

  function togglePause() {
    if (state.mode === "playing") {
      pauseGame();
    } else if (state.mode === "paused") {
      resumeGame();
    }
  }

  function openLevelSelect() {
    if (state.mode !== "level_select") {
      state.returnMode = state.mode;
    }
    state.mode = "level_select";
    state.confirmResetPending = false;
    const summary = Storage.getCampaignSummary(LEVELS.length);
    showOverlay({
      badge: "REEF SHELF ARCHIPELAGO • 10 LEVELS",
      title: "Select Reef Shelf",
      subtitle: "Choose any of the 10 bioluminescent reef shelves to play or replay.",
      stats: [
        { label: "Shelves Cleared", value: `${summary.completedCount} / ${summary.totalLevels}` },
        { label: "Total Stars", value: `${summary.totalStars} / ${summary.maxStars}`, highlight: true },
      ],
      showLevels: true,
      primaryText:
        state.returnMode === "playing"
          ? `Resume Shelf ${state.levelIndex + 1}`
          : `Play Shelf ${state.levelIndex + 1}`,
      secondaryText: summary.completedCount > 0 ? "Reset Progress" : "Back to Menu",
      onPrimary: () => {
        state.confirmResetPending = false;
        audio.ensureContext();
        if (state.returnMode === "playing") {
          closeLevelSelect();
        } else {
          loadLevel(state.levelIndex);
        }
      },
      onSecondary: () => {
        audio.playUIClick();
        if (summary.completedCount === 0) {
          openMenu();
          return;
        }
        if (!state.confirmResetPending) {
          state.confirmResetPending = true;
          btnSecondary.textContent = "Confirm Reset All Stars?";
          return;
        }
        state.progress = Storage.resetAllProgress();
        state.completed = new Set();
        state.confirmResetPending = false;
        openLevelSelect();
      },
    });
  }

  function formatStars(stars) {
    const count = Math.max(0, Math.min(3, stars || 0));
    return `${"★".repeat(count)}${"☆".repeat(3 - count)}`;
  }

  function winLevel() {
    const lvl = currentLevel();
    const rating = Mechanics.computeStarRating(
      state.crystal.integrity,
      state.barrierHits,
      state.wrongStrikes
    );
    const prevEntry = state.progress.completed[String(lvl.id)];
    const prevBestTime = prevEntry && prevEntry.bestTime !== null ? prevEntry.bestTime : null;
    const isNewBestTime = prevBestTime === null || state.levelElapsed < prevBestTime;

    state.progress = Storage.recordLevelWin(lvl.id, {
      stars: rating.stars,
      time: state.levelElapsed,
      integrity: state.crystal.integrity,
    });
    state.completed = new Set(Object.keys(state.progress.completed).map(Number));

    const accuracy = Mechanics.computeAccuracy(
      state.strikesFired,
      state.wrongStrikes,
      state.barrierHits
    );
    const starText = `${formatStars(rating.stars)} (${rating.stars}/3)`;
    const bestLabel = isNewBestTime
      ? `${state.levelElapsed.toFixed(1)}s (New Best!)`
      : `${prevBestTime.toFixed(1)}s`;

    const hasNext = state.levelIndex < LEVELS.length - 1;
    if (!hasNext) {
      state.mode = "campaign_complete";
      showOverlay({
        badge: "ALL 10 REEF SHELVES HARMONIZED",
        title: "Grand Carillon Mastered!",
        subtitle: `You conquered all 10 shelves! ${rating.nextStarHint}`,
        stats: [
          { label: "Rating", value: starText, highlight: true },
          { label: "Time", value: `${state.levelElapsed.toFixed(1)}s` },
          { label: "Best Time", value: bestLabel },
          { label: "Accuracy", value: `${accuracy}%` },
          { label: "Completed", value: `${state.completed.size} / 10` },
        ],
        primaryText: "Play Again from Shelf 1",
        secondaryText: "Select Shelf",
        onPrimary: () => loadLevel(0),
        onSecondary: () => openLevelSelect(),
      });
      return;
    }

    state.mode = "won";
    const nextLvl = LEVELS[state.levelIndex + 1];
    showOverlay({
      badge: `SHELF ${lvl.id} HARMONIZED`,
      title: `${lvl.name} Unlocked!`,
      subtitle: `${rating.nextStarHint} Next: Shelf ${nextLvl.id} — ${nextLvl.name}.`,
      stats: [
        { label: "Rating", value: starText, highlight: true },
        { label: "Time", value: `${state.levelElapsed.toFixed(1)}s` },
        { label: "Best", value: bestLabel },
        { label: "Integrity", value: `${Math.round(state.crystal.integrity)}%` },
        { label: "Accuracy", value: `${accuracy}%` },
        { label: "Streak", value: `${state.bestStreak}x` },
      ],
      primaryText: `Next: Shelf ${nextLvl.id} — ${nextLvl.name}`,
      secondaryText: "Replay Shelf",
      onPrimary: () => loadLevel(state.levelIndex + 1),
      onSecondary: () => loadLevel(state.levelIndex),
    });
  }

  function loseLevel(reason) {
    state.mode = "lost";
    audio.playCrystalShatter();
    const lvl = currentLevel();
    showOverlay({
      badge: `SHELF ${lvl.id} • RESONANCE BROKEN`,
      title: "Crystal Payload Lost",
      subtitle: reason,
      stats: [
        { label: "Shelf", value: `${lvl.id} / ${LEVELS.length}` },
        { label: "Time Survived", value: `${state.levelElapsed.toFixed(1)}s` },
      ],
      primaryText: "Instant Restart (R)",
      secondaryText: "Select Shelf",
      onPrimary: () => loadLevel(state.levelIndex),
      onSecondary: () => openLevelSelect(),
    });
  }

  // Geometry helpers
  function getCrystalWorldPos() {
    return Mechanics.getCrystalWorldPos(state.beam, state.crystal.offset);
  }

  function spawnParticles(x, y, color, count = 14, speed = 120) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        r: 2 + Math.random() * 3.5,
        color,
      });
    }
  }

  function addFloatingText(x, y, text, color = "#48f5e6") {
    state.floatingTexts.push({ x, y, text, color, life: 1.15, maxLife: 1.15 });
  }

  function firePulseAtBell(bellIndex) {
    if (state.mode !== "playing") return;
    if (bellIndex < 0 || bellIndex >= state.bells.length) return;
    audio.ensureContext();

    const origin = getCrystalWorldPos();
    const bell = state.bells[bellIndex];
    const dx = bell.x - origin.x;
    const dy = bell.y - origin.y;
    const dist = Math.hypot(dx, dy) || 1;
    const spd = currentLevel().pulseSpeed;

    state.pulses.push({
      x: origin.x,
      y: origin.y,
      vx: (dx / dist) * spd,
      vy: (dy / dist) * spd,
      targetBellIndex: bellIndex,
      radius: 9,
      color: bell.color,
      trail: [],
    });

    state.strikesFired += 1;
    audio.playPulseLaunch();

    // Subtle recoil torque based on horizontal direction of strike
    const dirNorm = (bell.x - W / 2) / (W / 2);
    state.beam.angularVel += dirNorm * currentLevel().recoilTorque;
    spawnParticles(origin.x, origin.y, bell.color, 6, 70);
  }

  function getActiveGate() {
    return Mechanics.getActiveGate(state.gates);
  }

  function handleBellStrike(bell) {
    const activeGate = getActiveGate();
    if (!activeGate) return;

    const evalResult = Mechanics.evaluateBellStrike(bell, activeGate, state.bells);
    if (evalResult.needed) {
      bell.resonance = bell.maxResonance;
      bell.hitScale = 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      audio.playBell(bell.note, false);
      audio.playChordProgress(evalResult.litCount, evalResult.totalNotes);
      state.ripples.push({ x: bell.x, y: bell.y, r: 24, maxR: 110, color: bell.color, alpha: 0.95 });
      spawnParticles(bell.x, bell.y, bell.color, 18, 135);
      const streakLabel = state.streak >= 3 ? ` (${state.streak}x Streak!)` : "";
      addFloatingText(bell.x, bell.y - 38, `${bell.note} Resonating${streakLabel}`, bell.color);

      if (evalResult.allLit) {
        activeGate.unlocked = true;
        activeGate.unlockAnim = 1;
        audio.playGateUnlock(activeGate.chord);
        state.ripples.push({ x: activeGate.x, y: activeGate.y, r: 30, maxR: 185, color: "#7ef9c8", alpha: 1 });
        spawnParticles(activeGate.x, activeGate.y, "#7ef9c8", 32, 180);
        addFloatingText(activeGate.x, activeGate.y + 44, `${activeGate.label} Unlocked!`, "#7ef9c8");

        const nextGate = getActiveGate();
        if (nextGate) {
          nextGate.active = true;
        } else {
          syncHUD();
          winLevel();
          return;
        }
      }
    } else {
      // Dissonant decoy bell
      state.wrongStrikes += 1;
      state.streak = 0;
      audio.playBell(bell.note, true);
      state.crystal.integrity = Math.max(0, state.crystal.integrity - 10);
      state.crystal.flashTimer = 0.35;
      state.screenShake = 0.22;
      state.beam.angularVel += (bell.x < W / 2 ? -1 : 1) * 0.25;
      spawnParticles(bell.x, bell.y, "#ff5b73", 14, 110);
      addFloatingText(bell.x, bell.y - 38, `Dissonant ${bell.note}! -10%`, "#ff5b73");

      if (state.crystal.integrity <= 0) {
        syncHUD();
        loseLevel("Dissonant strikes shattered the crystal payload!");
        return;
      }
    }
    syncHUD();
  }

  // Update simulation
  function update(dt) {
    state.time += dt;

    // Animate ambient plankton
    if (!prefersReducedMotion()) {
      for (const p of plankton) {
        p.y += p.speedY * dt;
        p.x += Math.sin(state.time * 0.9 + p.drift) * 10 * dt;
        if (p.y < -10) {
          p.y = H + 10;
          p.x = Math.random() * W;
        }
      }
    }

    if (state.mode !== "playing") return;

    const scaledDt = dt * (state.prefs.speedMultiplier || 1);
    const lvl = currentLevel();
    state.simTime += scaledDt;
    state.levelElapsed += scaledDt;
    timeDisplay.textContent = `${state.levelElapsed.toFixed(1)}s`;
    if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt);
    if (state.crystal.flashTimer > 0) state.crystal.flashTimer = Math.max(0, state.crystal.flashTimer - dt);

    // Update tide surge (Levels 6+)
    let surgeTorque = 0;
    if (lvl.surgePeriod > 0) {
      state.surgeTimer -= scaledDt;
      if (state.surgeTimer > 0 && state.surgeTimer <= 1.5 && !state.surgeWarned) {
        state.surgeWarned = true;
        audio.playSurgeWarn();
      }
      if (state.surgeTimer <= 0) {
        state.surgeActiveTimer = 1.25;
        state.surgeTimer = lvl.surgePeriod;
        state.surgeWarned = false;
        state.surgeDir = Math.random() > 0.5 ? 1 : -1;
        addFloatingText(W / 2, 465, state.surgeDir > 0 ? "Tide Surge →" : "← Tide Surge", "#32b8ff");
      }
      if (state.surgeActiveTimer > 0) {
        state.surgeActiveTimer -= scaledDt;
        surgeTorque = state.surgeDir * lvl.surgeStrength;
      }
    }

    // Beam & crystal physics
    const tiltLeft = state.keys.left || state.touchTilt.left;
    const tiltRight = state.keys.right || state.touchTilt.right;
    const physicsResult = Mechanics.stepBeamAndCrystal(
      state.beam,
      state.crystal,
      lvl,
      { tiltLeft, tiltRight, surgeTorque, time: state.simTime },
      scaledDt
    );

    if (physicsResult.fellOffBeam) {
      const pos = getCrystalWorldPos();
      spawnParticles(pos.x, pos.y, "#48f5e6", 30, 170);
      loseLevel("The fragile crystal slid off the tilting beam into the abyss!");
      return;
    }

    // Update moving calcifying tide barriers
    for (const bar of state.barriers) {
      const nextPos = Mechanics.computeBarrierPosition(bar, state.simTime);
      bar.x = nextPos.x;
      bar.y = nextPos.y;
      if (bar.flash > 0) bar.flash = Math.max(0, bar.flash - dt);
    }

    // Update bells resonance
    for (const bell of state.bells) {
      if (bell.resonance > 0) {
        bell.resonance = Math.max(0, bell.resonance - scaledDt);
      }
      if (bell.hitScale > 0) {
        bell.hitScale = Math.max(0, bell.hitScale - scaledDt * 2.5);
      }
    }

    // Update gates animation
    for (const gate of state.gates) {
      if (gate.unlockAnim > 0) {
        gate.unlockAnim = Math.max(0, gate.unlockAnim - scaledDt * 1.4);
      }
    }

    // Update atoll-current pulses & collisions
    for (let i = state.pulses.length - 1; i >= 0; i--) {
      const p = state.pulses[i];
      const prevX = p.x;
      const prevY = p.y;
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 9) p.trail.shift();

      p.x += p.vx * scaledDt;
      p.y += p.vy * scaledDt;

      // 1. Check swept collision with calcifying tide barriers
      let blocked = false;
      for (const bar of state.barriers) {
        const rx = bar.x - bar.w / 2;
        const ry = bar.y - bar.h / 2;
        const swept = Mechanics.segmentIntersectsRect(prevX, prevY, p.x, p.y, p.radius, rx, ry, bar.w, bar.h);
        if (swept.hit) {
          p.x = swept.x;
          p.y = swept.y;
          blocked = true;
          bar.flash = 0.35;
          state.barrierHits += 1;
          state.streak = 0;
          state.crystal.integrity = Math.max(0, state.crystal.integrity - 20);
          state.crystal.flashTimer = 0.4;
          state.screenShake = 0.32;
          state.beam.angularVel += (p.x < W / 2 ? -1 : 1) * 0.42;

          audio.playBarrierHit();
          spawnParticles(p.x, p.y, "#e2e8f0", 16, 145);
          state.ripples.push({ x: p.x, y: p.y, r: 10, maxR: 65, color: "#ff5b73", alpha: 0.9 });
          addFloatingText(p.x, p.y - 16, "Calcified Block! -20%", "#ff5b73");
          syncHUD();
          break;
        }
      }

      if (blocked) {
        state.pulses.splice(i, 1);
        if (state.crystal.integrity <= 0) {
          loseLevel("Calcifying shockwaves shattered the fragile crystal payload!");
          return;
        }
        continue;
      }

      // 2. Check collision with target bell
      const targetBell = state.bells[p.targetBellIndex];
      const distToBell = Math.hypot(p.x - targetBell.x, p.y - targetBell.y);
      if (distToBell <= targetBell.radius + p.radius) {
        state.pulses.splice(i, 1);
        handleBellStrike(targetBell);
        if (state.mode !== "playing") return;
        continue;
      }

      // 3. Out of bounds safety
      if (p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) {
        state.pulses.splice(i, 1);
      }
    }

    // Update particles, ripples, floating texts
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.exp(-2.4 * dt);
      pt.vy *= Math.exp(-2.4 * dt);
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.r += (rp.maxR - rp.r) * 5.2 * dt + 28 * dt;
      rp.alpha -= dt * 1.1;
      if (rp.alpha <= 0) state.ripples.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  // Rendering helpers
  function drawBackground() {
    const hc = Boolean(state.prefs && state.prefs.highContrast);
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, hc ? "#01060f" : "#05223b");
    grad.addColorStop(0.55, hc ? "#000308" : "#041628");
    grad.addColorStop(1, "#020b15");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle bathypelagic depth lines
    ctx.save();
    ctx.strokeStyle = "rgba(72, 245, 230, 0.04)";
    ctx.lineWidth = 1;
    for (let y = 140; y <= 500; y += 120) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(W - 24, y);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle caustic light shafts
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sx = 140 + i * 240 + Math.sin(state.time * 0.35 + i) * 24;
      const shaftGrad = ctx.createLinearGradient(sx, 0, sx + 55, H * 0.78);
      shaftGrad.addColorStop(0, "rgba(72, 245, 230, 0.06)");
      shaftGrad.addColorStop(1, "rgba(72, 245, 230, 0)");
      ctx.fillStyle = shaftGrad;
      ctx.beginPath();
      ctx.moveTo(sx - 35, 0);
      ctx.lineTo(sx + 45, 0);
      ctx.lineTo(sx + 135, H * 0.78);
      ctx.lineTo(sx - 10, H * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Reef shelf silhouette floor
    ctx.fillStyle = "#03101d";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 585);
    ctx.quadraticCurveTo(220, 555, 420, 592);
    ctx.quadraticCurveTo(640, 620, 820, 578);
    ctx.quadraticCurveTo(920, 560, W, 585);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Swaying bioluminescent coral fronds
    const swayScale = prefersReducedMotion() ? 0 : 1;
    for (const f of coralFronds) {
      const sway = Math.sin(state.time * 1.3 + f.phase) * 12 * swayScale;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.moveTo(f.x - f.w / 2, H);
      ctx.quadraticCurveTo(f.x + sway * 0.5, H - f.h * 0.5, f.x + sway, H - f.h);
      ctx.quadraticCurveTo(f.x + f.w / 2 + sway * 0.5, H - f.h * 0.45, f.x + f.w / 2, H);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting plankton
    for (const p of plankton) {
      ctx.fillStyle = `hsla(${p.hue}, 90%, 72%, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGates() {
    for (const gate of state.gates) {
      const isUnlocked = gate.unlocked;
      const isActive = gate.active && !isUnlocked;

      ctx.save();
      ctx.translate(gate.x, gate.y);

      // Luminous link conduits from resonating bells to active gate
      if (isActive) {
        for (const note of gate.chord) {
          const bell = state.bells.find((b) => b.note === note);
          if (bell && bell.resonance > 0) {
            ctx.save();
            ctx.strokeStyle = bell.color;
            ctx.globalAlpha = 0.28 + 0.22 * Math.sin(state.time * 6);
            ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(bell.x - gate.x, bell.y - gate.y);
            ctx.lineTo(0, 12);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Gate arch frame
      const archW = Math.max(210, gate.chord.length * 60 + 44);
      const archH = 74;

      if (gate.unlockAnim > 0) {
        const expand = (1 - gate.unlockAnim) * 44;
        ctx.save();
        ctx.strokeStyle = "#7ef9c8";
        ctx.globalAlpha = gate.unlockAnim * 0.7;
        ctx.lineWidth = 3;
        roundRect(ctx, -archW / 2 - expand, -archH / 2 - expand * 0.45, archW + expand * 2, archH + expand * 0.9, 20);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = isUnlocked
        ? "rgba(22, 92, 86, 0.55)"
        : isActive
        ? "rgba(8, 32, 54, 0.85)"
        : "rgba(6, 18, 32, 0.55)";
      ctx.strokeStyle = isUnlocked
        ? "#7ef9c8"
        : isActive
        ? "#48f5e6"
        : "rgba(141, 185, 204, 0.25)";
      ctx.lineWidth = isActive || isUnlocked ? 2.5 : 1.5;

      roundRect(ctx, -archW / 2, -archH / 2, archW, archH, 16);
      ctx.fill();
      ctx.stroke();

      // Gate title
      ctx.fillStyle = isUnlocked ? "#7ef9c8" : isActive ? "#e6fbff" : "#6c8b9c";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        isUnlocked ? `${gate.label.toUpperCase()} • UNLOCKED` : `${gate.label.toUpperCase()} • CHORD`,
        0,
        -16
      );

      // Chord note chips inside the gate
      const spacing = 54;
      const startX = -((gate.chord.length - 1) * spacing) / 2;
      gate.chord.forEach((note, idx) => {
        const nx = startX + idx * spacing;
        const ny = 12;
        const matchingBell = state.bells.find((b) => b.note === note);
        const lit = isUnlocked || (matchingBell && matchingBell.resonance > 0);

        ctx.beginPath();
        ctx.arc(nx, ny, 18, 0, Math.PI * 2);
        ctx.fillStyle = lit
          ? matchingBell
            ? matchingBell.color
            : "#7ef9c8"
          : "rgba(255, 255, 255, 0.06)";
        ctx.fill();
        ctx.strokeStyle = lit ? "#ffffff" : "rgba(141, 185, 204, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = lit ? "#031524" : "#9dc3d4";
        ctx.font = "800 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(note, nx, ny + 0.5);
      });

      ctx.restore();
    }
  }

  function drawBells() {
    const activeGate = getActiveGate();
    const crystalPos = getCrystalWorldPos();

    if (state.mode === "playing" && state.hoverBellIndex >= 0 && state.bells[state.hoverBellIndex]) {
      const hovered = state.bells[state.hoverBellIndex];
      ctx.save();
      ctx.strokeStyle = hovered.color;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(crystalPos.x, crystalPos.y);
      ctx.lineTo(hovered.x, hovered.y);
      ctx.stroke();
      ctx.restore();
    }

    state.bells.forEach((bell, idx) => {
      const isHover = idx === state.hoverBellIndex;
      const isResonating = bell.resonance > 0;
      const inActiveChord = activeGate && activeGate.chord.includes(bell.note);
      const scale = 1 + bell.hitScale * 0.22 + (isHover ? 0.08 : 0);

      ctx.save();
      ctx.translate(bell.x, bell.y);
      ctx.scale(scale, scale);

      // Outer resonance countdown arc
      if (isResonating) {
        const pct = bell.resonance / bell.maxResonance;
        ctx.beginPath();
        ctx.arc(0, 0, bell.radius + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.strokeStyle = bell.color;
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Soft bioluminescent aura
      const auraGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, bell.radius + 18);
      auraGrad.addColorStop(0, isResonating ? bell.color : "rgba(72,245,230,0.22)");
      auraGrad.addColorStop(1, "rgba(72,245,230,0)");
      ctx.fillStyle = auraGrad;
      ctx.globalAlpha = isResonating ? 0.55 : isHover ? 0.42 : 0.2;
      ctx.beginPath();
      ctx.arc(0, 0, bell.radius + 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Coral bell body
      const hc = Boolean(state.prefs && state.prefs.highContrast);
      ctx.beginPath();
      ctx.arc(0, 0, bell.radius, 0, Math.PI * 2);
      ctx.fillStyle = isResonating ? bell.color : hc ? "#020b16" : "#09253e";
      ctx.fill();
      ctx.lineWidth = hc ? (isHover ? 4 : 3) : isHover ? 3 : 2;
      ctx.strokeStyle = isResonating ? "#ffffff" : hc ? "#ffffff" : bell.color;
      ctx.stroke();

      // Subtle chord-member beacon ring if needed in active chord
      if (inActiveChord && !isResonating) {
        const pulse = 0.45 + 0.3 * Math.sin(state.time * 4.5 + idx);
        ctx.beginPath();
        ctx.arc(0, 0, bell.radius + 5, 0, Math.PI * 2);
        ctx.strokeStyle = bell.color;
        ctx.globalAlpha = pulse;
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      // Note text
      ctx.fillStyle = isResonating ? "#031524" : inActiveChord ? "#e6fbff" : "#8db9cc";
      ctx.font = "800 15px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bell.note, 0, -1);

      // Keybind badge
      ctx.beginPath();
      ctx.arc(bell.radius * 0.72, -bell.radius * 0.72, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#041220";
      ctx.fill();
      ctx.strokeStyle = bell.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = bell.color;
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.fillText(String(bell.keyIndex), bell.radius * 0.72, -bell.radius * 0.72 + 0.5);

      ctx.restore();
    });
  }

  function drawBarriers() {
    for (const bar of state.barriers) {
      // Draw subtle patrol rail track behind the moving barrier
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      if (bar.mode === "horizontal" && bar.ampX > 0) {
        ctx.beginPath();
        ctx.moveTo(bar.cx - bar.ampX, bar.cy);
        ctx.lineTo(bar.cx + bar.ampX, bar.cy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(bar.cx - bar.ampX, bar.cy, 3, 0, Math.PI * 2);
        ctx.arc(bar.cx + bar.ampX, bar.cy, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (bar.mode === "vertical" && bar.ampY > 0) {
        ctx.beginPath();
        ctx.moveTo(bar.cx, bar.cy - bar.ampY);
        ctx.lineTo(bar.cx, bar.cy + bar.ampY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(bar.cx, bar.cy - bar.ampY, 3, 0, Math.PI * 2);
        ctx.arc(bar.cx, bar.cy + bar.ampY, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (bar.mode === "orbit" && (bar.ampX > 0 || bar.ampY > 0)) {
        ctx.beginPath();
        ctx.ellipse(bar.cx, bar.cy, Math.max(1, bar.ampX), Math.max(1, bar.ampY), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(bar.x, bar.y);

      const hw = bar.w / 2;
      const hh = bar.h / 2;

      // Danger glow
      ctx.shadowColor = bar.flash > 0 ? "#ff5b73" : "rgba(226, 232, 240, 0.35)";
      ctx.shadowBlur = bar.flash > 0 ? 18 : 10;

      // Calcified coral bar
      const grad = ctx.createLinearGradient(-hw, -hh, hw, hh);
      if (bar.flash > 0) {
        grad.addColorStop(0, "#ff7a9e");
        grad.addColorStop(1, "#ff5b73");
      } else {
        grad.addColorStop(0, "#cbd5e1");
        grad.addColorStop(0.5, "#f1f5f9");
        grad.addColorStop(1, "#94a3b8");
      }
      ctx.fillStyle = grad;
      roundRect(ctx, -hw, -hh, bar.w, bar.h, 8);
      ctx.fill();

      ctx.shadowBlur = 0;
      const hc = Boolean(state.prefs && state.prefs.highContrast);
      ctx.strokeStyle = bar.flash > 0 ? "#ffffff" : hc ? "#ffffff" : "#475569";
      ctx.lineWidth = hc ? 2.5 : 1.5;
      ctx.stroke();

      // Crystalline calcified ridges along barrier
      ctx.strokeStyle = "rgba(15, 23, 42, 0.32)";
      ctx.lineWidth = 1.5;
      const steps = Math.max(2, Math.floor(Math.max(bar.w, bar.h) / 26));
      for (let i = 1; i < steps; i++) {
        if (bar.w >= bar.h) {
          const sx = -hw + (bar.w * i) / steps;
          ctx.beginPath();
          ctx.moveTo(sx, -hh + 3);
          ctx.lineTo(sx - 4, hh - 3);
          ctx.stroke();
        } else {
          const sy = -hh + (bar.h * i) / steps;
          ctx.beginPath();
          ctx.moveTo(-hw + 3, sy);
          ctx.lineTo(hw - 3, sy - 4);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawPulses() {
    for (const p of state.pulses) {
      // Trail
      for (let i = 0; i < p.trail.length; i++) {
        const t = p.trail[i];
        const alpha = ((i + 1) / p.trail.length) * 0.45;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(t.x, t.y, p.radius * ((i + 1) / p.trail.length) * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBeamAndCrystal() {
    const { x, y, angle, halfLen } = state.beam;

    // Fulcrum pedestal
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#0a2a44";
    ctx.strokeStyle = "rgba(72, 245, 230, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, 58);
    ctx.lineTo(0, 6);
    ctx.lineTo(22, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pivot glow
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#48f5e6";
    ctx.fill();

    // Tilt-angle arc gauge below fulcrum
    const gaugeR = 36;
    const minA = Math.PI / 2 - state.beam.maxAngle;
    const maxA = Math.PI / 2 + state.beam.maxAngle;
    ctx.beginPath();
    ctx.arc(0, 0, gaugeR, minA, maxA);
    ctx.strokeStyle = "rgba(141, 185, 204, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const markerAngle = Math.PI / 2 - angle;
    const dangerTilt = Math.abs(angle) / state.beam.maxAngle > 0.72;
    ctx.beginPath();
    ctx.arc(Math.cos(markerAngle) * gaugeR, Math.sin(markerAngle) * gaugeR, 4, 0, Math.PI * 2);
    ctx.fillStyle = dangerTilt ? "#ff5b73" : "#7ef9c8";
    ctx.fill();
    ctx.restore();

    // Tilting beam
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Safe center zone highlight
    const safeHalf = halfLen * 0.45;
    ctx.fillStyle = "rgba(126, 249, 200, 0.16)";
    roundRect(ctx, -safeHalf, -10, safeHalf * 2, 20, 6);
    ctx.fill();

    // Main beam body
    const beamGrad = ctx.createLinearGradient(-halfLen, 0, halfLen, 0);
    beamGrad.addColorStop(0, "#ff7a9e");
    beamGrad.addColorStop(0.22, "#48f5e6");
    beamGrad.addColorStop(0.5, "#7ef9c8");
    beamGrad.addColorStop(0.78, "#48f5e6");
    beamGrad.addColorStop(1, "#ff7a9e");

    ctx.fillStyle = "#082238";
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 3;
    roundRect(ctx, -halfLen, -7, halfLen * 2, 14, 7);
    ctx.fill();
    ctx.stroke();

    // Center tick
    ctx.fillStyle = "#7ef9c8";
    ctx.fillRect(-2, -11, 4, 22);

    // Edge warning caps
    const dangerRatio = Math.abs(state.crystal.offset) / halfLen;
    if (dangerRatio > 0.68) {
      ctx.fillStyle = `rgba(255, 91, 115, ${0.4 + 0.4 * Math.sin(state.time * 16)})`;
      ctx.beginPath();
      ctx.arc(state.crystal.offset > 0 ? halfLen : -halfLen, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Fragile Crystal Payload
    const cPos = getCrystalWorldPos();
    ctx.save();
    ctx.translate(cPos.x, cPos.y);
    ctx.rotate(angle * 0.7);

    const flash = state.crystal.flashTimer > 0;
    ctx.shadowColor = flash ? "#ff5b73" : "#48f5e6";
    ctx.shadowBlur = flash ? 22 : 16;

    // Diamond crystal shape
    const r = state.crystal.radius;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.35);
    ctx.lineTo(r * 0.95, 0);
    ctx.lineTo(0, r * 1.15);
    ctx.lineTo(-r * 0.95, 0);
    ctx.closePath();

    const cGrad = ctx.createLinearGradient(-r, -r, r, r);
    if (flash) {
      cGrad.addColorStop(0, "#ffffff");
      cGrad.addColorStop(1, "#ff5b73");
    } else {
      cGrad.addColorStop(0, "#e6fbff");
      cGrad.addColorStop(0.5, "#48f5e6");
      cGrad.addColorStop(1, "#a78bfa");
    }
    ctx.fillStyle = cGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Facet line
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.35);
    ctx.lineTo(0, r * 1.15);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
  }

  function drawEffects() {
    // Ripples
    for (const rp of state.ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const pt of state.particles) {
      ctx.save();
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating feedback text
    for (const ft of state.floatingTexts) {
      ctx.save();
      ctx.fillStyle = ft.color;
      ctx.globalAlpha = Math.min(1, ft.life / ft.maxLife);
      ctx.font = "700 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawBanner() {
    const lvl = currentLevel();
    ctx.save();
    ctx.fillStyle = "rgba(4, 16, 30, 0.72)";
    ctx.strokeStyle = "rgba(72, 245, 230, 0.25)";
    ctx.lineWidth = 1;
    roundRect(ctx, 16, 14, 275, 48, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#48f5e6";
    ctx.font = "800 12px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`SHELF ${lvl.id}: ${lvl.name.toUpperCase()}`, 28, 33);

    ctx.fillStyle = "#8db9cc";
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.fillText(
      lvl.barriers.length === 0 ? "Calm Waters • 0 Barriers" : `${lvl.barriers.length} Calcifying Barriers Active`,
      28,
      50
    );

    // Tide surge countdown pill (top-right)
    if (lvl.surgePeriod > 0) {
      const surgeWarning = state.surgeTimer < 1.6 || state.surgeActiveTimer > 0;
      ctx.fillStyle = surgeWarning ? "rgba(50, 184, 255, 0.22)" : "rgba(4, 16, 30, 0.72)";
      ctx.strokeStyle = surgeWarning ? "#32b8ff" : "rgba(72, 245, 230, 0.25)";
      roundRect(ctx, W - 210, 14, 194, 42, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = surgeWarning ? "#e6fbff" : "#8db9cc";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        state.surgeActiveTimer > 0
          ? "TIDE SURGE ACTIVE!"
          : `Next Tide Surge: ${state.surgeTimer.toFixed(1)}s`,
        W - 26,
        39
      );
    }

    // Bottom hint pill
    ctx.fillStyle = "rgba(4, 16, 30, 0.68)";
    roundRect(ctx, 160, H - 36, W - 320, 26, 8);
    ctx.fill();
    ctx.fillStyle = "#a5d3e6";
    ctx.font = "600 11.5px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(lvl.tip, W / 2, H - 19);

    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function render() {
    ctx.save();
    if (state.screenShake > 0 && !prefersReducedMotion()) {
      const mag = state.screenShake * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();
    drawGates();
    drawBarriers();
    drawPulses();
    drawBells();
    drawBeamAndCrystal();
    drawEffects();
    drawBanner();

    ctx.restore();
  }

  // Main animation loop
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.04, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Pointer & Keyboard Input
  function getCanvasCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * W,
      y: ((evt.clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener("mousemove", (evt) => {
    const { x, y } = getCanvasCoords(evt);
    state.hoverBellIndex = state.bells.findIndex(
      (b) => Math.hypot(x - b.x, y - b.y) <= b.radius + 10
    );
    canvas.style.cursor =
      state.mode === "playing" && state.hoverBellIndex !== -1 ? "pointer" : "crosshair";
  });

  canvas.addEventListener("mouseleave", () => {
    state.hoverBellIndex = -1;
    canvas.style.cursor = "crosshair";
  });

  canvas.addEventListener("mousedown", (evt) => {
    if (state.mode !== "playing") return;
    const { x, y } = getCanvasCoords(evt);
    const idx = state.bells.findIndex((b) => Math.hypot(x - b.x, y - b.y) <= b.radius + 12);
    if (idx !== -1) {
      firePulseAtBell(idx);
    }
  });

  function cycleSpeedMultiplier() {
    const idx = SPEED_OPTIONS.indexOf(state.prefs.speedMultiplier);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    state.prefs = Storage.savePreferences({ ...state.prefs, speedMultiplier: next });
    btnSpeed.textContent = `Tempo: ${formatSpeedLabel(next)}`;
    audio.ensureContext();
    audio.playUIClick();
    if (state.mode === "playing") {
      addFloatingText(W / 2, 110, `Tempo ${formatSpeedLabel(next)}`, "#48f5e6");
    }
    return next;
  }

  function toggleHighContrast() {
    const next = !state.prefs.highContrast;
    state.prefs = Storage.savePreferences({ ...state.prefs, highContrast: next });
    document.body.classList.toggle("high-contrast", next);
    btnContrast.textContent = next ? "Contrast: ON" : "Contrast: OFF";
    btnContrast.setAttribute("aria-pressed", String(next));
    audio.ensureContext();
    audio.playUIClick();
    return next;
  }

  function toggleAudioMute() {
    const muted = audio.toggleMute();
    state.prefs = Storage.savePreferences({ ...state.prefs, muted });
    btnMute.textContent = muted ? "Audio: OFF" : "Audio: ON";
    btnMute.setAttribute("aria-pressed", String(muted));
    if (!muted) {
      audio.playUIClick();
    }
    return muted;
  }

  window.addEventListener("keydown", (evt) => {
    if (evt.ctrlKey || evt.metaKey || evt.altKey) return;
    const k = evt.key.toLowerCase();
    if (k === "a" || evt.key === "ArrowLeft") {
      state.keys.left = true;
    } else if (k === "d" || evt.key === "ArrowRight") {
      state.keys.right = true;
    } else if (k === "r") {
      audio.ensureContext();
      audio.playUIClick();
      loadLevel(state.levelIndex);
    } else if (k === "m") {
      toggleAudioMute();
    } else if (k === "t") {
      cycleSpeedMultiplier();
    } else if (k === "h") {
      toggleHighContrast();
    } else if (k === "p") {
      if (state.mode === "playing" || state.mode === "paused") {
        audio.playUIClick();
        togglePause();
      }
    } else if (k === "l") {
      if (state.mode === "level_select") {
        closeLevelSelect();
      } else {
        openLevelSelect();
      }
    } else if (evt.key === "Escape") {
      if (state.mode === "level_select") {
        closeLevelSelect();
      } else if (state.mode === "playing" || state.mode === "paused") {
        audio.playUIClick();
        togglePause();
      }
    } else if (k >= "1" && k <= "6") {
      const idx = Number(k) - 1;
      if (state.mode === "playing" && idx < state.bells.length) {
        firePulseAtBell(idx);
      }
    } else if (evt.key === "Enter" || evt.key === " ") {
      const activeTag = document.activeElement && document.activeElement.tagName;
      if (activeTag === "BUTTON") return;
      if (state.mode !== "playing" && !btnPrimary.classList.contains("hidden")) {
        evt.preventDefault();
        btnPrimary.click();
      }
    }
  });

  window.addEventListener("blur", clearTiltInputs);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.mode === "playing") {
      pauseGame();
    } else if (!document.hidden) {
      lastTs = performance.now();
    }
  });

  canvas.addEventListener(
    "wheel",
    (evt) => {
      if (state.mode !== "playing") return;
      const delta = Math.abs(evt.deltaX) > Math.abs(evt.deltaY) ? evt.deltaX : evt.deltaY;
      if (delta === 0) return;
      evt.preventDefault();
      state.beam.angularVel = Mechanics.clamp(
        state.beam.angularVel + Math.sign(delta) * 0.14,
        -1.6,
        1.6
      );
    },
    { passive: false }
  );

  window.addEventListener("keyup", (evt) => {
    const k = evt.key.toLowerCase();
    if (k === "a" || evt.key === "ArrowLeft") {
      state.keys.left = false;
    } else if (k === "d" || evt.key === "ArrowRight") {
      state.keys.right = false;
    }
  });

  // Top bar & touch tilt buttons
  btnPause.addEventListener("click", () => {
    audio.ensureContext();
    audio.playUIClick();
    togglePause();
  });
  btnSpeed.addEventListener("click", () => cycleSpeedMultiplier());
  btnLevels.addEventListener("click", () => {
    audio.playUIClick();
    openLevelSelect();
  });
  btnRestart.addEventListener("click", () => {
    audio.ensureContext();
    audio.playUIClick();
    loadLevel(state.levelIndex);
  });
  btnMute.addEventListener("click", () => toggleAudioMute());
  btnContrast.addEventListener("click", () => toggleHighContrast());

  function bindHoldButton(el, side) {
    const down = (e) => {
      e.preventDefault();
      state.touchTilt[side] = true;
    };
    const up = () => {
      state.touchTilt[side] = false;
    };
    el.addEventListener("mousedown", down);
    el.addEventListener("mouseleave", up);
    el.addEventListener("touchstart", down, { passive: false });
    el.addEventListener("pointercancel", up);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchend", up);
    window.addEventListener("touchcancel", up);
  }
  bindHoldButton(btnTiltLeft, "left");
  bindHoldButton(btnTiltRight, "right");

  // Initialize
  loadLevel(0);
  openMenu();
  requestAnimationFrame(loop);
})();
