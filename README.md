# Eclipse Requiem System Architecture Engine

This pre-production sandbox validates the core emotional, narrative, and combat feedback loop of **Eclipse Requiem** using a landscape mobile-first fullscreen HUD viewport.

---

## 🛠️ Operational Structure

### 📱 Fullscreen Landscape Mobile Viewport
- Coordinates absolute floating overlays on top of a responsive `<canvas>` background that scales to the device's width and height.
- Contains left status metrics (AP, Level, Sync, Instability), right status components (minimap sweeps, dynamic warning alarms), and center narrative boxes.

### 🎮 Virtual Joystick & Running Parallax
- Drag the bottom-left virtual joystick base, or press **A/D / Arrow keys** on desktop, to run through Aetherion.
- Parallax layers (scrolling stars, mid trees, perspective grid) update coordinates in real time.

### 🎵 Adaptive Web Audio OST Synth Engine
- Click **🔊 UNMUTE MUSIC** inside the central telemetry toast to hear synthesized soundscapes.
- Dynamically cycles chords and frequencies depending on your state:
  - *Exploration*: Relaxing chimes in A-minor.
  - *Combat / Sync Combo*: Tension chords.
  - *Campfire*: Soothing, cozy lofi arpeggios layered with crackling vinyl record static.
  - *Eclipse State*: Industrial sawtooth sweeps.
  - *Grief (Tragedy)*: Melancholy strings in slow-minor scale cello pitches (Early Summer Rain profile).

### 💬 Optional Branching Dialogue Overlay
- Click **💬 Talk NPC** to meet wandering characters. Choices slide up in glassmorphic cards directly inside the telemetry container, affecting synchronization and character alignment in real-time.
- **Wounded Scientist Dialogue**: Help her (decodes blueprints), ignore her, or pillage her supplies (adds resources but makes Scavengers hostile).
- **Scavenger Toll checkpoint**: Pay crystals, draw blades and fight, or sneak past.
- **Campfire talks**: Talk philosophically to your pet.

### 🥀 Tragedy Sacrifice Simulator
- Click **⚡ Death Scene** in the combat wheel to simulate companion sacrifice:
  - The viewport applies a gray sepia monochrome overlay.
  - Purple particle rain slides down the canvas continuously.
  - Companion fades to a translucent ghost.
  - Glowing memory flashback strings float up from the pet's spot.
  - Heartbeat slows to 48 bpm, AP is cut in half, and weapon state blocks Resonance/Eclipse transitions due to grief.
- Tap **💚 Recover** to stabilize timeline parameters and clear the grief filters.

---

## 🚀 Execution Instructions
1. Direct your browser to `http://localhost:8000`.
2. Turn on mobile landscape inspector view (optional) or interact in fullscreen.
3. Test out joystick runs, adapt titan shields, choose dialogue decisions, and toggle the unmuted soundtrack engine.
