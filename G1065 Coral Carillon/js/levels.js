// 10-Level Campaign Definitions for G1065: Coral Carillon
(function (root) {
  const LEVELS = [
    {
      id: 1,
      name: "Whispering Shallows",
      subtitle: "Intro Shelf • Two-node carillon, calm waters, zero barriers",
      tip: "Balance the crystal with A/D (or ←/→). Click both bells (or press 1 & 2) to ring the C4–G4 chord!",
      beamHalfLen: 130,
      currentDrift: 0.14,
      currentFreq: 0.75,
      recoilTorque: 0.04,
      resonanceTime: 7.0,
      pulseSpeed: 540,
      surgePeriod: 0,
      surgeStrength: 0,
      bells: [
        { note: "C4", x: 320, y: 265, color: "#48f5e6" },
        { note: "G4", x: 680, y: 265, color: "#7ef9c8" },
      ],
      gates: [
        { x: 500, y: 88, chord: ["C4", "G4"], label: "Shallow Gate" },
      ],
      barriers: [],
    },
    {
      id: 2,
      name: "Calcifying Current",
      subtitle: "Shelf II • Moving calcifying tide barriers enter the reef",
      tip: "Time your bell strikes around the patrolling calcifying barriers while keeping the crystal centered!",
      beamHalfLen: 125,
      currentDrift: 0.24,
      currentFreq: 0.95,
      recoilTorque: 0.08,
      resonanceTime: 6.2,
      pulseSpeed: 550,
      surgePeriod: 0,
      surgeStrength: 0,
      bells: [
        { note: "C4", x: 255, y: 250, color: "#48f5e6" },
        { note: "E4", x: 500, y: 210, color: "#ffcf6e" },
        { note: "G4", x: 745, y: 250, color: "#7ef9c8" },
      ],
      gates: [
        { x: 500, y: 88, chord: ["C4", "E4", "G4"], label: "Tide Gate" },
      ],
      barriers: [
        { mode: "horizontal", cx: 390, cy: 365, ampX: 165, ampY: 0, speed: 1.55, phase: 0, w: 120, h: 20 },
        { mode: "horizontal", cx: 610, cy: 300, ampX: 175, ampY: 0, speed: 1.75, phase: Math.PI, w: 115, h: 20 },
      ],
    },
    {
      id: 3,
      name: "Twin Atoll Arch",
      subtitle: "Shelf III • Cross-channel barriers & stronger bell recoil",
      tip: "Striking outer bells nudges the beam. Counter-tilt smoothly as you thread the barriers.",
      beamHalfLen: 120,
      currentDrift: 0.28,
      currentFreq: 1.1,
      recoilTorque: 0.11,
      resonanceTime: 5.8,
      pulseSpeed: 560,
      surgePeriod: 0,
      surgeStrength: 0,
      bells: [
        { note: "D4", x: 210, y: 265, color: "#48f5e6" },
        { note: "F#4", x: 500, y: 200, color: "#ff7a9e" },
        { note: "A4", x: 790, y: 265, color: "#ffcf6e" },
      ],
      gates: [
        { x: 500, y: 88, chord: ["D4", "F#4", "A4"], label: "Arch Gate" },
      ],
      barriers: [
        { mode: "horizontal", cx: 500, cy: 385, ampX: 230, ampY: 0, speed: 1.8, phase: 0.4, w: 130, h: 20 },
        { mode: "vertical", cx: 340, cy: 300, ampX: 0, ampY: 68, speed: 2.0, phase: 0, w: 22, h: 90 },
        { mode: "vertical", cx: 660, cy: 300, ampX: 0, ampY: 68, speed: 2.0, phase: Math.PI, w: 22, h: 90 },
      ],
    },
    {
      id: 4,
      name: "Dissonant Reef",
      subtitle: "Shelf IV • 4 bells, 1 dissonant decoy — read the gate chord!",
      tip: "Only strike notes shown on the Acoustic Gate! Wrong notes jolt the beam and fade resonance.",
      beamHalfLen: 118,
      currentDrift: 0.31,
      currentFreq: 1.15,
      recoilTorque: 0.11,
      resonanceTime: 5.6,
      pulseSpeed: 575,
      surgePeriod: 0,
      surgeStrength: 0,
      bells: [
        { note: "C4", x: 190, y: 255, color: "#48f5e6" },
        { note: "Eb4", x: 395, y: 205, color: "#a78bfa" },
        { note: "G4", x: 605, y: 205, color: "#ff7a9e" },
        { note: "Bb4", x: 810, y: 255, color: "#ffcf6e" },
      ],
      gates: [
        { x: 500, y: 88, chord: ["C4", "Eb4", "Bb4"], label: "Minor 7th Gate" },
      ],
      barriers: [
        { mode: "horizontal", cx: 330, cy: 375, ampX: 160, ampY: 0, speed: 1.9, phase: 0, w: 120, h: 20 },
        { mode: "horizontal", cx: 670, cy: 375, ampX: 160, ampY: 0, speed: 1.9, phase: Math.PI, w: 120, h: 20 },
        { mode: "horizontal", cx: 500, cy: 290, ampX: 210, ampY: 0, speed: 1.45, phase: 1.2, w: 110, h: 20 },
      ],
    },
    {
      id: 5,
      name: "Twin-Gate Sanctum",
      subtitle: "Shelf V • Unlock two acoustic gates in sequence",
      tip: "Ring the left gate's chord first, then awaken the right gate's chord before currents tip you!",
      beamHalfLen: 116,
      currentDrift: 0.33,
      currentFreq: 1.25,
      recoilTorque: 0.12,
      resonanceTime: 5.5,
      pulseSpeed: 585,
      surgePeriod: 0,
      surgeStrength: 0,
      bells: [
        { note: "E4", x: 185, y: 265, color: "#48f5e6" },
        { note: "G#4", x: 390, y: 200, color: "#ff7a9e" },
        { note: "B4", x: 610, y: 200, color: "#7ef9c8" },
        { note: "D#5", x: 815, y: 265, color: "#ffcf6e" },
      ],
      gates: [
        { x: 345, y: 88, chord: ["E4", "B4"], label: "Outer Gate" },
        { x: 655, y: 88, chord: ["G#4", "B4", "D#5"], label: "Inner Sanctum" },
      ],
      barriers: [
        { mode: "horizontal", cx: 500, cy: 390, ampX: 250, ampY: 0, speed: 2.05, phase: 0, w: 125, h: 20 },
        { mode: "orbit", cx: 340, cy: 310, ampX: 110, ampY: 48, speed: 1.65, phase: 0.5, w: 96, h: 18 },
        { mode: "orbit", cx: 660, cy: 310, ampX: 110, ampY: 48, speed: -1.65, phase: 2.1, w: 96, h: 18 },
      ],
    },
    {
      id: 6,
      name: "Pendulum Trench",
      subtitle: "Shelf VI • Full 4-note Maj7 chord & orbiting barriers",
      tip: "All 4 bells form the F-Maj7 chord. Strike smoothly in rhythm between barrier orbits!",
      beamHalfLen: 112,
      currentDrift: 0.35,
      currentFreq: 1.35,
      recoilTorque: 0.12,
      resonanceTime: 5.8,
      pulseSpeed: 600,
      surgePeriod: 9.0,
      surgeStrength: 0.35,
      bells: [
        { note: "F4", x: 175, y: 245, color: "#48f5e6" },
        { note: "A4", x: 385, y: 195, color: "#7ef9c8" },
        { note: "C5", x: 615, y: 195, color: "#a78bfa" },
        { note: "E5", x: 825, y: 245, color: "#ffcf6e" },
      ],
      gates: [
        { x: 500, y: 88, chord: ["F4", "A4", "C5", "E5"], label: "Trench Maj7" },
      ],
      barriers: [
        { mode: "orbit", cx: 500, cy: 345, ampX: 225, ampY: 55, speed: 1.75, phase: 0, w: 115, h: 20 },
        { mode: "orbit", cx: 500, cy: 345, ampX: 225, ampY: 55, speed: 1.75, phase: Math.PI, w: 115, h: 20 },
        { mode: "horizontal", cx: 290, cy: 275, ampX: 95, ampY: 0, speed: 2.2, phase: 0.4, w: 85, h: 18 },
        { mode: "horizontal", cx: 710, cy: 275, ampX: 95, ampY: 0, speed: 2.2, phase: 2.6, w: 85, h: 18 },
      ],
    },
    {
      id: 7,
      name: "Coral Labyrinth",
      subtitle: "Shelf VII • 5-node carillon & staggered twin gates",
      tip: "Watch for Tide Surges! Brace the beam when the cyan surge warning pulses.",
      beamHalfLen: 108,
      currentDrift: 0.38,
      currentFreq: 1.4,
      recoilTorque: 0.13,
      resonanceTime: 5.2,
      pulseSpeed: 610,
      surgePeriod: 7.5,
      surgeStrength: 0.44,
      bells: [
        { note: "G4", x: 165, y: 275, color: "#48f5e6" },
        { note: "B4", x: 330, y: 205, color: "#ff7a9e" },
        { note: "D5", x: 500, y: 185, color: "#7ef9c8" },
        { note: "F#5", x: 670, y: 205, color: "#a78bfa" },
        { note: "A5", x: 835, y: 275, color: "#ffcf6e" },
      ],
      gates: [
        { x: 345, y: 88, chord: ["G4", "D5", "F#5"], label: "Coral Gate I" },
        { x: 655, y: 88, chord: ["B4", "D5", "A5"], label: "Coral Gate II" },
      ],
      barriers: [
        { mode: "horizontal", cx: 500, cy: 405, ampX: 260, ampY: 0, speed: 2.25, phase: 0, w: 120, h: 20 },
        { mode: "horizontal", cx: 500, cy: 330, ampX: 250, ampY: 0, speed: 1.95, phase: Math.PI, w: 120, h: 20 },
        { mode: "vertical", cx: 390, cy: 280, ampX: 0, ampY: 62, speed: 2.35, phase: 0.6, w: 20, h: 85 },
        { mode: "vertical", cx: 610, cy: 280, ampX: 0, ampY: 62, speed: 2.35, phase: 2.8, w: 20, h: 85 },
      ],
    },
    {
      id: 8,
      name: "Tidal Convergence",
      subtitle: "Shelf VIII • Rapid currents & 4-of-5 harmonic precision",
      tip: "Avoid C#4! Thread pulses past converging barriers to unlock the 4-note chord.",
      beamHalfLen: 105,
      currentDrift: 0.42,
      currentFreq: 1.5,
      recoilTorque: 0.14,
      resonanceTime: 5.0,
      pulseSpeed: 625,
      surgePeriod: 6.8,
      surgeStrength: 0.5,
      bells: [
        { note: "A3", x: 160, y: 260, color: "#48f5e6" },
        { note: "C#4", x: 325, y: 200, color: "#ff7a9e" },
        { note: "E4", x: 500, y: 180, color: "#7ef9c8" },
        { note: "G4", x: 675, y: 200, color: "#a78bfa" },
        { note: "B4", x: 840, y: 260, color: "#ffcf6e" },
      ],
      gates: [
        { x: 500, y: 88, chord: ["A3", "E4", "G4", "B4"], label: "Convergence Gate" },
      ],
      barriers: [
        { mode: "horizontal", cx: 340, cy: 395, ampX: 195, ampY: 0, speed: 2.4, phase: 0, w: 120, h: 20 },
        { mode: "horizontal", cx: 660, cy: 395, ampX: 195, ampY: 0, speed: 2.4, phase: Math.PI, w: 120, h: 20 },
        { mode: "orbit", cx: 340, cy: 285, ampX: 125, ampY: 45, speed: 2.0, phase: 0.3, w: 95, h: 18 },
        { mode: "orbit", cx: 660, cy: 285, ampX: 125, ampY: 45, speed: -2.0, phase: 1.9, w: 95, h: 18 },
      ],
    },
    {
      id: 9,
      name: "Abyssal Resonance",
      subtitle: "Shelf IX • 6-node carillon & dual 4-note sanctum gates",
      tip: "Six tuned coral bells! Lock both 4-note chords while surviving abyssal surges.",
      beamHalfLen: 100,
      currentDrift: 0.45,
      currentFreq: 1.6,
      recoilTorque: 0.14,
      resonanceTime: 5.0,
      pulseSpeed: 640,
      surgePeriod: 6.2,
      surgeStrength: 0.56,
      bells: [
        { note: "C4", x: 145, y: 280, color: "#48f5e6" },
        { note: "D4", x: 285, y: 215, color: "#7ef9c8" },
        { note: "E4", x: 425, y: 182, color: "#ffcf6e" },
        { note: "G4", x: 575, y: 182, color: "#ff7a9e" },
        { note: "A4", x: 715, y: 215, color: "#a78bfa" },
        { note: "B4", x: 855, y: 280, color: "#60a5fa" },
      ],
      gates: [
        { x: 340, y: 88, chord: ["C4", "E4", "G4", "B4"], label: "Abyss Gate I" },
        { x: 660, y: 88, chord: ["D4", "G4", "A4", "B4"], label: "Abyss Gate II" },
      ],
      barriers: [
        { mode: "horizontal", cx: 500, cy: 405, ampX: 270, ampY: 0, speed: 2.55, phase: 0, w: 125, h: 20 },
        { mode: "horizontal", cx: 500, cy: 338, ampX: 265, ampY: 0, speed: 2.25, phase: Math.PI, w: 125, h: 20 },
        { mode: "orbit", cx: 500, cy: 268, ampX: 215, ampY: 36, speed: 1.95, phase: 0.5, w: 100, h: 18 },
        { mode: "vertical", cx: 265, cy: 285, ampX: 0, ampY: 60, speed: 2.5, phase: 0, w: 20, h: 82 },
        { mode: "vertical", cx: 735, cy: 285, ampX: 0, ampY: 60, speed: 2.5, phase: Math.PI, w: 20, h: 82 },
      ],
    },
    {
      id: 10,
      name: "Crown of the Carillon",
      subtitle: "Shelf X • Grand Finale — master every current and harmonic gate",
      tip: "Final reef shelf! Balance with razor precision and harmonize both Grand Crown gates.",
      beamHalfLen: 96,
      currentDrift: 0.48,
      currentFreq: 1.72,
      recoilTorque: 0.15,
      resonanceTime: 4.8,
      pulseSpeed: 660,
      surgePeriod: 5.6,
      surgeStrength: 0.62,
      bells: [
        { note: "D4", x: 140, y: 282, color: "#48f5e6" },
        { note: "F#4", x: 280, y: 212, color: "#ff7a9e" },
        { note: "A4", x: 425, y: 178, color: "#7ef9c8" },
        { note: "C#5", x: 575, y: 178, color: "#ffcf6e" },
        { note: "E5", x: 720, y: 212, color: "#a78bfa" },
        { note: "G#5", x: 860, y: 282, color: "#60a5fa" },
      ],
      gates: [
        { x: 340, y: 88, chord: ["D4", "A4", "C#5", "E5"], label: "Crown Gate I" },
        { x: 660, y: 88, chord: ["F#4", "A4", "C#5", "G#5"], label: "Crown Gate II" },
      ],
      barriers: [
        { mode: "horizontal", cx: 330, cy: 408, ampX: 210, ampY: 0, speed: 2.65, phase: 0, w: 120, h: 20 },
        { mode: "horizontal", cx: 670, cy: 408, ampX: 210, ampY: 0, speed: 2.65, phase: Math.PI, w: 120, h: 20 },
        { mode: "orbit", cx: 500, cy: 325, ampX: 260, ampY: 42, speed: 2.15, phase: 0, w: 112, h: 18 },
        { mode: "orbit", cx: 500, cy: 325, ampX: 260, ampY: 42, speed: 2.15, phase: Math.PI, w: 112, h: 18 },
        { mode: "vertical", cx: 355, cy: 265, ampX: 0, ampY: 58, speed: 2.6, phase: 0.7, w: 20, h: 78 },
        { mode: "vertical", cx: 645, cy: 265, ampX: 0, ampY: 58, speed: 2.6, phase: 2.9, w: 20, h: 78 },
      ],
    },
  ];

  const VALID_BARRIER_MODES = new Set(["horizontal", "vertical", "orbit"]);

  /**
   * Validate a single shelf definition for structural and chord integrity.
   * @param {object} lvl
   * @returns {string[]} List of validation error messages (empty when valid).
   */
  function validateLevel(lvl) {
    const errors = [];
    if (!lvl || typeof lvl !== "object") {
      return ["Level entry must be an object"];
    }
    if (!Number.isInteger(lvl.id) || lvl.id < 1) {
      errors.push(`Invalid level id: ${lvl.id}`);
    }
    if (typeof lvl.name !== "string" || !lvl.name.trim()) {
      errors.push(`Level ${lvl.id}: name must be a non-empty string`);
    }
    if (!(lvl.beamHalfLen > 0)) {
      errors.push(`Level ${lvl.id}: beamHalfLen must be > 0`);
    }
    if (!(lvl.resonanceTime > 0)) {
      errors.push(`Level ${lvl.id}: resonanceTime must be > 0`);
    }
    if (!(lvl.pulseSpeed > 0)) {
      errors.push(`Level ${lvl.id}: pulseSpeed must be > 0`);
    }
    if (typeof lvl.surgePeriod !== "number" || lvl.surgePeriod < 0) {
      errors.push(`Level ${lvl.id}: surgePeriod must be >= 0`);
    }

    if (!Array.isArray(lvl.bells) || lvl.bells.length < 2) {
      errors.push(`Level ${lvl.id}: bells must contain at least 2 entries`);
    } else {
      const seenNotes = new Set();
      lvl.bells.forEach((b, idx) => {
        if (!b || typeof b.note !== "string" || !b.note.trim()) {
          errors.push(`Level ${lvl.id} bell[${idx}]: missing note`);
        } else if (seenNotes.has(b.note)) {
          errors.push(`Level ${lvl.id} bell[${idx}]: duplicate note ${b.note}`);
        } else {
          seenNotes.add(b.note);
        }
        if (!Number.isFinite(b && b.x) || !Number.isFinite(b && b.y)) {
          errors.push(`Level ${lvl.id} bell[${idx}]: invalid coordinates`);
        }
      });

      if (!Array.isArray(lvl.gates) || lvl.gates.length < 1) {
        errors.push(`Level ${lvl.id}: gates must contain at least 1 entry`);
      } else {
        lvl.gates.forEach((g, idx) => {
          if (!g || !Array.isArray(g.chord) || g.chord.length === 0) {
            errors.push(`Level ${lvl.id} gate[${idx}]: chord must be non-empty`);
            return;
          }
          for (const note of g.chord) {
            if (!seenNotes.has(note)) {
              errors.push(`Level ${lvl.id} gate[${idx}]: chord note ${note} missing from bells`);
            }
          }
        });
      }
    }

    if (!Array.isArray(lvl.barriers)) {
      errors.push(`Level ${lvl.id}: barriers must be an array`);
    } else {
      lvl.barriers.forEach((bar, idx) => {
        if (!bar || !VALID_BARRIER_MODES.has(bar.mode)) {
          errors.push(`Level ${lvl.id} barrier[${idx}]: unsupported mode ${bar && bar.mode}`);
        }
        if (!(bar && bar.w > 0) || !(bar && bar.h > 0)) {
          errors.push(`Level ${lvl.id} barrier[${idx}]: dimensions w and h must be > 0`);
        }
        if (!Number.isFinite(bar && bar.cx) || !Number.isFinite(bar && bar.cy)) {
          errors.push(`Level ${lvl.id} barrier[${idx}]: invalid center coordinates`);
        }
      });
    }

    return errors;
  }

  /**
   * Validate an array of shelf definitions, checking sequential IDs and per-level rules.
   * @param {object[]} levels
   * @returns {{ valid: boolean, errors: string[] }}
   */
  function validateAllLevels(levels = LEVELS) {
    const errors = [];
    if (!Array.isArray(levels) || levels.length === 0) {
      return { valid: false, errors: ["Levels list must be a non-empty array"] };
    }
    levels.forEach((lvl, idx) => {
      if (lvl && lvl.id !== idx + 1) {
        errors.push(`Level at index ${idx} has id ${lvl.id}; expected ${idx + 1}`);
      }
      errors.push(...validateLevel(lvl));
    });
    return { valid: errors.length === 0, errors };
  }

  root.CARILLON_LEVELS = LEVELS;
  root.validateCarillonLevel = validateLevel;
  root.validateCarillonLevels = validateAllLevels;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { LEVELS, validateLevel, validateAllLevels };
  }
})(typeof window !== "undefined" ? window : globalThis);
