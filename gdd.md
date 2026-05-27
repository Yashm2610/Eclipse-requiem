# Eclipse Requiem - Game Design Document (GDD)
*“The World Adapts Faster Than The Player.”*

> [!IMPORTANT]
> **Core Architecture Shift**: Transitioning the systems simulator from dashboard-admin panels to a mobile-HUD focused, fullscreen third-person third-person sandbox.

---

## 1. Dynamic Narrative & Optional Exploration
* **The Living World:** The protagonist is not a "Chosen One." They start weak with a fractured Soul Weapon and a single Primal Echo companion. The world does not freeze for dialogue; rather, narrative is dynamic and integrated directly into gameplay.
* **Optional Conversations:** Players can encounter wandering NPCs, researchers, or faction scouts in ruined biomes. Dialogue is 100% optional, preventing frozen cutscene loops.
  * *Consequence Matrix:* 
    * **Scenario 1 (Help)**: If the player heals a wounded scientist with a Sync Serum, she joins the colony, unlocking advanced bio-chemistry blueprints and resource synthesis.
    * **Scenario 2 (Ignore)**: If ignored or pillaged, she is recruited by the Iron Scavengers. Later, she builds heavy bio-weapons and mutated beasts that hunt the player.
* **The Campfire System:** Toggling camp during night shifts the viewport into a cozy campfire scene. The emotional narrative advances through voluntary, slice-of-life campfire dialogues that alter Synchronization and expose companion Trauma.

---

## 2. The Emotional Trauma & Soundtrack Engine
* **Permadeath & Grief Impact:** When a high-bond creature or companion dies in combat, the game executes structural, narrative, and mechanical changes:
  * **Audio Shift:** Environmental audio fades out, overriding the active track with a melancholic arrangement inspired by 'Early Summer Rain' (low-minor scale solo piano, ambient rain synthesis, fading string chords).
  * **Visual Bleed:** The canvas loses saturation, rain droplets slide down the screen, and the Timeline Instability index spikes. Faint memory flashbacks float up from the companion's spot.
  * **Mechanical Shock**: The player's Aether AP capacity is halved, and the weapon resonance fractures, disabling high-tier Eclipse state skills.
* **Adaptive OST Profiles (Web Audio API Synthesizer):**
  * *Exploration*: Minimalist minor-seventh synth pads and soft acoustic wind chimes.
  * *Combat Tension*: High-percussion, rising strings inspired by 'You Say Run' cadence.
  * *Betrayal*: Hollow, detuned piano chords with sliding frequencies.
  * *Grief/Tragedy*: Weeping string chords in slow tempos.
  * *Eclipse Transformation*: Distorted choir vocals, unstable industrial synth pulses.
  * *Campfire Lofi*: Cozy arpeggios layered with crackling vinyl record static.

---

## 3. Gameplay Mechanics & Adaptation Network
* **Titan Neural Adaptation:** Primordial Bosses change their defensive arrays in real-time based on player combat loops:
  * Overusing *Volt Pierce* (Electric Dash) shifts the Titan's shell to an *Electro-Shield*, rendering lightning attacks 0% effective.
  * Overusing *Nova Burst* (Thermal Beam) causes the Titan to exude a *Heat-Resistant Endoskeleton*, absorbing fire damage.
* **Timeline Instability:** Triggered by dimensional shifts, heavy energy overloading, or character deaths. Above 70%, the interface begins to experience render failures (canvas wobble, color inversion, temporal echoes).
* **Player Personality & Aura System**: Dialogue choices shape your alignment: `Hopeful` (Bright Gold), `Ruthless` (Fiery Red), `Calm` (Cool Teal), or `Lonely` (Faded Grey). The dominant trait projects a pulsating glowing aura around the character on the canvas.

---

## 4. MVP Interface Blueprint (Landscape Mobile HUD)
The screen layout utilizes a responsive landscape configuration where 90% of the display is dedicated to the visual rendering of Aetherion, with floating glassmorphic control overlays positioned in the corners:

```
+-----------------------------------------------------------------------------------------+
| [LVL 24 | Aether: 85%]                                            [ [O] Minimap ]       |
| [Sync: 92% | Instability: 74% ⚡]                                  [⚠️ TITAN PROXIMITY]   |
|                                                                                         |
|                                                                                         |
|          ( ACTUAL GAMEPLAY VIEW / LIVING ANIME WORLD SCREEN )                            |
|          * Character walking under dark glowing rain...                                 |
|          * Distant titan shadow on the horizon...                                       |
|                                                                                         |
|                                                                                         |
|     (O)                                         [Beast Summon]                          |
|  Virtual Touch                                                  [Sync Combo]            |
|   Joystick                                    [Volt Pierce]                             |
| (Move Character)                                                (ATTACK / ECLIPSE)      |
|                                              [Nova Burst]    [Dodge]                    |
+-----------------------------------------------------------------------------------------+
| [HUD Telemetry: Rain Ambience + Soft Piano | Heartbeat: 72 bpm]                         |
+-----------------------------------------------------------------------------------------+
```
