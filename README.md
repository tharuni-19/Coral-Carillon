# G1065: Coral Carillon

**Coral Carillon** is a bioluminescent reef physics and musical-timing puzzle game spanning 10 handcrafted shelves (`Whispering Shallows` through `Crown of the Carillon`). Balance a fragile harmonic crystal on a pivoting beam while launching acoustic pulses at tuned coral bells to ring active gate chords and avoid calcifying tide barriers.

## Gameplay & Mechanics

- **Beam & Crystal Balance**: Ocean currents and pulse recoil tilt the fulcrum beam (`maxAngle = 0.48 rad`). Keep the crystal payload from sliding past the beam's edges while keeping integrity above zero.
- **Harmonic Gates**: Each shelf presents one or more acoustic gates requiring simultaneous resonance across specific pitched bells (`resonanceTime` countdown rings). Striking decoy bells outside the active chord costs **10%** crystal integrity and adds destabilizing torque.
- **Calcifying Tide Barriers**: Patrolling barriers move along `horizontal`, `vertical`, or `orbit` tracks (marked with dashed rails). Swept pulse collisions deduct **20%** crystal integrity.
- **Tide Surges**: Deeper shelves (Levels 6–10) periodically unleash directional Tide Surges preceded by an early 1.5s visual and audio warning chime.

## Scoring & Star Ratings

Each cleared shelf records your best completion time, crystal integrity, and a **1–3 star rating** persisted in `localStorage`:

- **3 Stars**: Finish with `>= 80%` crystal integrity, `0` barrier hits, and `0` dissonant bell strikes.
- **2 Stars**: Finish with `>= 50%` crystal integrity and at most `1` barrier hit.
- **1 Star**: Complete all acoustic gates on the shelf.

## Controls & Accessibility

| Action | Input |
| :--- | :--- |
| Tilt Beam Left / Right | `A` / `D`, `←` / `→`, Mouse Wheel, or On-Screen Hold Buttons |
| Strike Coral Bell | Click Bell on Canvas or Keys `1`–`6` |
| Pause / Resume | `P`, `Esc`, or **Pause** button (auto-pauses on tab hide) |
| Cycle Tempo (`0.8x` / `1.0x` / `1.25x`) | `T` or **Tempo** button |
| Level Select (with Shelf Stars & Reset) | `L` or **Levels** button |
| High Contrast Mode | `H` or **Contrast** button |
| Mute / Unmute Synthesizer | `M` or **Audio** button |
| Instant Restart Shelf | `R` or **Restart** button |

- **High Contrast & Reduced Motion**: Toggle High Contrast via `H` for bold outlines and deep abyssal backgrounds; honors `prefers-reduced-motion` by disabling screen shake, pulse transitions, and floating plankton sway.
- **Keyboard & Screen Reader Support**: Includes ARIA `dialog` modal roles, `aria-live="polite"` HUD status updates, `aria-pressed` toggle states, and clear `:focus-visible` outlines.

## Project Structure

- `G1065 Coral Carillon/index.html` — HUD shell, canvas stage, touch tilt bar, and modal container.
- `G1065 Coral Carillon/style.css` — Deep-reef glassmorphic styling, High Contrast theme, responsive breakpoints, and focus rings.
- `G1065 Coral Carillon/js/levels.js` — 10-shelf campaign definitions and `validateLevel` / `validateAllLevels`.
- `G1065 Coral Carillon/js/audio.js` — Web Audio API polyphonic bell synthesizer (`CarillonAudio`, `NOTE_FREQS`).
- `G1065 Coral Carillon/js/storage.js` — Versioned `localStorage` persistence with legacy migration and preferences.
- `G1065 Coral Carillon/js/mechanics.js` — Pure kinematics, swept barrier collision, chord matching, and star scoring.
- `G1065 Coral Carillon/js/game.js` — Main `requestAnimationFrame` canvas loop, input bindings, and HUD synchronization.
- `tests/*.test.js` — Zero-dependency automated Node test suite.

## Running Locally & Testing

Serve `G1065 Coral Carillon/index.html` over any static local server (or open directly in a modern Chromium/Firefox/Edge browser):

```bash
npx serve "G1065 Coral Carillon"
```

Run the syntax verification and Node test suite (requires Node.js 18+):

```bash
npm run lint:syntax
npm test
```
