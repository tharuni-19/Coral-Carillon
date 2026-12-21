const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const htmlPath = path.join(__dirname, "..", "G1065 Coral Carillon", "index.html");
const html = fs.readFileSync(htmlPath, "utf8");

test("index.html loads scripts in dependency order before game.js", () => {
  const expectedOrder = [
    "js/audio.js",
    "js/levels.js",
    "js/storage.js",
    "js/mechanics.js",
    "js/game.js",
  ];
  const indices = expectedOrder.map((src) => html.indexOf(`src="${src}"`));
  expectedOrder.forEach((src, i) => {
    assert.ok(indices[i] !== -1, `Expected script tag for ${src} in index.html`);
    if (i > 0) {
      assert.ok(indices[i] > indices[i - 1], `Expected ${src} after ${expectedOrder[i - 1]}`);
    }
  });
});

test("index.html contains all HUD, modal, and touch control hooks expected by game.js", () => {
  const requiredIds = [
    "game-canvas",
    "level-display",
    "gate-display",
    "time-display",
    "accuracy-display",
    "integrity-fill",
    "integrity-text",
    "hud-integrity",
    "btn-pause",
    "btn-speed",
    "btn-levels",
    "btn-mute",
    "btn-contrast",
    "btn-restart",
    "btn-tilt-left",
    "btn-tilt-right",
    "overlay",
    "level-grid",
    "btn-primary",
    "btn-secondary",
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `Expected element #${id} in index.html`);
  }
});
