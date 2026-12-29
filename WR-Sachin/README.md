# Glacier Hypsometer

A 2D canvas-based alpine survival and physics game centered around atmospheric pressure, altitude, and hypsometer measurements.

## Phase 01 – Project Foundation

### Structure
- `index.html` – Application shell, canvas, and HUD
- `style.css` – Layout and glacier-themed styling
- `script.js` – Application entry point
- `game.js` – Core game loop (`requestAnimationFrame`), canvas rendering, and state management
- `player.js` – Player entity and movement/gravity integration
- `physics.js` – Gravity and AABB collision helpers
- `hypsometer.js` – Altitude, atmospheric pressure, and boiling point simulation
- `hazards.js` – Environmental hazard manager
- `levels.js` – Level data and terrain rendering
- `ui.js` – HUD and overlay management

### Running Locally
Serve the directory with any static HTTP server (required for ES modules), for example:
```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.
