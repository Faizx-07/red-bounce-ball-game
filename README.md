# Roll & Bounce Adventure! - Red Ball 2D

A vibrant, kid-friendly 2D physics platformer web application built with HTML5 Canvas, modern CSS3, and modular ES6+ JavaScript. Faithfully styled after visual designs created in Google Stitch.

![Red Ball Adventure](assets/stitch_screen_1.png)

---

## 🌟 Key Features

- **Red Bounce Ball Physics**:
  - Smooth 2D rigid-body circle physics with gravity, momentum, friction, and natural restitution.
  - Dynamic **squash-and-stretch** deformation on jumps and landings.
  - Real-time rolling rotation synchronized with horizontal velocity.
  - Expressive cartoon facial features with directional eyes and rosy cheeks.
  - Responsive keyboard controls (`WASD` / `Arrow Keys` + `Space`) and on-screen mobile/tablet touch D-pad.

- **4 Progressive Kid-Friendly Worlds**:
  1. **Level 1: Sunny Meadow**: Rolling hills, gentle gaps, 8 collectible golden stars, checkpoint flag, and the finish flag.
  2. **Level 2: Bouncy Canyons**: Pushable wooden crates to scale high cliffs, elevated islands, and super-bouncy mushroom trampolines.
  3. **Level 3: The Rolling Hills**: Moving mechanical cog platforms over water hazards, checkpoint flags, and patrolling grumpy "Blocky" enemies that squish when jumped on.
  4. **Level 4 (Boss Battle): Boulder Mountain**: Face off against **Rocky The Giant Boulder**! Trick him into slamming the sturdy bedrock walls, stun him with dizzy stars, and stomp his head 3 times to save the kingdom.

- **Procedural Web Audio API Synthesizer**:
  - Elastic cartoon jump boings, crystal coin/star chimes, soft landings, mushroom springs, enemy pops, water splashes, sub-bass boulder thuds, dizzy chimes, and celebratory victory fanfares.
  - Fully wired to HUD audio mute/unmute button with zero external audio file dependencies.

- **UI & HUD Layer**:
  - Glassmorphism top HUD with player lives (❤️ ❤️ ❤️), star counter, and clickable level selector pill.
  - Full modal dialogs: Start Screen, Level Select, Pause Menu, Victory, Game Over, and Grand Champion modals.

---

## 🕹️ Controls

| Action | Desktop Keyboard | On-Screen Touch |
|---|---|---|
| **Move Left** | `ArrowLeft` or `A` | `◀` Button |
| **Move Right** | `ArrowRight` or `D` | `▶` Button |
| **Jump** | `Space`, `ArrowUp`, or `W` | `JUMP` Button |
| **Pause / Resume** | `Esc` or `P` | `⏸️` HUD Button |
| **Restart Level** | `R` | `↺` HUD Button |
| **Select Level** | Click Level Name or `🗺️` | `🗺️` HUD Button |

---

## 🚀 Running Locally

You can serve the game using any static file HTTP server:

### Using Python:
```bash
python -m http.server 8080
```
Then open [http://localhost:8080](http://localhost:8080) in your browser.

### Using Node.js:
```bash
npx serve .
```

### Using Docker:
```bash
docker build -t red-bounce-ball .
docker run -p 8080:8080 red-bounce-ball
```

---

## 📁 Project Structure

```
├── assets/
│   ├── stitch_screen_1.png     # Visual design reference - Gameplay
│   ├── stitch_screen_2.png     # Visual design reference - Boss Battle
│   ├── stitch_screen_1.html    # Original Stitch HTML specification
│   └── stitch_screen_2.html    # Original Stitch HTML specification
├── js/
│   ├── audio.js                # Procedural Web Audio API sound synthesizer
│   ├── entities.js             # Stars, Crates, BouncyPads, MovingPlatforms, Enemies, Boss & Particles
│   ├── game.js                 # Game engine, collision resolution, camera & render loop
│   ├── levels.js               # Level designs & entity placement
│   └── player.js               # Red Ball rigid-body physics, squash & stretch
├── Dockerfile                  # Containerized Nginx deployment
├── .dockerignore
├── .gitignore
├── index.html                  # Main game markup, HUD and modal screens
├── style.css                   # Responsive styles, animations and touch controls
└── README.md
```

---

## 📄 License

MIT License. Designed and built with ❤️.
