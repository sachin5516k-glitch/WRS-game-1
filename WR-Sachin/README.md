# G1730: Glacier Hypsometer v1.0

An alpine survival and physics-puzzle platformer built with HTML5 Canvas and ES Modules. Ascend frozen cliffs, align barometric tubes, boil water to measure elevation, and bridge deep glacier crevasses while evading your 3-second delayed shadow and dynamic snow cornices.

## Controls
- **A / Left Arrow**: Move Left
- **D / Right Arrow**: Move Right
- **Space / W / Up Arrow**: Jump
- **Q / E**: Align Hypsometer Barometric Tubes
- **B**: Activate Boiler
- **M**: Measure Elevation & Activate Ice Bridge
- **R**: Instant Restart
- **Escape**: Pause / Resume

## Gameplay Instructions
1. Traverse the glacier platforms and reach the hypsometer assembly.
2. Use **Q** and **E** to align the two barometric tubes.
3. Press **B** to boil the water to the altitude-dependent boiling threshold.
4. Press **M** to measure the elevation step and deploy the temporary ice bridge across the crevasse.
5. Cross the bridge and reach the exit while avoiding your **3-second delayed shadow** and **falling snow cornices**.

## Levels
- **Level 1 – Tutorial Chamber**: Controlled glacier room with one major crevasse, basic hypsometer assembly, and delayed cornice cycles.
- **Level 2 – Split Icefields**: Large alpine icefield with split platform lanes, multiple crevasses, moving/crumbling platforms, and tighter cornice cycles.

## Installation & Running Locally
Serve the directory with any static HTTP server (required for ES modules):
```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

## Technical Documentation
- `index.html` – Application shell, canvas, HUD, main menu, and state overlays
- `style.css` – Cold-blue & white pixel-art-inspired styling
- `script.js` – Application entry point
- `game.js` – Core `requestAnimationFrame` loop, input handling, and state machine
- `player.js` – Custom-drawn animated mountaineer sprite and movement states
- `physics.js` – Gravity, acceleration, friction, and AABB platform collision
- `hypsometer.js` – Barometric tubes, boiling mechanics, and elevation measurement
- `hazards.js` – 3-second delayed shadow and dynamic snow cornices
- `levels.js` – Level definitions, platform types, and glacier environment rendering
- `ui.js` – Main menu, HUD, and pause/game-over overlays
- `audio.js` – Web Audio API procedural sound effects

## Credits
- **Sachin & WRS-game-1 Team** – Design, Physics, Pixel Art, and Audio
