// ECLIPSE REQUIEM - 2.5D GTA-STYLE THIRD PERSON CAMERA & RPG ENGINE WITH NARUTO/BLEACH CROSSOVER
const state = {
    chakra: 15,
    currentCountry: "SHINOBI METROPOLIS",
    player: { x: 0, y: 150, radius: 15, angle: 0, speed: 7 }, // GROUND BASE PLANE COORDINATES
    camera: { x: 0, y: 150, pitch: 0.6, horizon: 120 }, // GTA STYLE CAMERA PARAMETERS
    
    // NEW CHRONO CLOCK CYCLE METRICS
    timeOfDay: 1200, 
    campfireActiveMode: false,
    
    // NEW WEATHER AND ATMOSPHERICS CAPABILITIES
    weather: "Clear", // Clear, Rain, LightningStorm
    rainParticlesArray: [],
    
    // NEW MOOD ALIGNMENT PROFICIENCY MAP
    alignmentPoints: { Hopeful: 50, Ruthless: 0, Calm: 0, Lonely: 0 },
    dominantTrait: "Hopeful",

    // WANDERING QUEST EXPERT NPC ENTITIES ARRAY LIST
    wanderingNPCs: [
        { id: "evelyn", name: "Dr. Evelyn (Injured Scientist)", x: -300, y: -200, interacted: false },
        { id: "kael", name: "Scout Kael (Faction Spy Agent)", x: 400, y: -600, interacted: false }
    ],
    activeNPCInProximityRange: null,

    // RPG PROGRESSION
    rpgStats: { level: 9, currentExp: 80, attackBonusPercent: 0, pendingPoints: 0 },
    unlockedSkills: { bankai: false, ultimate: null, upgradedBankai: null }, 
    
    // LOOT BOXES PLACED ON HIGH DEPTH WORLD PLANE
    lootCrates: [
        { x: 0, y: -100, collected: false, color: "#00ffaa" }, 
        { x: -200, y: -300, collected: false, color: "#ffaa00" },
        { x: 300, y: -500, collected: false, color: "#00f3ff" }
    ],

    opponent: { x: 100, y: -400, radius: 22, name: "Rogue Kakashi", hp: 100, type: "kakashi", activeCounterShield: false },
    aiReputation: { fear: 72, trust: 2 },
    inventory: {
        zanpakutoEvolutionIdx: 2, 
        evolutionNames: ["DORMANT SOUL", "RESONANCE STATE", "ECLIPSE SOUL (BANKAI)"],
        chakraFruitsCount: 2
    },
    activeFlashType: null, flashTickDuration: 0, audioInitialized: false, audioPlaying: false,
    instability: 100
};

const canvas = document.getElementById('combatPlayground');
const ctx = canvas.getContext('2d');

function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resize);
resize();

// POPULATE ATMOSPHERIC WEATHER CHANNELS ARRAY LIST
for (let i = 0; i < 90; i++) {
    state.rainParticlesArray.push({
        x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
        speed: Math.random() * 15 + 12, length: Math.random() * 25 + 10
    });
}

// 2.5D MATRICES TRANSFORMATION FORMULA
function get3DScreenProjection(worldX, worldY) {
    const relX = worldX - state.camera.x;
    const relY = worldY - state.camera.y;
    const screenYAnchor = canvas.height / 2 + state.camera.horizon;
    const distanceScale = 300 / (300 - relY * state.camera.pitch);

    if (distanceScale < 0) return { x: -9999, y: -9999, scale: 0 };

    const screenX = canvas.width / 2 + relX * distanceScale;
    const screenY = screenYAnchor + relY * distanceScale * state.camera.pitch;

    return { x: screenX, y: screenY, scale: distanceScale };
}

function draw3DSeamlessWorldGrid() {
    const spacing = 120;
    const startX = Math.floor((state.player.x - 1200) / spacing) * spacing;
    const endX = Math.ceil((state.player.x + 1200) / spacing) * spacing;
    const startY = Math.floor((state.player.y - 1200) / spacing) * spacing;
    const endY = Math.ceil((state.player.y + 1200) / spacing) * spacing;

    for (let y = startY; y <= endY; y += spacing) {
        ctx.beginPath();
        if (y < -1000) ctx.strokeStyle = "rgba(0, 255, 170, 0.08)"; 
        else if (y > 1000) ctx.strokeStyle = "rgba(255, 0, 85, 0.08)"; 
        else ctx.strokeStyle = "rgba(0, 243, 255, 0.08)"; 

        for (let x = startX; x <= endX; x += 40) {
            const pt = get3DScreenProjection(x, y);
            if (x === startX) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
    }

    for (let x = startX; x <= endX; x += spacing) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
        for (let y = startY; y <= endY; y += 40) {
            const pt = get3DScreenProjection(x, y);
            if (y === startY) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
    }
}

// ADVANCED LEVEL EVALUATION TRACKER
function evaluatePersonalityDominance() {
    let maxVal = -1; let lead = "Hopeful";
    for(let trait in state.alignmentPoints) {
        if(state.alignmentPoints[trait] > maxVal) { maxVal = state.alignmentPoints[trait]; lead = trait; }
    }
    state.dominantTrait = lead;
    
    let labelColor = "HOPEFUL (Gold)";
    if(lead === "Ruthless") labelColor = "RUTHLESS (Fiery Red)";
    if(lead === "Calm") labelColor = "CALM (Cool Teal)";
    if(lead === "Lonely") labelColor = "LONELY (Faded Grey)";
    document.getElementById('auraDisplayLabel').innerText = `AURA: ${labelColor}`;
}

function drawPlayerPersonalityAura(pX, pY, scale) {
    ctx.save();
    let glowColor = "rgba(255, 215, 0, 0.25)"; 
    if(state.dominantTrait === "Ruthless") glowColor = "rgba(255, 51, 0, 0.3)";
    else if(state.dominantTrait === "Calm") glowColor = "rgba(0, 255, 204, 0.3)";
    else if(state.dominantTrait === "Lonely") glowColor = "rgba(136, 136, 136, 0.25)";

    const pulseFactor = (15 + Math.sin(Date.now() / 250) * 5) * scale;
    const baseRadius = 18 * scale;

    let radGrad = ctx.createRadialGradient(pX, pY, 5 * scale, pX, pY, pulseFactor + baseRadius);
    radGrad.addColorStop(0, glowColor); radGrad.addColorStop(1, "transparent");
    ctx.fillStyle = radGrad;
    ctx.beginPath(); ctx.arc(pX, pY, pulseFactor + baseRadius, 0, Math.PI*2); ctx.fill();
    ctx.restore();
}

// AUDIO SYNTH PROCEDURAL GENERATOR CORE NODES
let audioCtx = null; let musicOsc = null; let musicGain = null; let fireCrackleNode = null;

function initAudioEngine() {
    if (state.audioInitialized) return;
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); state.audioInitialized = true; } catch(e){}
}
function initAudioSystem() { initAudioEngine(); }

function toggleSystemMusic() {
    initAudioEngine();
    const btn = document.getElementById('musicToggleBtn');
    if (!state.audioPlaying && audioCtx) {
        musicOsc = audioCtx.createOscillator(); musicGain = audioCtx.createGain(); musicOsc.type = 'sawtooth';
        musicOsc.frequency.setValueAtTime(146.83, audioCtx.currentTime);
        musicGain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        musicOsc.connect(musicGain); musicGain.connect(audioCtx.destination); musicOsc.start();
        state.audioPlaying = true; btn.innerText = "⏸️ PAUSE TRACK";
        document.getElementById('audioStatusText').innerText = "OST: Active | Loop Running";
    } else {
        if(musicOsc) { try{ musicOsc.stop(); }catch(e){} musicOsc = null; }
        state.audioPlaying = false; btn.innerText = "🎵 START SEAMLESS OST";
        document.getElementById('audioStatusText').innerText = "OST: Suspended";
    }
}

function playCampfireAudioNodes(startState) {
    if(!audioCtx) return;
    if (startState) {
        let bufferSize = audioCtx.sampleRate * 2; let buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        let data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.015;
        fireCrackleNode = audioCtx.createBufferSource();
        fireCrackleNode.buffer = buffer; fireCrackleNode.loop = true;
        let noiseGain = audioCtx.createGain(); noiseGain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        fireCrackleNode.connect(noiseGain); noiseGain.connect(audioCtx.destination);
        fireCrackleNode.start();
    } else {
        if(fireCrackleNode) { try{ fireCrackleNode.stop(); }catch(e){} fireCrackleNode = null; }
    }
}

function playThunderRumbleSynth() {
    if(!audioCtx) return;
    try {
        let osc = audioCtx.createOscillator(); let g = audioCtx.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(55, audioCtx.currentTime); 
        osc.frequency.linearRampToValueAtTime(25, audioCtx.currentTime + 1.2);
        g.gain.setValueAtTime(0.4, audioCtx.currentTime); g.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 1.2);
    } catch(e){}
}

function emitBeep(freq, type, duration) {
    if(!audioCtx) return;
    try {
        let o = audioCtx.createOscillator(); let g = audioCtx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, audioCtx.currentTime);
        g.gain.setValueAtTime(0.2, audioCtx.currentTime); g.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + duration);
    } catch(e){}
}

function emitSynthFrequency(freq, type, duration, vol = 0.2) {
    initAudioEngine();
    if(!audioCtx) return;
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        let osc = audioCtx.createOscillator(); let g = audioCtx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(25, audioCtx.currentTime + duration);
        g.gain.setValueAtTime(vol, audioCtx.currentTime); g.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(g); g.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + duration);
    } catch(e){}
}

function processLevelUp() {
    state.rpgStats.level += 1;
    state.rpgStats.attackBonusPercent += 15;
    state.rpgStats.pendingPoints += 1;
    document.getElementById('playerLvlBadge').innerText = `LVL ${state.rpgStats.level} SHINOBI`;
    document.getElementById('statAtkBonus').innerText = state.rpgStats.attackBonusPercent;
    document.getElementById('statPointsAlert').innerText = `${state.rpgStats.pendingPoints} STAT POINTS AVAILABLE`;
    
    // SKILL UNLOCK CHECKS
    if (state.rpgStats.level === 10 && !state.unlockedSkills.bankai) {
        state.unlockedSkills.bankai = true;
        triggerDialogue("SKILL UNLOCKED", `✨ <strong>SHINOBI ASCENSION Lvl 10!</strong> You have unlocked the <span style="color:var(--neon-purple)">ECLIPSE SOUL BANKAI WARP [Press R]</span>! Base damage: 100.`);
    } else if (state.rpgStats.level === 25 && !state.unlockedSkills.ultimate) {
        const optionsDock = document.getElementById('dialogueChoicesOptions');
        optionsDock.innerHTML = `
            <button class="choice-btn" onclick="selectUltimate('kamehameha')">🔵 [KAMEHAMEHA] Solid Continuous Plasma Beam (Press F)</button>
            <button class="choice-btn" onclick="selectUltimate('final-flash')">⚡ [FINAL FLASH] Vertical Golden Screen Cut (Press Q)</button>
        `;
        document.getElementById('dialogueHintText').innerText = "Select your Level 25 Ultimate Ability Mastery!";
        triggerDialogue("ULTIMATE MASTERY UNLOCKED", `✨ <strong>ASCENSION Lvl 25!</strong> Choose your Ultimate Ability (200 Damage). You can only bind ONE.`);
    } else if (state.rpgStats.level === 30 && !state.unlockedSkills.upgradedBankai) {
        const optionsDock = document.getElementById('dialogueChoicesOptions');
        optionsDock.innerHTML = `
            <button class="choice-btn" onclick="selectBankaiUpgrade('katen-kyokotsu')">🌲 Katen Kyokotsu: Karamatsu Shinju</button>
            <button class="choice-btn" onclick="selectBankaiUpgrade('getsuga-jujisho')">✖️ Getsuga Jujisho</button>
            <button class="choice-btn" onclick="selectBankaiUpgrade('hakka-no-togame')">❄️ Hakka no Togame</button>
            <button class="choice-btn" onclick="selectBankaiUpgrade('kannonbiraki')">🧵 Kannonbiraki Benihime Aratame</button>
            <button class="choice-btn" onclick="selectBankaiUpgrade('minazuki')">🩸 Minazuki</button>
            <button class="choice-btn" onclick="selectBankaiUpgrade('zanka-no-tachi')">🔥 Zanka no Tachi</button>
            <button class="choice-btn" onclick="selectBankaiUpgrade('senbonzakura')">🌸 Senbonzakura Kageyoshi</button>
        `;
        document.getElementById('dialogueHintText').innerText = "Select your Level 30 True Bankai Evolution!";
        triggerDialogue("TRUE BANKAI EVOLUTION", `✨ <strong>ASCENSION Lvl 30!</strong> Select your Ultimate Bankai. Damage scales to 300!`);
    } else {
        triggerDialogue("LEVEL UP", `✨ <strong>SHINOBI ASCENSION! Increased to Lvl ${state.rpgStats.level}.</strong> Attack scaled up +15%!`);
    }
    emitBeep(600, 'triangle', 0.45);
}

function selectUltimate(type) {
    state.unlockedSkills.ultimate = type;
    document.getElementById('dialogueChoicesOptions').innerHTML = ""; 
    document.getElementById('dialogueHintText').innerText = "Press Space to dismiss";
    triggerDialogue("ULTIMATE SECURED", `You have chosen ${type.toUpperCase()}! Your combat matrix is now updated.`);
    emitBeep(520, 'triangle', 0.3);
}

function selectBankaiUpgrade(type) {
    state.unlockedSkills.upgradedBankai = type;
    document.getElementById('dialogueChoicesOptions').innerHTML = ""; 
    document.getElementById('dialogueHintText').innerText = "Press Space to dismiss";
    triggerDialogue("BANKAI EVOLVED", `You have mastered ${type.toUpperCase()}! Your sword is now absolute. (300 DMG)`);
    emitBeep(520, 'triangle', 0.3);

    // SPAWN MADARA
    state.opponent.type = 'madara';
    state.opponent.name = "Uchiha Madara";
    state.opponent.hp = 5000;
    state.opponent.radius = 35;
    
    setTimeout(() => {
        triggerDialogue("A GOD AWAKENS", "⚠️ THE GHOST OF THE UCHIHA HAS APPEARED! MADARA IS HERE WITH 5000 HP!");
    }, 2000);
}

function renderAndCheckLootCrates() {
    state.lootCrates.forEach((crate) => {
        if (crate.collected) return;
        const proj = get3DScreenProjection(crate.x, crate.y);
        if (proj.scale <= 0) return;

        const w = 24 * proj.scale; const h = 16 * proj.scale;
        ctx.fillStyle = crate.color; ctx.shadowBlur = 15 * proj.scale; ctx.shadowColor = crate.color;
        ctx.fillRect(proj.x - w/2, proj.y - h/2, w, h); ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff"; ctx.font = `bold ${Math.max(7, 9 * proj.scale)}px monospace`;
        ctx.fillText("CRATE DROP", proj.x - (22 * proj.scale), proj.y - h);

        const dist = Math.sqrt(Math.pow(state.player.x - crate.x, 2) + Math.pow(state.player.y - crate.y, 2));
        if (dist < 35) {
            crate.collected = true; 
            state.rpgStats.currentExp += 35;
            document.getElementById('statExp').innerText = state.rpgStats.currentExp;
            triggerDialogue("LOOT ACQUIRED", "📦 <strong>Drop Crate Collected!</strong> Exp metrics increased.");
            emitSynthFrequency(460, 'sine', 0.25);
            
            while (state.rpgStats.currentExp >= 100) {
                state.rpgStats.currentExp -= 100;
                processLevelUp();
            }
        }
    });
}

function monitorCountryBorders() {
    let countryDetect = "SHINOBI METROPOLIS";
    if (state.player.y < -1000) countryDetect = "THE SHADOW FORESTS";
    else if (state.player.y > 1000) countryDetect = "VOLCANIC THREAT WASTELAND";

    if (state.currentCountry !== countryDetect) {
        state.currentCountry = countryDetect;
        document.getElementById('currentCountryText').innerText = state.currentCountry;
        const banner = document.getElementById('countryBanner');
        banner.innerText = `NOW ENTERING: ${state.currentCountry}`; banner.className = "banner-show";
        setTimeout(() => { banner.className = "banner-hide"; }, 2000);
    }
}

// 3D OPPONENT RENDERING WITH ANIME FACES
function draw3DOpponent(ctx, proj, opp) {
    const oppRadius = opp.radius * proj.scale;
    ctx.save();
    ctx.translate(proj.x, proj.y);
    
    // Draw Base Head
    ctx.fillStyle = "#ffccaa";
    ctx.beginPath(); ctx.arc(0, 0, oppRadius, 0, Math.PI*2); ctx.fill();

    if (opp.type === 'kakashi') {
        // Headband
        ctx.fillStyle = "#2255aa"; ctx.fillRect(-oppRadius, -oppRadius*0.8, oppRadius*2, oppRadius*0.6);
        // Mask
        ctx.fillStyle = "#112233"; ctx.beginPath(); ctx.arc(0, 0, oppRadius, 0, Math.PI); ctx.fill();
        // Visible eye
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(oppRadius*0.4, -oppRadius*0.1, oppRadius*0.2, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = "#000000"; ctx.beginPath(); ctx.arc(oppRadius*0.4, -oppRadius*0.1, oppRadius*0.05, 0, Math.PI*2); ctx.fill();
    } else if (opp.type === 'obito') {
        // Orange spiral mask
        ctx.fillStyle = "#ff5500"; ctx.beginPath(); ctx.arc(0, 0, oppRadius, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = "#000000"; ctx.lineWidth = 1.5 * proj.scale;
        ctx.beginPath(); ctx.arc(0, 0, oppRadius*0.8, 0, Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, oppRadius*0.4, Math.PI, Math.PI*2); ctx.stroke();
        // Sharingan hole
        ctx.fillStyle = "#000000"; ctx.beginPath(); ctx.arc(oppRadius*0.3, -oppRadius*0.2, oppRadius*0.15, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = "#ff0000"; ctx.beginPath(); ctx.arc(oppRadius*0.3, -oppRadius*0.2, oppRadius*0.08, 0, Math.PI*2); ctx.fill();
    } else if (opp.type === 'madara') {
        // Long spiky hair
        ctx.fillStyle = "#111111"; 
        ctx.beginPath(); ctx.arc(0, -oppRadius*0.2, oppRadius*1.5, Math.PI, Math.PI*2); ctx.fill();
        // Red Armor Base
        ctx.fillStyle = "#aa1111"; ctx.fillRect(-oppRadius*1.2, oppRadius*0.8, oppRadius*2.4, oppRadius*1.5);
        // Sharingan/Rinnegan Eyes
        ctx.fillStyle = "#ff0000"; 
        ctx.beginPath(); ctx.arc(-oppRadius*0.4, -oppRadius*0.1, oppRadius*0.25, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(oppRadius*0.4, -oppRadius*0.1, oppRadius*0.25, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = "#000000";
        ctx.beginPath(); ctx.arc(-oppRadius*0.4, -oppRadius*0.1, oppRadius*0.08, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(oppRadius*0.4, -oppRadius*0.1, oppRadius*0.08, 0, Math.PI*2); ctx.fill();
    }

    ctx.restore();

    ctx.fillStyle = "#ffffff"; ctx.font = `bold ${Math.max(8, 10 * proj.scale)}px monospace`;
    ctx.fillText(`${opp.name} [HP:${opp.hp}]`, proj.x - (55 * proj.scale), proj.y - (oppRadius + 12));
}

// MAIN 3D RENDERING CAMERA PROCESS LOOP
function engineMainLoop() {
    // RESOLVE TIME OF DAY
    if (!state.campfireActiveMode) {
        state.timeOfDay = (state.timeOfDay + 1) % 2400;
        if(state.instability >= 70) state.weather = "LightningStorm";
    }

    const hr = Math.floor(state.timeOfDay / 100); const mn = Math.floor(((state.timeOfDay % 100) / 100) * 60);
    document.getElementById('timeClockDisplay').innerText = `${hr < 10 ? '0':''}${hr}:${mn < 10 ? '0':''}${mn}`;
    document.getElementById('weatherDisplay').innerText = state.weather.toUpperCase();

    const campBtn = document.getElementById('campfireToggleBtn');
    if (state.timeOfDay > 1800 || state.timeOfDay < 500) campBtn.classList.remove('hud-hidden');
    else campBtn.classList.add('hud-hidden');

    // 3D CAMERA FOLLOWS CHARACTER
    const targetCamX = state.player.x;
    const targetCamY = state.player.y + 250; 
    state.camera.x += (targetCamX - state.camera.x) * 0.08;
    state.camera.y += (targetCamY - state.camera.y) * 0.08;

    ctx.fillStyle = "#04060f"; ctx.fillRect(0, 0, canvas.width, canvas.height);

    // DRAW THE HORIZON SKY PROFILE
    const horizonY = canvas.height / 2 + state.camera.horizon;
    let skyGlow = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGlow.addColorStop(0, "#010205"); skyGlow.addColorStop(1, "#0d1326");
    ctx.fillStyle = skyGlow; ctx.fillRect(0, 0, canvas.width, horizonY);

    draw3DSeamlessWorldGrid();
    renderAndCheckLootCrates();

    // WANDERING NPCs 3D PROJECTION
    let foundCloseNPC = null;
    state.wanderingNPCs.forEach(npc => {
        const d = Math.sqrt(Math.pow(state.player.x - npc.x, 2) + Math.pow(state.player.y - npc.y, 2));
        if (d < 75) foundCloseNPC = npc;
        
        const proj = get3DScreenProjection(npc.x, npc.y);
        if (proj.scale > 0) {
            ctx.fillStyle = "#ff5500"; ctx.shadowBlur = 10 * proj.scale; ctx.shadowColor = "#ff5500";
            ctx.beginPath(); ctx.arc(proj.x, proj.y, 10 * proj.scale, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur = 0;
            ctx.fillStyle = "#fff"; ctx.font = `${Math.max(7, 9 * proj.scale)}px monospace`; 
            ctx.fillText(npc.name, proj.x - (45 * proj.scale), proj.y - (15 * proj.scale));
        }
    });

    const prompt = document.getElementById('interactionPrompt');
    if (foundCloseNPC && !foundCloseNPC.interacted && !state.campfireActiveMode) {
        state.activeNPCInProximityRange = foundCloseNPC; prompt.className = "prompt-show";
    } else {
        state.activeNPCInProximityRange = null; prompt.className = "prompt-hidden";
    }

    // OPPONENT BOSS 3D PROJECTION
    const oppProj = get3DScreenProjection(state.opponent.x, state.opponent.y);
    if (oppProj.scale > 0) {
        draw3DOpponent(ctx, oppProj, state.opponent);
    }

    // CAMPFIRE FLAME PROJECTION
    if (state.campfireActiveMode) {
        const fireProj = get3DScreenProjection(state.player.x + 25, state.player.y);
        if (fireProj.scale > 0) {
            let fireFlickerRadius = (14 + Math.random() * 6) * fireProj.scale;
            let grad = ctx.createRadialGradient(fireProj.x, fireProj.y, 2 * fireProj.scale, fireProj.x, fireProj.y, fireFlickerRadius);
            grad.addColorStop(0, "#ff5500"); grad.addColorStop(0.5, "#ffaa00"); grad.addColorStop(1, "transparent");
            ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(fireProj.x, fireProj.y, fireFlickerRadius, 0, Math.PI*2); ctx.fill();
        }
    }

    // PLAYER 3D PROJECTION
    const heroProj = get3DScreenProjection(state.player.x, state.player.y);
    if (heroProj.scale > 0) {
        drawPlayerPersonalityAura(heroProj.x, heroProj.y, heroProj.scale);
        
        const pSize = heroProj.scale;
        ctx.save(); ctx.translate(heroProj.x, heroProj.y); ctx.rotate(state.player.angle);
        ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.moveTo(-16 * pSize, -12 * pSize); ctx.lineTo(14 * pSize, 0); ctx.lineTo(-16 * pSize, 12 * pSize); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#bd00ff"; ctx.fillRect(-22 * pSize, -4 * pSize, 8 * pSize, 8 * pSize); 
        ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(0, 0, 11 * pSize, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = "#00f3ff"; ctx.fillRect(2 * pSize, -4 * pSize, 4 * pSize, 2 * pSize); ctx.fillRect(2 * pSize, 2 * pSize, 4 * pSize, 2 * pSize); 
        ctx.restore();
    }

    // FLASH LASERS & BANKAI ANIMATIONS IN 3D
    if (state.activeFlashType && state.flashTickDuration > 0) {
        state.flashTickDuration--;
        const t = state.flashTickDuration;
        
        if (state.activeFlashType === 'kamehameha' && heroProj.scale > 0) {
            ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 55 * heroProj.scale;
            ctx.shadowBlur = 30; ctx.shadowColor = "var(--neon-blue)";
            const targetWidespreadX = state.player.x + Math.cos(state.player.angle) * 1200;
            const targetWidespreadY = state.player.y + Math.sin(state.player.angle) * 1200;
            const beamEndProj = get3DScreenProjection(targetWidespreadX, targetWidespreadY);
            ctx.beginPath(); ctx.moveTo(heroProj.x, heroProj.y); ctx.lineTo(beamEndProj.x, beamEndProj.y); ctx.stroke();
            ctx.strokeStyle = "var(--neon-blue)"; ctx.lineWidth = 30 * heroProj.scale; ctx.stroke(); ctx.shadowBlur = 0;
        }
        else if (state.activeFlashType === 'final-flash' && heroProj.scale > 0) {
            ctx.fillStyle = "rgba(255, 215, 0, 0.7)";
            ctx.shadowBlur = 50; ctx.shadowColor = "gold";
            const width = 80 * heroProj.scale;
            ctx.fillRect(heroProj.x - width/2, 0, width, heroProj.y); 
            ctx.shadowBlur = 0;
        }
        else if (state.activeFlashType === 'katen-kyokotsu') {
            ctx.fillStyle = "rgba(10, 15, 20, 0.8)"; ctx.fillRect(0, 0, canvas.width, canvas.height); 
            ctx.strokeStyle = "#000"; ctx.lineWidth = 15;
            ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(canvas.width, canvas.height); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(canvas.width,0); ctx.lineTo(0, canvas.height); ctx.stroke();
        }
        else if (state.activeFlashType === 'getsuga-jujisho' && heroProj.scale > 0) {
            ctx.strokeStyle = "rgba(255, 0, 0, 0.8)"; ctx.lineWidth = 40 * heroProj.scale;
            ctx.beginPath(); ctx.moveTo(heroProj.x - 500, heroProj.y - 500); ctx.lineTo(heroProj.x + 500, heroProj.y + 500); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(heroProj.x + 500, heroProj.y - 500); ctx.lineTo(heroProj.x - 500, heroProj.y + 500); ctx.stroke();
        }
        else if (state.activeFlashType === 'hakka-no-togame' && heroProj.scale > 0) {
            ctx.fillStyle = "rgba(200, 240, 255, 0.6)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = "#ffffff";
            for(let i=0; i<5; i++) {
                ctx.fillRect(heroProj.x - 200 + i*100, heroProj.y - 300, 40, 300);
            }
        }
        else if (state.activeFlashType === 'kannonbiraki' && heroProj.scale > 0 && oppProj.scale > 0) {
            ctx.strokeStyle = "rgba(255, 0, 50, 0.9)"; ctx.lineWidth = 5;
            for(let i=0; i<20; i++) {
                ctx.beginPath(); ctx.moveTo(heroProj.x, heroProj.y); 
                ctx.lineTo(oppProj.x + (Math.random()-0.5)*200, oppProj.y + (Math.random()-0.5)*200); ctx.stroke();
            }
        }
        else if (state.activeFlashType === 'minazuki' && heroProj.scale > 0) {
            ctx.fillStyle = "rgba(180, 0, 20, 0.5)"; 
            ctx.fillRect(0, canvas.height/2, canvas.width, canvas.height/2);
            ctx.strokeStyle = "rgba(255, 0, 0, 0.8)"; ctx.lineWidth = 20;
            ctx.beginPath(); ctx.arc(heroProj.x, heroProj.y, 100 + (30-t)*10, 0, Math.PI, true); ctx.stroke();
        }
        else if (state.activeFlashType === 'zanka-no-tachi' && heroProj.scale > 0) {
            ctx.fillStyle = "rgba(255, 100, 0, 0.6)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = "gold"; ctx.beginPath(); ctx.arc(heroProj.x, heroProj.y, 80, 0, Math.PI*2); ctx.fill();
        }
        else if (state.activeFlashType === 'senbonzakura') {
            ctx.fillStyle = "rgba(255, 150, 200, 0.8)";
            for(let i=0; i<100; i++) {
                ctx.fillRect(Math.random()*canvas.width, Math.random()*canvas.height, 10, 5);
            }
        }

        if (state.flashTickDuration <= 0) state.activeFlashType = null;
    }

    // WEATHER RAIN (Screen space)
    if (state.weather === "Rain" || state.weather === "LightningStorm") {
        ctx.strokeStyle = "rgba(174, 219, 255, 0.25)"; ctx.lineWidth = 1.2;
        state.rainParticlesArray.forEach(p => {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + p.length); ctx.stroke();
            p.y += p.speed; p.x -= 0.5;
            if(p.y > canvas.height) { p.y = -20; p.x = Math.random() * canvas.width; }
        });
        
        if(state.weather === "LightningStorm" && Math.random() < 0.015) {
            const overlay = document.getElementById('flashOverlay'); overlay.className = "flash-trigger";
            playThunderRumbleSynth();
            setTimeout(() => { overlay.className = "flash-hide"; }, 90);
        }
    }

    if (state.timeOfDay > 1800 || state.timeOfDay < 500) {
        ctx.fillStyle = "rgba(5, 5, 25, 0.38)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    document.getElementById('coordDisplay').innerText = `X: ${Math.floor(state.player.x)}, Y: ${Math.floor(state.player.y)}`;
    monitorCountryBorders();
    requestAnimationFrame(engineMainLoop);
}

document.getElementById('game-container').classList.add('grief-overlay-mode');
requestAnimationFrame(engineMainLoop);

// COMBAT AND QUEST LOGICS
function checkOpponentDefeated() {
    if (state.opponent.hp <= 0) {
        state.opponent.x = state.player.x + (Math.random() - 0.5) * 800;
        state.opponent.y = state.player.y - 300 - Math.random() * 500; // spawn deeper
        state.rpgStats.currentExp += 50;
        document.getElementById('statExp').innerText = state.rpgStats.currentExp;
        triggerDialogue("ENEMY DEFEATED", "🏆 Enemy defeated! Relocated on coord parameters grids. Exp increased +50.");
        
        // Setup new opponent
        let newType = Math.random() > 0.5 ? 'kakashi' : 'obito';
        let newName = newType === 'kakashi' ? "Rogue Kakashi" : "Rogue Obito";
        let newHp = 100;
        let newRadius = 22;

        if (state.rpgStats.level >= 30) {
            newType = 'madara';
            newName = "Uchiha Madara";
            newHp = 5000;
            newRadius = 35;
        }

        state.opponent.type = newType;
        state.opponent.name = newName;
        state.opponent.hp = newHp;
        state.opponent.radius = newRadius;
        
        while (state.rpgStats.currentExp >= 100) {
            state.rpgStats.currentExp -= 100;
            processLevelUp();
        }
    }
}

function executeBankaiWarp() {
    if (!state.unlockedSkills.bankai) {
        triggerDialogue("SKILL LOCKED", "🔒 BANKAI is locked! Reach Level 10 to unleash the Eclipse Soul Warp.");
        return;
    }
    initAudioSystem();
    const overlay = document.getElementById('flashOverlay'); overlay.className = "flash-trigger";
    setTimeout(() => { overlay.className = "flash-hide"; }, 7);
    
    state.player.x = state.opponent.x; state.player.y = state.opponent.y + 60;
    
    let damage = 100;
    let dialogueMsg = "🔮 <strong>Dynamic Angle Warp!</strong> Spacetime inverted. Teleported to target blindspot. (100 DMG)";
    
    if (state.unlockedSkills.upgradedBankai) {
        damage = 300;
        state.activeFlashType = state.unlockedSkills.upgradedBankai;
        state.flashTickDuration = 30; // Longer animation
        dialogueMsg = `🔮 <strong>TRUE BANKAI EVOLVED!</strong> You unleashed ${state.unlockedSkills.upgradedBankai.toUpperCase()}! (300 DMG)`;
    }

    state.opponent.hp = Math.max(state.opponent.hp - damage, 0);
    triggerDialogue("BANKAI FLASH WARP", dialogueMsg);
    emitSynthFrequency(80, 'sawtooth', 0.4);
    checkOpponentDefeated();
}

function executeSolidKamehameha() {
    if (state.unlockedSkills.ultimate !== 'kamehameha') {
        triggerDialogue("SKILL LOCKED", "🔒 You do not have Kamehameha equipped! Reach Lvl 25 and choose this Ultimate.");
        return;
    }
    initAudioSystem(); state.activeFlashType = 'kamehameha'; state.flashTickDuration = 15;
    state.opponent.hp = Math.max(state.opponent.hp - 200, 0); // ULTIMATE DMG: 200
    triggerDialogue("SOLID KAMEHAMEHA", "💥 Channeled continuous wide energy flash beam piercing forward down the 3D perspective field. (200 DMG)");
    emitSynthFrequency(380, 'square', 0.55);
    checkOpponentDefeated();
}

function triggerUltimate(keyStr) {
    if (keyStr === 'final-flash') {
        if (state.unlockedSkills.ultimate !== 'final-flash') {
            triggerDialogue("SKILL LOCKED", "🔒 You do not have Final Flash equipped! Reach Lvl 25 and choose this Ultimate.");
            return;
        }
        initAudioSystem(); state.activeFlashType = 'final-flash'; state.flashTickDuration = 15;
        state.opponent.hp = Math.max(state.opponent.hp - 200, 0); // ULTIMATE DMG: 200
        triggerDialogue("FINAL FLASH CUT", "⚡ A massive golden vertical energy plane splits the open world terrain. (200 DMG)");
        emitSynthFrequency(460, 'sawtooth', 0.5);
        checkOpponentDefeated();
    }
}

function performBasicMelee() {
    emitSynthFrequency(280, 'sine', 0.12);
    const d = Math.sqrt(Math.pow(state.player.x - state.opponent.x, 2) + Math.pow(state.player.y - state.opponent.y, 2));
    if (d < 100) {
        state.opponent.hp = Math.max(state.opponent.hp - 10, 0);
        triggerDialogue("KATANA IMPACT", "⚔️ Strike successful! Close-quarters steel katana swing slashed opponent Jonin body.");
    } else {
        triggerDialogue("MISS ANGLE BOUNDS", "⚔️ Sword trajectory sliced empty air coordinates. Move forward on the depth axis toward the red node boss.");
    }
    checkOpponentDefeated();
}

// CAMPFIRE & DIALOGUE
function toggleCampfireMode() {
    initAudioEngine(); state.campfireActiveMode = !state.campfireActiveMode;
    const btn = document.getElementById('campfireToggleBtn');
    if (state.campfireActiveMode) {
        btn.innerText = "⛺ DISMISS CAMP [C]"; playCampfireAudioNodes(true);
        const optionsDock = document.getElementById('dialogueChoicesOptions');
        optionsDock.innerHTML = `<button class="choice-btn" onclick="submitCampChoice('Calm', 20, 'We must remain tranquil; pain is a passing echo.')">💬 'We must remain tranquil; pain is a passing echo.'</button>`;
        document.getElementById('dialogueHintText').innerText = "Select a philosophical camp choice";
        triggerDialogue("CAMPFIRE CHAT", "Leo sits beside the crackling noise core. 'Yash Mathur... do you believe our links can survive the degradation?'");
    } else {
        btn.innerText = "⛺ CAMPFIRE [C]"; playCampfireAudioNodes(false);
        document.getElementById('dialogueContainer').classList.add('hidden');
    }
    emitBeep(310, 'sine', 0.2);
}

function submitCampChoice(traitKey, syncAdd, speechTxt) {
    state.alignmentPoints[traitKey] += 30; evaluatePersonalityDominance();
    document.getElementById('dialogueChoicesOptions').innerHTML = ""; 
    document.getElementById('dialogueHintText').innerText = "Press Space to dismiss";
    triggerDialogue("CAMP RESOLUTION", `Yash Mathur reflects: "${speechTxt}"<br><br><span style="color:var(--neon-cyan);">Alignment points altered!</span>`);
    emitBeep(490, 'sine', 0.15);
}

function triggerActiveNPCInteraction() {
    if (!state.activeNPCInProximityRange) return;
    initAudioEngine(); const npc = state.activeNPCInProximityRange;
    const optionsDock = document.getElementById('dialogueChoicesOptions');
    if (npc.id === 'evelyn') {
        optionsDock.innerHTML = `
            <button class="choice-btn" onclick="resolveNPCQuest('evelyn', 'recruit')">✅ [RECRUIT] Spend 30 CP to bandage her wounds.</button>
            <button class="choice-btn" onclick="resolveNPCQuest('evelyn', 'abandon')">❌ [LEAVE BEHIND] Absorb energy capsule (+Ruthless).</button>`;
        document.getElementById('dialogueHintText').innerText = "Select branching path";
        triggerDialogue(npc.name.toUpperCase(), "'Please... help me... I was researching the Titan coordination parameters...'");
    } else if (npc.id === 'kael') {
        optionsDock.innerHTML = `<button class="choice-btn" onclick="resolveNPCQuest('kael', 'trust')">🤝 [SHARE INTELLIGENCE] Inform him about rogue Jonin (+Calm).</button>`;
        document.getElementById('dialogueHintText').innerText = "Select path alignment choices";
        triggerDialogue(npc.name.toUpperCase(), "'Hold, shinobi traveler! Identify your anchor details!'");
    }
}

function resolveNPCQuest(npcId, decisionPath) {
    const npc = state.wanderingNPCs.find(n => n.id === npcId); npc.interacted = true;
    document.getElementById('dialogueChoicesOptions').innerHTML = ""; 
    document.getElementById('dialogueHintText').innerText = "Press Space to continue";
    let bannerMsg = "";
    if (npcId === 'evelyn') {
        if (decisionPath === 'recruit') { state.alignmentPoints.Hopeful += 25; bannerMsg = "DR. EVELYN RECRUITED"; triggerDialogue("SUCCESS", "Dr. Evelyn recruited! +Hopeful"); }
        else { state.alignmentPoints.Ruthless += 40; bannerMsg = "LEFT HER BEHIND"; triggerDialogue("CONSEQUENCE", "Absorbed power. +Ruthless"); }
    } else if (npcId === 'kael') { state.alignmentPoints.Calm += 35; bannerMsg = "ALLIANCE SECURED"; triggerDialogue("SUCCESS", "Intelligence shared. +Calm"); }
    evaluatePersonalityDominance(); emitBeep(520, 'triangle', 0.3);
    const banner = document.getElementById('countryBanner'); banner.innerText = bannerMsg; banner.className = "banner-show";
    setTimeout(() => { banner.className = "banner-hide"; }, 2000);
}

function triggerDialogue(speaker, msg) {
    const container = document.getElementById('dialogueContainer');
    document.getElementById('dialogueSpeaker').innerText = speaker;
    document.getElementById('dialogueText').innerHTML = msg; 
    container.classList.remove('hidden');
}

window.addEventListener('click', (e) => {
    const container = document.getElementById('dialogueContainer');
    const choicesDock = document.getElementById('dialogueChoicesOptions');
    if (!container.classList.contains('hidden') && choicesDock.children.length === 0) {
        if (!e.target.closest('.choice-btn') && !e.target.closest('.hud-header') && !e.target.closest('.mobile-hud-controls') && !e.target.closest('#interactionPrompt')) {
            container.classList.add('hidden');
        }
    }
});

// CONTROLS
const handleKnob = document.getElementById('joystickKnob'); let joystickActiveState = false;
handleKnob.addEventListener('mousedown', () => { joystickActiveState = true; initAudioSystem(); });
window.addEventListener('mouseup', () => { joystickActiveState = false; handleKnob.style.transform = "translate(0px,0px)"; });
window.addEventListener('mousemove', (event) => {
    if (!joystickActiveState || state.campfireActiveMode) return;
    const perimeterBounds = document.getElementById('joyBase').getBoundingClientRect();
    const pivotCenterX = perimeterBounds.left + perimeterBounds.width / 2;
    const pivotCenterY = perimeterBounds.top + perimeterBounds.height / 2;
    let deltaCoordX = event.clientX - pivotCenterX; let deltaCoordY = event.clientY - pivotCenterY;
    const radialLength = Math.sqrt(deltaCoordX*deltaCoordX + deltaCoordY*deltaCoordY); const lengthCap = 34;
    if (radialLength > lengthCap) { deltaCoordX = (deltaCoordX / radialLength) * lengthCap; deltaCoordY = (deltaCoordY / radialLength) * lengthCap; }
    handleKnob.style.transform = `translate(${deltaCoordX}px, ${deltaCoordY}px)`;
    state.player.x += (deltaCoordX / lengthCap) * state.player.speed;
    state.player.y += (deltaCoordY / lengthCap) * (state.player.speed * -0.5); 
    state.player.angle = Math.atan2(deltaCoordY, deltaCoordX);
});
handleKnob.addEventListener('touchstart', (e) => { joystickActiveState = true; initAudioEngine(); e.preventDefault(); });
window.addEventListener('touchend', () => { joystickActiveState = false; handleKnob.style.transform = "translate(0px,0px)"; });
window.addEventListener('touchmove', (event) => {
    if (!joystickActiveState || state.campfireActiveMode) return;
    const touch = event.touches[0];
    const perimeterBounds = document.getElementById('joyBase').getBoundingClientRect();
    const pivotCenterX = perimeterBounds.left + perimeterBounds.width / 2;
    const pivotCenterY = perimeterBounds.top + perimeterBounds.height / 2;
    let deltaCoordX = touch.clientX - pivotCenterX; let deltaCoordY = touch.clientY - pivotCenterY;
    const radialLength = Math.sqrt(deltaCoordX*deltaCoordX + deltaCoordY*deltaCoordY); const lengthCap = 34;
    if (radialLength > lengthCap) { deltaCoordX = (deltaCoordX / radialLength) * lengthCap; deltaCoordY = (deltaCoordY / radialLength) * lengthCap; }
    handleKnob.style.transform = `translate(${deltaCoordX}px, ${deltaCoordY}px)`;
    state.player.x += (deltaCoordX / lengthCap) * state.player.speed; 
    state.player.y += (deltaCoordY / lengthCap) * (state.player.speed * -0.5);
    state.player.angle = Math.atan2(deltaCoordY, deltaCoordX);
});

window.addEventListener('keydown', (e) => {
    initAudioSystem(); const keyVal = e.key.toLowerCase();
    
    if (e.key === ' ' || e.key === 'Spacebar') {
        const container = document.getElementById('dialogueContainer');
        const choicesDock = document.getElementById('dialogueChoicesOptions');
        if (!container.classList.contains('hidden') && choicesDock.children.length === 0) {
            container.classList.add('hidden'); e.preventDefault(); return;
        }
    }

    if (!state.campfireActiveMode) {
        if (keyVal === 'w' || e.key === 'ArrowUp') { state.player.y -= 20; state.player.angle = -Math.PI/2; } 
        if (keyVal === 's' || e.key === 'ArrowDown') { state.player.y += 20; state.player.angle = Math.PI/2; } 
        if (keyVal === 'a' || e.key === 'ArrowLeft') { state.player.x -= 20; state.player.angle = Math.PI; }
        if (keyVal === 'd' || e.key === 'ArrowRight') { state.player.x += 20; state.player.angle = 0; }
        
        if (keyVal === 'r') executeBankaiWarp();
        if (keyVal === 'f') executeSolidKamehameha();
        if (keyVal === 'q') triggerUltimate('final-flash');
        // DEBUG KEYS
        if (keyVal === 'p') { state.rpgStats.currentExp += 100; while (state.rpgStats.currentExp >= 100) { state.rpgStats.currentExp -= 100; processLevelUp(); } }
    }
    if (keyVal === 'c') toggleCampfireMode();
    if (keyVal === 'h') triggerActiveNPCInteraction();
    if (e.key === ' ') { e.preventDefault(); performBasicMelee(); }
});
