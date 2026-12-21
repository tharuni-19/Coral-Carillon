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
