import * as THREE from '../vendor/three.module.min.js';
import { createHarborTextures } from './textures.js';
import { HarborAudio } from './audio.js';
import { HarborPostFX } from './postfx.js';
import { HarborScene, SHELL_PALETTES } from './harbor.js';

const IS_MOBILE = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 520;
const MAX_DPR = IS_MOBILE ? 1.25 : 1.5;

const stageEl = document.getElementById('portrait-stage');
const webglCanvas = document.getElementById('webgl-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');

const hudScoreEl = document.getElementById('hud-score');
const hudClockPillEl = document.getElementById('hud-clock-pill');
const hudClockEl = document.getElementById('hud-clock');
const btnSoundEl = document.getElementById('btn-sound');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

const hudChainEl = document.getElementById('hud-chain');
const chainNumEl = document.getElementById('chain-num');
const hudGoalPillEl = document.getElementById('hud-goal-pill');
const goalTextEl = document.getElementById('goal-text');
const phaseToastEl = document.getElementById('phase-toast');

const readyBestValEl = document.getElementById('ready-best-val');
const btnStartEl = document.getElementById('btn-start');

const shellBtns = Array.from(document.querySelectorAll('.shell-btn'));
const btnSalvoEl = document.getElementById('btn-salvo');
const salvoFillEl = document.getElementById('salvo-fill');
const salvoLabelEl = document.getElementById('salvo-label');

const revealRankEl = document.getElementById('reveal-rank');
const revealHeadingEl = document.getElementById('reveal-heading');
const revealBestBadgeEl = document.getElementById('reveal-best-badge');
const revealFortuneEl = document.getElementById('reveal-fortune');
const statScoreEl = document.getElementById('stat-score');
const statChainEl = document.getElementById('stat-chain');
const statSendoffEl = document.getElementById('stat-sendoff');
const btnReplayEl = document.getElementById('btn-replay');
const btnEncoreEl = document.getElementById('btn-encore');

const renderer = new THREE.WebGLRenderer({
  canvas: webglCanvas,
  antialias: !IS_MOBILE,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const textures = createHarborTextures(renderer);
const audio = new HarborAudio();
const harbor = new HarborScene(renderer, textures);
const postFX = new HarborPostFX(renderer, 390, 844);

let adaptiveReduced = false;
let stageW = 390;
let stageH = 844;

function handleResize() {
  const rect = stageEl.getBoundingClientRect();
  stageW = Math.max(280, Math.floor(rect.width));
  stageH = Math.max(440, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, adaptiveReduced ? 1.15 : MAX_DPR);

  renderer.setPixelRatio(dpr);
  renderer.setSize(stageW, stageH, false);
  postFX.resize(Math.floor(stageW * dpr), Math.floor(stageH * dpr));
  harbor.updateCameraAspect(stageW / stageH);

  fxCanvas.width = Math.floor(stageW * dpr);
  fxCanvas.height = Math.floor(stageH * dpr);
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', handleResize);
handleResize();

// =========================================================================
// SHELL SPECIALTIES, PERSISTENT BEST RECORD & 2027 FORTUNES
// =========================================================================
const SHELL_SPECS = [
  { type: 'willow', radius: 3.45, speed: 1.00 }, // GOLD: Cascading Willow
  { type: 'heart',  radius: 4.15, speed: 0.96 }, // ROSE: Wide Heart Blast (+25% Splash!)
  { type: 'ring',   radius: 3.25, speed: 1.75 }, // SKY:  Ultra-Fast Sniper Ring!
];

const STORAGE_KEY = 'midnight_spark_27_best_v1';
const MEMORY_LABELS_2026 = [
  'LATE NIGHTS', 'BIG WINS', 'PLOT TWISTS', 'GOOD VIBES',
  'ROAD TRIPS', 'COFFEE RUNS', 'NEW FRIENDS', 'LUCKY BREAKS',
  'SUNSET WALKS', 'WILD DREAMS',
];

const FORTUNES_2027 = {
  0: { title: '2027 · GOLDEN HORIZON', line: 'Bold ideas and bright wins will light your whole year ahead.' },
  1: { title: '2027 · RADIANT HEART',  line: 'Warm friendships, joy, and unforgettable nights await you.' },
  2: { title: '2027 · CLEAR SKIES',    line: 'Fresh horizons, calm flow, and lucky breakthroughs are coming.' },
};

function loadBest() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { score: 0, rank: '' };
  } catch {
    return { score: 0, rank: '' };
  }
}

function saveBest(newScore, newRank) {
  const prev = loadBest();
  const isNewBest = newScore > (prev.score || 0);
  if (isNewBest) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ score: newScore, rank: newRank }));
    } catch {
      // ignore privacy storage errors
    }
  }
  refreshBestDisplay();
  return isNewBest;
}

function refreshBestDisplay() {
  const b = loadBest();
  readyBestValEl.textContent = b.score > 0 ? `${b.score.toLocaleString()} · RANK ${b.rank}` : 'FIRST SHOW';
}
refreshBestDisplay();

// =========================================================================
// GAME STATE & CHAIN-REACTION PYROTECHNICS ENGINE
// =========================================================================
const MATCH_DURATION = 36.0;

let state = 'ready'; // 'ready' | 'play' | 'reveal'
let timeLeft = MATCH_DURATION;
let lastWholeSec = 36;
let score = 0;
let maxChain = 0;
let lanternsLit = 0;
let digitsBlasted = 0;
let digitsSpawned = false;
let sendoffBonusAwarded = false;
let comet1Spawned = false;
let comet2Spawned = false;
let salvoCharge = 0;
let selectedPalette = 0;
const palUsage = [0, 0, 0];

let spawnTimer = 0.6;
let ambientTimer = 1.4;
let encoreTimer = 0;
let revealAge = 0;
let fireCooldown = 0;
let toastTimer = 0;
let chainBadgeTimer = 0;
let hitstopTimer = 0;
let flashAlpha = 0;
let flashRgb = '255, 240, 180';

// Hold-and-Sweep Rapid Aiming State
let isHoldingSky = false;
let holdSkyPos = null;
let holdScreenPt = null;

const pendingChains = [];
const chainArcs = [];
const targetReticles = [];
const floatingPops = [];

function setBodyState(next) {
  state = next;
  document.body.className = `state-${next}`;
}

function showToast(text, dur = 1.6) {
  phaseToastEl.textContent = text;
  phaseToastEl.classList.add('show');
  toastTimer = dur;
}

function triggerFlash(rgb, alpha) {
  flashRgb = rgb;
  flashAlpha = Math.max(flashAlpha, alpha);
}

function selectPalette(idx) {
  selectedPalette = idx % 3;
  shellBtns.forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.pal) === selectedPalette);
  });
}

function updateHUD() {
  hudScoreEl.textContent = score.toLocaleString();
  const secCeil = Math.max(0, Math.ceil(timeLeft));
  hudClockEl.textContent = `00:${String(secCeil).padStart(2, '0')}`;
  hudClockPillEl.classList.toggle('final-ten', state === 'play' && secCeil <= 10 && secCeil > 0);

  const pct = Math.min(100, Math.round(salvoCharge));
  salvoFillEl.style.width = `${pct}%`;
  const ready = pct >= 100;
  btnSalvoEl.disabled = !ready;
  btnSalvoEl.classList.toggle('ready', ready);
  salvoLabelEl.textContent = ready ? '★ TRIPLE SALVO!' : `SALVO ${pct}%`;
}

function seedWarmupLanterns() {
  harbor.clearAllTargets();
  harbor.spawnTarget('lantern', { x: -2.4, y: 7.4, paletteIdx: 0, label: '2026' });
  harbor.spawnTarget('lantern', { x: 2.3, y: 8.6, paletteIdx: 1, label: 'MEMORIES' });
  harbor.spawnTarget('star', { x: 0.0, y: 10.2, label: '★ BONUS' });
}

function spawnWave() {
  const inFinalTen = timeLeft <= 10.5;
  if (inFinalTen) {
    if (harbor.targets.length < 7) {
      harbor.spawnTarget('lantern', {
        x: (Math.random() > 0.5 ? 1 : -1) * (3.6 + Math.random() * 1.6),
        y: 5.0 + Math.random() * 2.5,
        paletteIdx: Math.floor(Math.random() * 3),
        label: MEMORY_LABELS_2026[Math.floor(Math.random() * MEMORY_LABELS_2026.length)],
      });
    }
    return;
  }

  const cx = (Math.random() - 0.5) * 7.0;
  const cy = 5.0 + Math.random() * 3.8;
  const count = Math.random() < 0.58 ? 3 : 2;
  for (let i = 0; i < count; i++) {
    if (harbor.targets.length >= 9) break;
    const ox = (i - (count - 1) * 0.5) * (1.85 + Math.random() * 0.45);
    const oy = (Math.random() - 0.5) * 1.3;
    const kind = (i === 1 && Math.random() < 0.36) ? 'star' : 'lantern';
    harbor.spawnTarget(kind, {
      x: THREE.MathUtils.clamp(cx + ox, -5.0, 5.0),
      y: THREE.MathUtils.clamp(cy + oy, 4.8, 11.4),
      paletteIdx: Math.floor(Math.random() * 3),
      label: kind === 'star' ? '★ STAR' : MEMORY_LABELS_2026[Math.floor(Math.random() * MEMORY_LABELS_2026.length)],
    });
  }
}

function spawnGoldenComet(fromLeft = true) {
  const dir = fromLeft ? 1 : -1;
  harbor.spawnTarget('comet', {
    x: fromLeft ? -5.6 : 5.6,
    y: 9.8 + Math.random() * 1.4,
    vx: dir * 2.75,
    vy: -0.35,
    label: '⚡ COMET!',
  });
  audio.playCometShimmer();
  showToast('★ CATCH THE GOLDEN COMET! ★', 1.4);
}

function spawn2026Constellation() {
  if (digitsSpawned) return;
  digitsSpawned = true;
  const digits = ['2', '0', '2', '6'];
  const xs = [-3.35, -1.12, 1.12, 3.35];
  const ys = [9.5, 10.9, 10.9, 9.5];
  digits.forEach((d, idx) => {
    harbor.spawnTarget('digit2026', {
      x: xs[idx],
      y: ys[idx],
      digit: d,
      digitIdx: idx,
      label: d,
    });
  });
  hudGoalPillEl.classList.add('urgent');
  goalTextEl.textContent = 'BLAST 2 · 0 · 2 · 6!';
  showToast('FINAL 10s · BLAST 2026!', 1.7);
}

function startCountdown(firstTapSkyPos = null) {
  score = 0;
  maxChain = 0;
  lanternsLit = 0;
  digitsBlasted = 0;
  digitsSpawned = false;
  sendoffBonusAwarded = false;
  comet1Spawned = false;
  comet2Spawned = false;
  salvoCharge = 25;
  timeLeft = MATCH_DURATION;
  lastWholeSec = Math.ceil(MATCH_DURATION);
  spawnTimer = 1.3;
  fireCooldown = 0;
  revealAge = 0;
  isHoldingSky = false;
  holdSkyPos = null;
  pendingChains.length = 0;
  chainArcs.length = 0;
  floatingPops.length = 0;
  palUsage[0] = 0; palUsage[1] = 0; palUsage[2] = 0;

  hudGoalPillEl.classList.remove('urgent');
  goalTextEl.textContent = 'TAP OR SWEEP SKY TO CHAIN!';
  hudChainEl.classList.remove('show', 'pop');
  harbor.updateMarquee('2026', 'COUNTDOWN TO 2027', false);

  harbor.clearAllTargets();
  harbor.spawnTarget('lantern', { x: -2.2, y: 8.0, paletteIdx: 0, label: 'LATE NIGHTS' });
  harbor.spawnTarget('star',    { x:  0.0, y: 9.2, paletteIdx: 0, label: '★ STAR' });
  harbor.spawnTarget('lantern', { x:  2.2, y: 8.0, paletteIdx: 1, label: 'BIG WINS' });

  audio.startShowMusic();
  setBodyState('play');
  updateHUD();
  showToast('TAP OR DRAG SKY TO LAUNCH!', 1.3);

  if (firstTapSkyPos) {
    fireManualRocket(firstTapSkyPos);
  }
}

// =========================================================================
// SYMPATHETIC CHAIN-REACTION DETONATION ENGINE
// =========================================================================
function processBlastAt(worldPos, chainLevel = 1, blastRadius = 3.35, sourcePalette = selectedPalette) {
  let hitCount = 0;
  for (let i = 0; i < harbor.targets.length; i++) {
    const tg = harbor.targets[i];
    if (!tg.alive) continue;
    const dist = Math.hypot(tg.x - worldPos.x, tg.y - worldPos.y);
    if (dist <= blastRadius + tg.radius * 0.55) {
      tg.alive = false;
      hitCount++;
      const nextChain = chainLevel + hitCount;
      if (nextChain > maxChain) maxChain = nextChain;

      const p0 = harbor.projectToScreen(worldPos);
      const p1 = harbor.projectToScreen(new THREE.Vector3(tg.x, tg.y, tg.z));
      chainArcs.push({
        x0: p0.nx * stageW, y0: p0.ny * stageH,
        x1: p1.nx * stageW, y1: p1.ny * stageH,
        color: SHELL_PALETTES[tg.paletteIdx % SHELL_PALETTES.length].outer,
        life: 1.0,
      });

      pendingChains.push({
        delay: 0.08 + hitCount * 0.06,
        pos: new THREE.Vector3(tg.x, tg.y, tg.z),
        kind: tg.kind,
        paletteIdx: tg.kind === 'lantern' ? tg.paletteIdx : sourcePalette,
        chainLevel: nextChain,
        label: tg.label,
        digitIdx: tg.digitIdx,
      });
    }
  }
}

function executeChainExplosion(item) {
  const isStar = item.kind === 'star';
  const isComet = item.kind === 'comet';
  const isDigit = item.kind === 'digit2026';
  const scale = isComet ? 1.55 : (isDigit ? 1.42 : (isStar ? 1.32 : Math.min(1.40, 1.0 + item.chainLevel * 0.08)));
  const shellType = isComet
    ? 'willow'
    : (isDigit ? 'willow' : (isStar ? 'double' : (item.chainLevel >= 4 ? 'heart' : (item.chainLevel % 2 === 0 ? 'ring' : 'chrysanthemum'))));

  harbor.explodeShell(item.pos, item.paletteIdx, shellType, scale);
  if (isComet) {
    audio.playCometCatch();
  } else if (isDigit) {
    audio.play2026DigitBlast(item.digitIdx);
  } else {
    audio.playFireworkBurst(item.chainLevel, isStar || item.chainLevel >= 4);
  }

  const basePts = isComet ? 1000 : (isDigit ? 800 : (isStar ? 500 : 250));
  const mult = Math.min(6, item.chainLevel);
  const gained = basePts * mult;
  score += gained;

  if (isComet) {
    lanternsLit++;
    salvoCharge = Math.min(100, salvoCharge + 55);
  } else if (isDigit) {
    digitsBlasted++;
    salvoCharge = Math.min(100, salvoCharge + 28);
  } else {
    lanternsLit++;
    salvoCharge = Math.min(100, salvoCharge + (isStar ? 34 : 18));
  }

  if (item.chainLevel >= 2) {
    chainNumEl.textContent = String(item.chainLevel);
    hudChainEl.classList.add('show', 'pop');
    chainBadgeTimer = 1.65;
  }
  if (item.chainLevel >= 3 || isDigit || isStar || isComet) {
    hitstopTimer = Math.max(hitstopTimer, (isDigit || isComet) ? 0.048 : 0.026);
    triggerFlash((isDigit || isComet) ? '255, 234, 152' : '255, 244, 210', (isDigit || isComet) ? 0.22 : 0.12);
  }

  const p = harbor.projectToScreen(item.pos);
  const px = THREE.MathUtils.clamp(p.nx * stageW, 68, stageW - 68);
  const py = THREE.MathUtils.clamp(p.ny * stageH, 120, stageH - 140);
  const col = (isDigit || isComet) ? '#fff292' : (isStar ? '#ffe478' : SHELL_PALETTES[item.paletteIdx % SHELL_PALETTES.length].core);
  const title = isComet
    ? '⚡ COMET CATCH!'
    : (isDigit
        ? `BYE '${item.label}!`
        : (item.chainLevel >= 3 ? `${item.chainLevel}x CHAIN!` : (isStar ? '★ STARBURST!' : item.label || 'SPARK!')));
  floatingPops.push({ x: px, y: py, title, sub: `+${gained}`, color: col, life: 1.0, age: 0, scale: (isDigit || isComet) ? 1.26 : (isStar ? 1.15 : 1.0) });

  if (digitsBlasted >= 4 && !sendoffBonusAwarded) {
    sendoffBonusAwarded = true;
    score += 2027;
    salvoCharge = 100;
    goalTextEl.textContent = '2026 SENT OFF! +2,027!';
    showToast('★ 2026 SENT OFF! +2,027 ★', 1.6);
    triggerFlash('255, 238, 156', 0.24);
    harbor.explodeShell(new THREE.Vector3(-3.8, 11.4, -9.5), 0, 'willow', 1.22);
    harbor.explodeShell(new THREE.Vector3(3.8, 11.4, -9.5), 1, 'heart', 1.20);
  }

  updateHUD();

  const nextRadius = isComet ? 4.8 : (isStar ? 4.3 : (isDigit ? 3.8 : 3.45));
  processBlastAt(item.pos, item.chainLevel, nextRadius, item.paletteIdx);
}

function fireManualRocket(skyPos) {
  if (fireCooldown > 0) return;
  fireCooldown = 0.18;

  const pal = selectedPalette;
  const spec = SHELL_SPECS[pal];
  palUsage[pal]++;

  const p = harbor.projectToScreen(skyPos);
  targetReticles.push({ x: p.nx * stageW, y: p.ny * stageH, color: SHELL_PALETTES[pal].outer, life: 1.0 });

  audio.playMortarLaunch(false);
  harbor.launchRocketTo(
    skyPos,
    pal,
    null,
    (detPos) => {
      score += 60;
      audio.playFireworkBurst(1, false);
      updateHUD();
      processBlastAt(detPos, 1, spec.radius, pal);
    },
    spec.type,
    spec.speed
  );
}

function fireTripleSalvo() {
  if (state !== 'play' || salvoCharge < 100) return;
  salvoCharge = 0;
  updateHUD();
  audio.playMortarLaunch(true);
  showToast('★ TRIPLE SALVO! ★', 1.15);
  triggerFlash('255, 236, 156', 0.16);

  const targets = [
    new THREE.Vector3(-3.4, 8.8, -9.5),
    new THREE.Vector3(0.0, 10.6, -9.5),
    new THREE.Vector3(3.4, 8.8, -9.5),
  ];
  targets.forEach((pos, idx) => {
    const pal = (selectedPalette + idx) % 3;
    harbor.launchRocketTo(
      pos,
      pal,
      idx,
      (detPos) => {
        score += 120;
        audio.playFireworkBurst(2 + idx, true);
        updateHUD();
        processBlastAt(detPos, 2, 4.2, pal);
      },
      idx === 1 ? 'willow' : (idx === 0 ? 'heart' : 'double'),
      1.15
    );
  });
}

function triggerMidnight2027() {
  audio.stopShowMusic();
  harbor.clearAllTargets();
  pendingChains.length = 0;
  toastTimer = 0;
  isHoldingSky = false;
  holdSkyPos = null;
  phaseToastEl.classList.remove('show');
  revealAge = 0;

  let rank = 'B';
  if (score >= 16000 || (digitsBlasted >= 4 && score >= 11000)) rank = 'S';
  else if (score >= 7500 || digitsBlasted >= 3) rank = 'A';

  let favPal = 0;
  if (palUsage[1] > palUsage[favPal]) favPal = 1;
  if (palUsage[2] > palUsage[favPal]) favPal = 2;
  const fortune = FORTUNES_2027[favPal];
  const isNewBest = saveBest(score, rank);

  revealRankEl.textContent = rank;
  revealHeadingEl.textContent = fortune.title;
  revealFortuneEl.textContent = fortune.line;
  revealBestBadgeEl.classList.toggle('hidden', !isNewBest);
  statScoreEl.textContent = score.toLocaleString();
  statChainEl.textContent = `${Math.max(1, maxChain)}x`;
  statSendoffEl.textContent = digitsBlasted >= 4 ? '4/4 ★' : `${digitsBlasted}/4`;

  // Synchronized 3-Cannon Recoil Kick + Giant 3D "2027" Sky-Writing Firework!
  harbor.mortars.forEach((m) => { m.recoil = 1.0; m.aimPitch = -0.58; });
  harbor.updateMarquee('2027', '★ HAPPY NEW YEAR ★', true);
  harbor.explode2027SkyBanner();
  audio.playMidnight2027Finale();
  triggerFlash('255, 246, 198', 0.30);

  encoreTimer = 2.8;
  setBodyState('reveal');
}

function fireEncoreBurst() {
  const x = (Math.random() - 0.5) * 7.6;
  const y = 7.4 + Math.random() * 4.0;
  const pal = Math.floor(Math.random() * SHELL_PALETTES.length);
  const types = ['willow', 'heart', 'double', 'ring'];
  audio.playMortarLaunch(true);
  harbor.launchRocketTo(
    new THREE.Vector3(x, y, -9.5),
    pal,
    null,
    () => audio.playFireworkBurst(4, true),
    types[Math.floor(Math.random() * types.length)],
    1.1
  );
}

// =========================================================================
// INPUT HANDLERS (Zero-Latency Tap + Hold-and-Sweep Rapid Barrage!)
// =========================================================================
function stageNormalizedCoords(e) {
  const rect = stageEl.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
    nx: THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0.04, 0.96),
    ny: THREE.MathUtils.clamp((e.clientY - rect.top) / rect.height, 0.06, 0.86),
  };
}

webglCanvas.addEventListener('pointerdown', (e) => {
  const pt = stageNormalizedCoords(e);
  const skyPos = harbor.screenToSkyPoint(pt.nx, pt.ny);
  if (state === 'ready') {
    startCountdown(skyPos);
    return;
  }
  if (state === 'play') {
    isHoldingSky = true;
    holdSkyPos = skyPos;
    holdScreenPt = { x: pt.x, y: pt.y };
    fireManualRocket(skyPos);
    return;
  }
  if (state === 'reveal') {
    audio.playMortarLaunch(false);
    const pal = Math.floor(Math.random() * SHELL_PALETTES.length);
    const types = ['willow', 'heart', 'double', 'ring'];
    harbor.launchRocketTo(skyPos, pal, null, () => audio.playFireworkBurst(3, true), types[pal % types.length]);
  }
});

webglCanvas.addEventListener('pointermove', (e) => {
  if (!isHoldingSky || state !== 'play') return;
  const pt = stageNormalizedCoords(e);
  holdSkyPos = harbor.screenToSkyPoint(pt.nx, pt.ny);
  holdScreenPt = { x: pt.x, y: pt.y };
  if (fireCooldown <= 0) {
    fireManualRocket(holdSkyPos);
  }
});

const endHold = () => {
  isHoldingSky = false;
  holdSkyPos = null;
  holdScreenPt = null;
};
webglCanvas.addEventListener('pointerup', endHold);
webglCanvas.addEventListener('pointercancel', endHold);
webglCanvas.addEventListener('pointerleave', endHold);

btnStartEl.addEventListener('click', (e) => {
  e.stopPropagation();
  startCountdown(null);
});

shellBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectPalette(Number(btn.dataset.pal));
  });
});

btnSalvoEl.addEventListener('click', (e) => {
  e.stopPropagation();
  fireTripleSalvo();
});

btnReplayEl.addEventListener('click', (e) => {
  e.stopPropagation();
  startCountdown(null);
});

btnEncoreEl.addEventListener('click', (e) => {
  e.stopPropagation();
  fireEncoreBurst();
  setTimeout(fireEncoreBurst, 220);
});

btnSoundEl.addEventListener('click', (e) => {
  e.stopPropagation();
  const muted = audio.toggleMute();
  iconSoundOn.style.display = muted ? 'none' : 'block';
  iconSoundOff.style.display = muted ? 'block' : 'none';
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space' && state === 'play') {
    e.preventDefault();
    if (salvoCharge >= 100) fireTripleSalvo();
    else fireManualRocket(new THREE.Vector3((Math.random() - 0.5) * 6.5, 8.8, -9.5));
  } else if (e.code === 'Digit1') selectPalette(0);
  else if (e.code === 'Digit2') selectPalette(1);
  else if (e.code === 'Digit3') selectPalette(2);
});

// =========================================================================
// 2D RETINA OVERLAYS (Aim Arc, 2026 Glyphs, Comet Tags, Chain Arcs & 2027 Header)
// =========================================================================
function draw2DFX(dt, elapsedSec) {
  fxCtx.clearRect(0, 0, stageW, stageH);

  if (flashAlpha > 0.005) {
    fxCtx.fillStyle = `rgba(${flashRgb}, ${flashAlpha})`;
    fxCtx.fillRect(0, 0, stageW, stageH);
    flashAlpha = Math.max(0, flashAlpha - dt * 1.4);
  }

  // 0. Delicate Golden Ballistic Aiming Arc while holding/sweeping sky!
  if (state === 'play' && isHoldingSky && holdSkyPos && holdScreenPt) {
    const mIdx = harbor.getNearestMortarIndex(holdSkyPos.x);
    const mScreen = harbor.projectToScreen(harbor.getMortarMuzzleWorld(mIdx));
    const sx = mScreen.nx * stageW;
    const sy = mScreen.ny * stageH;
    const tx = holdScreenPt.x;
    const ty = holdScreenPt.y;
    const col = SHELL_PALETTES[selectedPalette].outer;

    fxCtx.save();
    fxCtx.strokeStyle = col;
    fxCtx.globalAlpha = 0.55;
    fxCtx.lineWidth = 2.0;
    fxCtx.setLineDash([6, 8]);
    fxCtx.lineDashOffset = -elapsedSec * 65;
    fxCtx.beginPath();
    fxCtx.moveTo(sx, sy);
    fxCtx.quadraticCurveTo((sx + tx) * 0.5, Math.min(sy, ty) - 48, tx, ty);
    fxCtx.stroke();
    fxCtx.setLineDash([]);

    fxCtx.globalAlpha = 0.85;
    fxCtx.beginPath();
    fxCtx.arc(tx, ty, 12, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 1. Crisp Projected Retina Badges on 3D Targets ("2" "0" "2" "6", Comets & Lantern Tags!)
  if (state === 'play' || state === 'ready') {
    fxCtx.save();
    for (let i = 0; i < harbor.targets.length; i++) {
      const tg = harbor.targets[i];
      if (!tg.alive) continue;
      const p = harbor.projectToScreen(tg.group.position);
      const sx = p.nx * stageW;
      const sy = p.ny * stageH;
      if (sx < 18 || sx > stageW - 18 || sy < 50 || sy > stageH - 120) continue;

      if (tg.kind === 'digit2026') {
        const pulse = 1 + Math.sin(elapsedSec * 7 + tg.phase) * 0.08;
        fxCtx.save();
        fxCtx.translate(sx, sy);
        fxCtx.scale(pulse, pulse);
        fxCtx.font = '900 32px Georgia, serif';
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.strokeStyle = 'rgba(20, 12, 40, 0.92)';
        fxCtx.lineWidth = 5;
        fxCtx.strokeText(tg.digit, 0, 1);
        fxCtx.fillStyle = '#fff5b8';
        fxCtx.fillText(tg.digit, 0, 1);

        fxCtx.font = '900 9.5px "Segoe UI", system-ui, sans-serif';
        fxCtx.fillStyle = '#ffd874';
        fxCtx.fillText('TAP!', 0, 29);
        fxCtx.restore();
      } else if (tg.label && state === 'play') {
        fxCtx.font = tg.kind === 'comet' ? '900 11px "Segoe UI", system-ui, sans-serif' : '800 9.5px "Segoe UI", system-ui, sans-serif';
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.strokeStyle = 'rgba(8, 16, 38, 0.90)';
        fxCtx.lineWidth = 3.4;
        const yOff = tg.kind === 'star' || tg.kind === 'comet' ? 28 : 26;
        fxCtx.strokeText(tg.label, sx, sy + yOff);
        fxCtx.fillStyle = tg.kind === 'comet' ? '#fff48a' : (tg.kind === 'star' ? '#ffea86' : '#ffe8c2');
        fxCtx.fillText(tg.label, sx, sy + yOff);
      }
    }
    fxCtx.restore();
  }

  // 2. Tap Aim Reticle Ripples
  for (let i = targetReticles.length - 1; i >= 0; i--) {
    const r = targetReticles[i];
    r.life -= dt * 2.8;
    if (r.life <= 0) { targetReticles.splice(i, 1); continue; }
    const rad = 10 + (1 - r.life) * 28;
    fxCtx.save();
    fxCtx.globalAlpha = r.life * 0.85;
    fxCtx.strokeStyle = r.color;
    fxCtx.lineWidth = 2.2;
    fxCtx.beginPath();
    fxCtx.arc(r.x, r.y, rad, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 3. Glowing Sympathetic Chain-Reaction Lightning Arcs connecting chained Lanterns
  for (let i = chainArcs.length - 1; i >= 0; i--) {
    const a = chainArcs[i];
    a.life -= dt * 2.6;
    if (a.life <= 0) { chainArcs.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.globalAlpha = a.life;
    fxCtx.strokeStyle = a.color;
    fxCtx.lineWidth = 4.5 * a.life;
    fxCtx.lineCap = 'round';
    fxCtx.beginPath();
    fxCtx.moveTo(a.x0, a.y0);
    const mx = (a.x0 + a.x1) * 0.5;
    const my = (a.y0 + a.y1) * 0.5 - 18;
    fxCtx.quadraticCurveTo(mx, my, a.x1, a.y1);
    fxCtx.stroke();

    fxCtx.strokeStyle = '#ffffff';
    fxCtx.lineWidth = 1.8 * a.life;
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 4. Floating Spring-Pop Chain & Score Callouts
  for (let i = floatingPops.length - 1; i >= 0; i--) {
    const f = floatingPops[i];
    f.age += dt;
    f.life -= dt * 1.15;
    if (f.life <= 0) { floatingPops.splice(i, 1); continue; }
    f.y -= dt * 36;
    const pop = f.age < 0.12 ? 0.6 + (f.age / 0.12) * 0.55 : Math.max(1.0, 1.15 - (f.age - 0.12) * 1.2);
    fxCtx.save();
    fxCtx.translate(f.x, f.y);
    fxCtx.scale(pop * f.scale, pop * f.scale);
    fxCtx.globalAlpha = Math.min(1, f.life * 1.5);
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';

    fxCtx.font = '900 15.5px "Segoe UI", system-ui, sans-serif';
    fxCtx.strokeStyle = 'rgba(10, 18, 42, 0.94)';
    fxCtx.lineWidth = 4.5;
    fxCtx.strokeText(f.title, 0, 0);
    fxCtx.fillStyle = f.color;
    fxCtx.fillText(f.title, 0, 0);

    if (f.sub) {
      fxCtx.font = '900 12.5px "Segoe UI", system-ui, sans-serif';
      fxCtx.lineWidth = 3.8;
      fxCtx.strokeText(f.sub, 0, 17);
      fxCtx.fillStyle = '#fffef4';
      fxCtx.fillText(f.sub, 0, 17);
    }
    fxCtx.restore();
  }

  // 5. Giant Subtle Transparent Countdown Watermark during Final 5 Seconds
  if (state === 'play' && timeLeft > 0 && timeLeft <= 5.05) {
    const sec = Math.ceil(timeLeft);
    const frac = timeLeft - Math.floor(timeLeft);
    const sc = 1.0 + frac * 0.25;
    fxCtx.save();
    fxCtx.translate(stageW * 0.5, stageH * 0.44);
    fxCtx.scale(sc, sc);
    fxCtx.globalAlpha = 0.28 + frac * 0.28;
    fxCtx.font = '900 96px Georgia, serif';
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillStyle = '#fff2a4';
    fxCtx.fillText(String(sec), 0, 0);
    fxCtx.restore();
  }

  // 6. Radiant "★ HAPPY NEW YEAR ★" Header cleanly ABOVE the 3D "2 0 2 7" sky-writing firework!
  if (state === 'reveal') {
    const p27 = harbor.projectToScreen(new THREE.Vector3(0, 12.6, -9.5));
    const rx = p27.nx * stageW;
    const ry = THREE.MathUtils.clamp(p27.ny * stageH, 68, stageH * 0.20);
    const pop = Math.min(1, revealAge * 3.0);
    const shimmer = 0.88 + Math.sin(elapsedSec * 5.2) * 0.12;
    fxCtx.save();
    fxCtx.translate(rx, ry);
    fxCtx.scale(0.86 + pop * 0.14, 0.86 + pop * 0.14);
    fxCtx.globalAlpha = pop * shimmer;
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';

    fxCtx.shadowColor = 'rgba(255, 198, 72, 0.90)';
    fxCtx.shadowBlur = 14;
    fxCtx.font = '900 15px Georgia, serif';
    fxCtx.strokeStyle = 'rgba(14, 18, 46, 0.90)';
    fxCtx.lineWidth = 4;
    fxCtx.strokeText('★  HAPPY NEW YEAR  ★', 0, 0);
    fxCtx.fillStyle = '#fff5be';
    fxCtx.fillText('★  HAPPY NEW YEAR  ★', 0, 0);
    fxCtx.restore();
  }
}

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
seedWarmupLanterns();

let prevNow = performance.now();
let slowFrameCount = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - prevNow) / 1000);
  prevNow = now;
  const elapsedSec = now / 1000;

  if (dt > 0.036) {
    slowFrameCount++;
    if (slowFrameCount > 24 && !adaptiveReduced) {
      adaptiveReduced = true;
      handleResize();
    }
  } else if (slowFrameCount > 0) {
    slowFrameCount--;
  }

  if (fireCooldown > 0) fireCooldown -= dt;
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) phaseToastEl.classList.remove('show');
  }
  if (chainBadgeTimer > 0) {
    chainBadgeTimer -= dt;
    if (chainBadgeTimer <= 0) hudChainEl.classList.remove('show', 'pop');
    else if (chainBadgeTimer < 1.45) hudChainEl.classList.remove('pop');
  }

  let hype = 0;

  if (state === 'ready') {
    ambientTimer -= dt;
    if (ambientTimer <= 0) {
      ambientTimer = 2.4 + Math.random() * 1.2;
      const ax = (Math.random() - 0.5) * 7.8;
      const ay = 8.4 + Math.random() * 3.8;
      harbor.explodeShell(new THREE.Vector3(ax, ay, -9.5), Math.floor(Math.random() * 3), Math.random() < 0.5 ? 'willow' : 'heart', 0.85);
    }
    if (harbor.targets.length < 3) {
      harbor.spawnTarget('lantern', {
        x: (Math.random() - 0.5) * 6.4,
        y: 5.4 + Math.random() * 2.5,
        paletteIdx: Math.floor(Math.random() * 3),
      });
    }
  } else if (state === 'play') {
    timeLeft = Math.max(0, timeLeft - dt);
    const wholeSec = Math.ceil(timeLeft);
    hype = THREE.MathUtils.clamp((salvoCharge / 100) * 0.6 + (timeLeft <= 10 ? 0.45 : 0), 0, 1);
    audio.updateMusic(dt, hype, timeLeft <= 10);

    if (isHoldingSky && holdSkyPos && fireCooldown <= 0) {
      fireManualRocket(holdSkyPos);
    }

    if (wholeSec < lastWholeSec) {
      lastWholeSec = wholeSec;
      updateHUD();
      if (wholeSec === 23 && !comet1Spawned) {
        comet1Spawned = true;
        spawnGoldenComet(true);
      } else if (wholeSec === 15 && !comet2Spawned) {
        comet2Spawned = true;
        spawnGoldenComet(false);
      }
      if (wholeSec === 10) {
        spawn2026Constellation();
      }
      if (wholeSec <= 10 && wholeSec >= 1) {
        audio.playCountdownBell(wholeSec);
        harbor.updateMarquee(String(wholeSec), 'SECONDS TO 2027!', wholeSec <= 3);
      }
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = timeLeft <= 10 ? 2.4 : 2.0;
      spawnWave();
    }

    for (let i = pendingChains.length - 1; i >= 0; i--) {
      pendingChains[i].delay -= dt;
      if (pendingChains[i].delay <= 0) {
        const item = pendingChains.splice(i, 1)[0];
        executeChainExplosion(item);
      }
    }

    if (timeLeft <= 0) {
      triggerMidnight2027();
    }
  } else if (state === 'reveal') {
    revealAge += dt;
    hype = 0.72;
    encoreTimer -= dt;
    if (encoreTimer <= 0) {
      encoreTimer = 2.4 + Math.random() * 1.2;
      const types = ['willow', 'heart', 'double', 'ring'];
      harbor.explodeShell(
        new THREE.Vector3((Math.random() - 0.5) * 7.8, 7.4 + Math.random() * 2.0, -9.5),
        Math.floor(Math.random() * SHELL_PALETTES.length),
        types[Math.floor(Math.random() * types.length)],
        0.95
      );
    }
  }

  let visualDt = dt;
  if (hitstopTimer > 0) {
    hitstopTimer -= dt;
    visualDt = dt * 0.14;
  }

  harbor.update(visualDt, elapsedSec, hype, state === 'reveal', state === 'play' && salvoCharge >= 100);
  const fever = state === 'reveal' ? 0.25 : THREE.MathUtils.clamp((salvoCharge - 55) / 45, 0, 1) * 0.5;
  postFX.render(harbor.scene, harbor.camera, fever, adaptiveReduced);
  draw2DFX(dt, elapsedSec);
}

requestAnimationFrame(tick);

window.__MIDNIGHT_SPARK__ = {
  getState: () => ({
    state,
    timeLeft: Number(timeLeft.toFixed(1)),
    score,
    maxChain,
    lanternsLit,
    digitsBlasted,
    salvoCharge,
    activeTargets: harbor.targets.length,
    stageW,
    stageH,
  }),
};
