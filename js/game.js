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

const btnStartEl = document.getElementById('btn-start');
const shellBtns = Array.from(document.querySelectorAll('.shell-btn[data-pal]'));
const btnSurgeEl = document.getElementById('btn-salvo');
const surgeFillEl = document.getElementById('salvo-fill');
const surgeLabelEl = document.getElementById('salvo-label');

const revealRankEl = document.getElementById('reveal-rank');
const revealHeadingEl = document.getElementById('reveal-heading');
const revealBestBadgeEl = document.getElementById('reveal-best-badge');
const statScoreEl = document.getElementById('stat-score');
const statChainEl = document.getElementById('stat-chain');
const statSendoffEl = document.getElementById('stat-sendoff');
const btnReplayEl = document.getElementById('btn-replay');
const btnEncoreEl = document.getElementById('btn-encore');
const btnEncoreCardEl = document.getElementById('btn-encore-card');
const btnEncoreReplayEl = document.getElementById('btn-encore-replay');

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
// SPARKLER THEMES & PERSISTENT RECORD
// =========================================================================
const SHELL_SPECS = [
  { type: 'willow', color: '#ffd45c', glow: '#fff8d0' },
  { type: 'heart',  color: '#ff528e', glow: '#ffe2ee' },
  { type: 'ring',   color: '#46ccff', glow: '#e0faff' },
];

const STORAGE_KEY = 'midnight_spark_27_best_v4';

function loadBest() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { score: 0 };
  } catch {
    return { score: 0 };
  }
}

function saveBest(newScore) {
  const prev = loadBest();
  const isNewBest = newScore > (prev.score || 0);
  if (isNewBest) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ score: newScore })); } catch {}
  }
  return isNewBest;
}

// =========================================================================
// ANIMATION-FIRST GAME STATE
// =========================================================================
const MATCH_DURATION = 35.0;

let state = 'ready'; // 'ready' | 'play' | 'reveal' | 'encore'
let timeLeft = MATCH_DURATION;
let lastWholeSec = 35;
let score = 0;
let displayScore = 0; // Smooth rolling counter animation!
let bestLink = 0;
let cloudsCleared = 0;
let digitsBlasted = 0;
let digitsSpawned = false;
let sendoffBonusAwarded = false;
let comet1Spawned = false;
let comet2Spawned = false;
let tutorialDone = false;

let crystalCharge = 0; // 0..100
let selectedPalette = 0;

let spawnTimer = 2.0;
let cloudTimer = 2.6;
let ambientTimer = 1.0;
let encoreTimer = 0;
let bannerRefreshTimer = 0;
let revealAge = 0;
let chainBadgeTimer = 0;
let hitstopTimer = 0;
let flashAlpha = 0;
let flashRgb = '255, 240, 180';

// Live Sparkler Fuse Drawing State
let isDrawing = false;
let pointerStartPt = null;
let dragDistance = 0;
let fuseScreenPts = [];
let fuseWorldPts = [];
let linkedTargets = [];
let lastSparkEmitDist = 0;

// Choreographed Live Animation Queues!
const activeSnaps = [];
const pendingDetonations = [];
const pathRunners = []; // Glowing comets zipping sequentially along drawn Sky-Art / Constellation paths!
const finaleWaves = []; // Staggered 5-wave Midnight Grand Finale Symphony!
const energyBeams = [];
const floatingPops = [];
const targetReticles = [];
const sparkBursts2D = [];

function setBodyState(next) {
  state = next;
  document.body.className = `state-${next}`;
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
  hudScoreEl.textContent = Math.round(displayScore).toLocaleString();
  const secCeil = Math.max(0, Math.ceil(timeLeft));
  hudClockEl.textContent = `00:${String(secCeil).padStart(2, '0')}`;
  hudClockPillEl.classList.toggle('final-ten', state === 'play' && secCeil <= 10 && secCeil > 0);

  const pct = Math.min(100, Math.round(crystalCharge));
  surgeFillEl.style.width = `${pct}%`;
  const ready = pct >= 100;
  btnSurgeEl.disabled = !ready;
  btnSurgeEl.classList.toggle('ready', ready);
  surgeLabelEl.textContent = ready ? '★ SURGE!' : `⚡ ${pct}%`;
}

function emit2DSparks(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 55 + Math.random() * 145;
    sparkBursts2D.push({
      x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
      color, life: 1.0, size: 2.0 + Math.random() * 2.4,
    });
  }
}

function shootBeamToCrystal(fromWorldPos, color = '#ffe884') {
  const p0 = harbor.projectToScreen(fromWorldPos);
  const p1 = harbor.projectToScreen(harbor.getCrystalBallWorldPos());
  energyBeams.push({
    x0: p0.nx * stageW, y0: p0.ny * stageH,
    x1: p1.nx * stageW, y1: p1.ny * stageH,
    color, life: 1.0,
  });
}

// Launch a blazing animated spark runner that physically zips along your drawn stroke, blooming 3D fireworks as it goes!
function launchChoreographedPathRunner(worldPts, palIdx = 0) {
  if (!worldPts || worldPts.length < 2) return;
  // Subsample cleanly to ~16 animated nodes so the zip animation lasts ~0.35s!
  const nodes = [];
  const step = Math.max(1, Math.floor(worldPts.length / 16));
  for (let i = 0; i < worldPts.length; i += step) nodes.push(worldPts[i].clone());
  nodes.push(worldPts[worldPts.length - 1].clone());
  pathRunners.push({ nodes, idx: 0, timer: 0, palIdx });
}

// Minimal Pop-In Micro Numbers ONLY (+1200, 3★, ×2) — NEVER obscures the fireworks!
function spawnMicroPop(worldPos, text, color = '#fff292', scale = 1.0) {
  const p = harbor.projectToScreen(worldPos);
  const px = THREE.MathUtils.clamp(p.nx * stageW, 56, stageW - 56);
  const py = THREE.MathUtils.clamp(p.ny * stageH, 92, stageH - 125);
  floatingPops.push({ x: px, y: py, text, color, life: 1.0, age: 0, scale });
}

// =========================================================================
// SPAWNING EXPRESSIVE 3D STARS & ANIMATED GRUMPY STORM CLOUDS (ZERO LABELS!)
// =========================================================================
function seedReadyPreview() {
  harbor.clearAllTargets();
  harbor.spawnTarget('wish',  { x: -3.2, y: 9.2, vx: 0.12, vy: 0.04, paletteIdx: 0 });
  harbor.spawnTarget('wish',  { x: -1.8, y: 7.2, vx: 0.10, vy: 0.04, paletteIdx: 1 });
  harbor.spawnTarget('wish',  { x:  2.9, y: 9.1, vx: -0.12, vy: 0.04, paletteIdx: 2 });
  harbor.spawnTarget('cloud', { x:  2.7, y: 6.4, vx: -0.26, vy: 0 });
}

function spawnStarterCluster() {
  // Inviting smiling 3-star arc cleanly BELOW the 3D Crystal NYE Ball Spire!
  harbor.spawnTarget('wish', { x: -2.85, y: 7.5, vx: 0.10, vy: 0.03, paletteIdx: 2 });
  harbor.spawnTarget('wish', { x:  0.00, y: 6.4, vx: -0.04, vy: 0.03, paletteIdx: 0 });
  harbor.spawnTarget('wish', { x:  2.85, y: 7.5, vx: -0.10, vy: 0.03, paletteIdx: 1 });
}

function spawnWishCluster() {
  const wishCount = harbor.targets.filter((t) => t.alive && t.kind === 'wish').length;
  if (wishCount >= 6) return;

  const inFinalTen = timeLeft <= 10.5;
  const cx = (Math.random() - 0.5) * 4.4;
  const cy = inFinalTen ? (5.6 + Math.random() * 1.8) : (6.2 + Math.random() * 3.6);
  const count = inFinalTen ? 2 : 3;

  for (let i = 0; i < count; i++) {
    if (harbor.targets.length >= 10) break;
    const ox = (i - (count - 1) * 0.5) * (2.15 + Math.random() * 0.45);
    const oy = (i === 1 ? 1.10 : -0.22) + (Math.random() - 0.5) * 0.65;
    harbor.spawnTarget('wish', {
      x: THREE.MathUtils.clamp(cx + ox, -4.5, 4.5),
      y: THREE.MathUtils.clamp(cy + oy, 5.2, 11.4),
      paletteIdx: Math.floor(Math.random() * 3),
    });
  }
}

function spawnStormCloud() {
  const existingClouds = harbor.targets.filter((t) => t.alive && t.kind === 'cloud');
  if (existingClouds.length >= 3) return;
  let cx = (Math.random() < 0.5 ? -3.0 : 3.0) + (Math.random() - 0.5) * 1.4;
  let cy = 6.2 + Math.random() * 3.8;
  for (let tries = 0; tries < 6; tries++) {
    const tooClose = existingClouds.some((c) => Math.hypot(c.x - cx, c.y - cy) < 2.9);
    if (!tooClose) break;
    cx = (Math.random() - 0.5) * 7.6;
    cy = 6.0 + Math.random() * 4.2;
  }
  harbor.spawnTarget('cloud', {
    x: cx, y: cy,
    vx: (cx < 0 ? 1 : -1) * (0.50 + Math.random() * 0.25),
    vy: 0,
  });
}

function spawnGoldenComet(fromLeft = true) {
  const dir = fromLeft ? 1 : -1;
  harbor.spawnTarget('comet', {
    x: fromLeft ? -5.5 : 5.5,
    y: 10.0 + Math.random() * 1.2,
    vx: dir * 2.55,
    vy: -0.25,
  });
  audio.playCometShimmer();
}

function spawn2026Constellation() {
  if (digitsSpawned) return;
  digitsSpawned = true;
  // Clear lingering mid-sky clutter so 2·0·2·6 & the descending 3D Crystal Ball shine cleanly!
  harbor.targets.slice().forEach((t) => {
    if (t.alive && t.kind !== 'comet') {
      harbor.playTargetExitAnimation(t, 'pop', null);
    }
  });
  const digits = ['2', '0', '2', '6'];
  const xs = [-3.35, -1.12, 1.12, 3.35];
  const ys = [9.2, 10.6, 10.6, 9.2];
  digits.forEach((d, idx) => {
    harbor.spawnTarget('digit2026', { x: xs[idx], y: ys[idx], digit: d, digitIdx: idx });
  });
  harbor.triggerBargeFountains(1.6);
  harbor.triggerCameraAccent({ kickZ: -0.45, fov: 2.5 });
}

function startCountdown() {
  score = 0;
  displayScore = 0;
  bestLink = 0;
  cloudsCleared = 0;
  digitsBlasted = 0;
  digitsSpawned = false;
  sendoffBonusAwarded = false;
  comet1Spawned = false;
  comet2Spawned = false;
  tutorialDone = false;

  crystalCharge = 25;
  timeLeft = MATCH_DURATION;
  lastWholeSec = Math.ceil(MATCH_DURATION);
  spawnTimer = 3.0;
  cloudTimer = 2.6;
  revealAge = 0;

  pendingDetonations.length = 0;
  pathRunners.length = 0;
  finaleWaves.length = 0;
  activeSnaps.length = 0;
  energyBeams.length = 0;
  floatingPops.length = 0;
  targetReticles.length = 0;
  resetDrawingState();

  hudChainEl.classList.remove('show', 'pop');
  harbor.updateMarquee('2026', '→ 2027', false);
  harbor.clearAllTargets();
  spawnStarterCluster();

  // Dynamic Opening Dolly Swoop + Celebratory Barge Spark Kick!
  harbor.triggerCameraAccent({ kickZ: -0.65, liftY: 0.25, fov: 2.4 });
  harbor.triggerBargeFountains(0.9);

  audio.startShowMusic();
  setBodyState('play');
  updateHUD();
}

function resetDrawingState() {
  for (let i = 0; i < linkedTargets.length; i++) {
    harbor.setTargetLinked(linkedTargets[i], false);
  }
  isDrawing = false;
  pointerStartPt = null;
  dragDistance = 0;
  fuseScreenPts = [];
  fuseWorldPts = [];
  linkedTargets = [];
  lastSparkEmitDist = 0;
}

// =========================================================================
// LASSO-PURIFY WINDING MATH
// =========================================================================
function computeWindingAngle(pts, cx, cy) {
  if (pts.length < 7) return 0;
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a1 = Math.atan2(pts[i - 1].y - cy, pts[i - 1].x - cx);
    const a2 = Math.atan2(pts[i].y - cy, pts[i].x - cx);
    let da = a2 - a1;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    total += da;
  }
  return Math.abs(total);
}

function findLassoedClouds(pts) {
  if (pts.length < 8) return [];
  const res = [];
  for (let i = 0; i < harbor.targets.length; i++) {
    const tg = harbor.targets[i];
    if (!tg.alive || tg.kind !== 'cloud') continue;
    const p = harbor.projectToScreen(tg.group.position);
    if (computeWindingAngle(pts, p.nx * stageW, p.ny * stageH) >= 4.25) {
      res.push(tg);
    }
  }
  return res;
}

// =========================================================================
// EXPLOSIVE ANIMATED DETONATIONS (CONFETTI + DOUBLE BLOOMS + CLOUD COMEDY!)
// =========================================================================
function check2026SendoffComplete(wasOneSweep = false) {
  if (digitsBlasted >= 4 && !sendoffBonusAwarded) {
    sendoffBonusAwarded = true;
    const bonus = wasOneSweep ? 3027 : 2027;
    score += bonus;
    crystalCharge = 100;
    triggerFlash('255, 240, 162', 0.28);
    harbor.triggerBargeFountains(2.4);
    harbor.explodeShell(new THREE.Vector3(-3.8, 11.4, -9.5), 0, 'willow', 1.30);
    harbor.explodeShell(new THREE.Vector3(3.8, 11.4, -9.5), 1, 'heart', 1.28);
    harbor.spawnConfettiBurst(new THREE.Vector3(0, 10.6, -8.0), 42, 6.8);
    spawnMicroPop(new THREE.Vector3(0, 10.2, -9.5), `+${bonus}`, '#fff59c', 1.38);
    updateHUD();
  }
}

function finishCloudBurst(pos, isLasso, isSnap) {
  const palIdx = isLasso ? 0 : selectedPalette;
  harbor.explodeShell(pos, palIdx, isLasso ? 'willow' : 'double', isLasso ? 1.55 : (isSnap ? 1.42 : 1.18));
  if (isLasso) {
    // Secondary rainbow heart burst right on top of the lasso-purified golden willow!
    harbor.explodeShell(pos, 1, 'heart', 1.22);
    harbor.spawnConfettiBurst(pos, 42, 6.8);
    harbor.triggerBargeFountains(1.6);
  } else {
    harbor.spawnConfettiBurst(pos, isSnap ? 30 : 20, 5.6);
  }
  audio.playCloudBlast(isSnap, isLasso);
  cloudsCleared++;

  const gained = isLasso ? 1800 : (isSnap ? 1300 : 650);
  score += gained;
  crystalCharge = Math.min(100, crystalCharge + (isLasso ? 36 : (isSnap ? 28 : 18)));
  shootBeamToCrystal(pos, isLasso ? '#fff08c' : '#a8e4ff');

  if (isLasso || isSnap) {
    hitstopTimer = Math.max(hitstopTimer, 0.045);
    triggerFlash('255, 240, 168', 0.24);
  }
  spawnMicroPop(pos, isLasso ? `★ +${gained}` : (isSnap ? `×2 +${gained}` : `+${gained}`), isLasso ? '#fff288' : '#e4ccff', isLasso ? 1.30 : 1.12);
  updateHUD();
}

function detonateTargetNow(tg, chainIdx = 1, totalLinked = 1, opts = {}) {
  if (!tg || !tg.alive) return;
  const pos = new THREE.Vector3(tg.x, tg.y, tg.z);
  const isCloud = tg.kind === 'cloud';
  const isDigit = tg.kind === 'digit2026';
  const isComet = tg.kind === 'comet';

  if (isCloud) {
    // Expressive Cartoon Cloud Exit Animation (Pufferfish Inflate-Pop OR Dizzy Golden Tornado Spin!)
    const isLasso = !!opts.isLasso;
    const isSnap = !!opts.isPerfectSnap;
    harbor.playTargetExitAnimation(tg, isLasso ? 'vortex' : 'pop', () => {
      finishCloudBurst(pos, isLasso, isSnap);
    });
    return;
  }

  tg.alive = false;
  const spec = SHELL_SPECS[selectedPalette];
  const scale = isComet ? 1.55 : (isDigit ? 1.45 : Math.min(1.48, 1.0 + totalLinked * 0.12));
  const shellType = isComet
    ? 'willow'
    : (isDigit ? 'willow' : (totalLinked >= 3 ? spec.type : (chainIdx % 2 === 0 ? 'double' : 'chrysanthemum')));

  harbor.explodeShell(pos, isDigit ? 0 : (tg.paletteIdx ?? selectedPalette), shellType, scale);
  // Secondary glitter ring bloom on high links for jaw-dropping multi-stage hanabi!
  if (totalLinked >= 3 || isComet) {
    harbor.explodeShell(pos, (selectedPalette + 1) % 3, 'ring', scale * 0.78);
    harbor.triggerBargeFountains(1.1);
  }

  if (isComet) audio.playCometCatch();
  else if (isDigit) audio.play2026DigitBlast(tg.digitIdx);
  else audio.playFireworkBurst(chainIdx + (totalLinked >= 3 ? 2 : 0), totalLinked >= 3);

  const basePts = isComet ? 1200 : (isDigit ? 850 : 400);
  const mult = Math.max(1, totalLinked);
  const gained = basePts * mult;
  score += gained;

  if (isDigit) {
    digitsBlasted++;
    crystalCharge = Math.min(100, crystalCharge + 24);
  } else if (isComet) {
    crystalCharge = Math.min(100, crystalCharge + 48);
  } else {
    crystalCharge = Math.min(100, crystalCharge + (10 + totalLinked * 4));
  }

  shootBeamToCrystal(pos, SHELL_PALETTES[(tg.paletteIdx ?? 0) % SHELL_PALETTES.length].outer);

  if (totalLinked >= 2 || isDigit || isComet) {
    hitstopTimer = Math.max(hitstopTimer, (isDigit || isComet || totalLinked >= 3) ? 0.042 : 0.022);
    triggerFlash('255, 240, 178', (isDigit || totalLinked >= 4) ? 0.24 : 0.12);
  }

  const col = (isDigit || isComet) ? '#fff292' : SHELL_PALETTES[(tg.paletteIdx ?? 0) % 3].core;
  const popTxt = totalLinked >= 2 && chainIdx === totalLinked ? `${totalLinked}★ +${gained}` : `+${gained}`;
  spawnMicroPop(pos, popTxt, col, (isDigit || isComet || (totalLinked >= 3 && chainIdx === totalLinked)) ? 1.24 : 1.0);

  if (isDigit) check2026SendoffComplete(!!opts.oneSweepDigits);
  updateHUD();
}

function fireGuidedMortarAtTarget(tg) {
  if (!tg || !tg.alive) return;
  const pos = new THREE.Vector3(tg.x, tg.y, tg.z);
  const pal = tg.kind === 'cloud' ? selectedPalette : (tg.paletteIdx ?? selectedPalette);
  const spec = SHELL_SPECS[selectedPalette];
  const p = harbor.projectToScreen(pos);
  targetReticles.push({ x: p.nx * stageW, y: p.ny * stageH, color: spec.color, life: 1.0 });

  audio.playMortarLaunch(false);
  const rk = harbor.launchRocketTo(
    pos, pal, null,
    () => { if (tg.alive) detonateTargetNow(tg, 1, 1); },
    spec.type,
    tg.kind === 'cloud' ? 0.88 : 1.25
  );

  if (tg.kind === 'cloud' || tg.kind === 'comet') {
    tg.targeted = true;
    activeSnaps.push({ rk, target: tg });
  }
}

function tryTriggerTimedSnap(screenPt) {
  for (let i = activeSnaps.length - 1; i >= 0; i--) {
    const s = activeSnaps[i];
    if (!s.target.alive || s.rk.detonated) {
      activeSnaps.splice(i, 1);
      continue;
    }
    const p = harbor.projectToScreen(s.target.group.position);
    const dist = Math.hypot(p.nx * stageW - screenPt.x, p.ny * stageH - screenPt.y);
    if (dist <= 82 && s.rk.t >= 0.34 && s.rk.t <= 0.96) {
      s.rk.detonated = true;
      activeSnaps.splice(i, 1);
      const center = new THREE.Vector3(s.target.x, s.target.y, s.target.z);
      detonateTargetNow(s.target, 1, 1, { isPerfectSnap: true });

      for (let j = 0; j < harbor.targets.length; j++) {
        const other = harbor.targets[j];
        if (other.alive && other.kind === 'cloud' && Math.hypot(other.x - center.x, other.y - center.y) <= 4.4) {
          detonateTargetNow(other, 1, 1, { isPerfectSnap: false });
        }
      }
      return true;
    }
  }
  return false;
}

function fireCrystalSurge() {
  if (state !== 'play' || crystalCharge < 100) return;
  crystalCharge = 0;
  updateHUD();
  audio.playCrystalSurge();
  harbor.triggerCrystalPurifyWave();
  triggerFlash('255, 244, 172', 0.28);

  const clouds = harbor.targets.filter((t) => t.alive && t.kind === 'cloud');
  clouds.forEach((c, idx) => {
    pendingDetonations.push({ delay: 0.06 + idx * 0.09, target: c, chainIdx: 1, totalLinked: 1, opts: { isLasso: true } });
  });

  const lock = harbor.targets.find((t) => t.alive && t.kind === 'digit2026');
  if (lock) {
    pendingDetonations.push({ delay: 0.14, target: lock, chainIdx: 1, totalLinked: 2, opts: {} });
  }

  [
    new THREE.Vector3(-3.6, 8.8, -9.5),
    new THREE.Vector3(0.0, 10.8, -9.5),
    new THREE.Vector3(3.6, 8.8, -9.5),
  ].forEach((pos, idx) => {
    harbor.launchRocketTo(
      pos, (selectedPalette + idx) % 3, idx,
      () => { score += 200; audio.playFireworkBurst(4 + idx, true); updateHUD(); },
      idx === 1 ? 'willow' : (idx === 0 ? 'heart' : 'ring'),
      1.18
    );
  });
}

// =========================================================================
// CHOREOGRAPHED 5-WAVE MIDNIGHT 2027 GRAND FINALE SPECTACLE!
// =========================================================================
function triggerMidnight2027() {
  audio.stopShowMusic();
  harbor.clearAllTargets();
  pendingDetonations.length = 0;
  activeSnaps.length = 0;
  resetDrawingState();
  revealAge = 0;

  let rank = 'B';
  if (score >= 15000 || (digitsBlasted >= 4 && score >= 10500)) rank = 'S';
  else if (score >= 7500 || digitsBlasted >= 3) rank = 'A';

  const isNewBest = saveBest(score);
  revealRankEl.textContent = rank;
  revealHeadingEl.textContent = 'HAPPY 2027!';
  revealBestBadgeEl.classList.toggle('hidden', !isNewBest);
  statScoreEl.textContent = score.toLocaleString();
  statChainEl.textContent = `${Math.max(1, bestLink)}★`;
  statSendoffEl.textContent = digitsBlasted >= 4 ? '4/4 ★' : `${digitsBlasted}/4`;

  // WAVE 0: Crystal Ball Slam + 360° 3D Barge Flip ("2026" -> "2027"!) + Twin Fountains + Giant 3D "2027"!
  harbor.mortars.forEach((m) => { m.recoil = 1.0; m.aimPitch = -0.60; });
  harbor.updateMarquee('2027', '★ HAPPY NEW YEAR ★', true);
  harbor.triggerBargeFlip();
  harbor.triggerCrystalPurifyWave();
  harbor.explode2027SkyBanner();
  audio.playMidnight2027Finale();
  triggerFlash('255, 246, 198', 0.36);

  // WAVES 1-4: Choreographed Sweeping Firework Symphony across the Midnight Harbor!
  finaleWaves.length = 0;
  finaleWaves.push(
    { delay: 0.55, x: -4.2, y: 8.6, pal: 1, type: 'heart',  scale: 1.25 },
    { delay: 0.72, x:  4.2, y: 8.6, pal: 2, type: 'ring',   scale: 1.25 },
    { delay: 1.25, x: -2.4, y: 9.8, pal: 0, type: 'willow', scale: 1.32 },
    { delay: 1.42, x:  2.4, y: 9.8, pal: 3, type: 'double', scale: 1.32 },
    { delay: 2.05, x:  0.0, y: 9.2, pal: 0, type: 'willow', scale: 1.45 },
    { delay: 2.20, x: -4.6, y: 7.4, pal: 1, type: 'heart',  scale: 1.18 },
    { delay: 2.35, x:  4.6, y: 7.4, pal: 2, type: 'double', scale: 1.18 }
  );

  encoreTimer = 3.2;
  bannerRefreshTimer = 4.8;
  setBodyState('reveal');
}

// =========================================================================
// INPUT HANDLERS: LIVE CANNON TRACKING · SPARKLER FUSE · LASSO · SKY-ART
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

function findClosestTargetInScreen(pt, maxPx = 46, filterFn = null) {
  let best = null;
  let bestD = maxPx;
  for (let i = 0; i < harbor.targets.length; i++) {
    const tg = harbor.targets[i];
    if (!tg.alive) continue;
    if (filterFn && !filterFn(tg)) continue;
    const p = harbor.projectToScreen(tg.group.position);
    const d = Math.hypot(p.nx * stageW - pt.x, p.ny * stageH - pt.y);
    if (d < bestD) { bestD = d; best = tg; }
  }
  return best;
}

function checkFuseLinksAt(pt) {
  if (dragDistance > 30) {
    const hitCloud = findClosestTargetInScreen(pt, 25, (t) => t.kind === 'cloud');
    if (hitCloud) {
      audio.playFuseZap();
      emit2DSparks(pt.x, pt.y, '#c486ff', 16);
      triggerFlash('164, 96, 255', 0.18);
      harbor.triggerShake(0.15, 0.20);
      spawnMicroPop(new THREE.Vector3(hitCloud.x, hitCloud.y, hitCloud.z), '⚡!', '#e2c4ff', 1.25);
      resetDrawingState();
      return;
    }
  }

  const linkable = findClosestTargetInScreen(
    pt, 46,
    (t) => !t.linked && (t.kind === 'wish' || t.kind === 'comet' || t.kind === 'digit2026')
  );
  if (linkable) {
    harbor.setTargetLinked(linkable, true);
    linkedTargets.push(linkable);
    audio.playFuseSnap(linkedTargets.length);

    const p = harbor.projectToScreen(linkable.group.position);
    emit2DSparks(p.nx * stageW, p.ny * stageH, SHELL_SPECS[selectedPalette].color, 12);

    if (linkedTargets.length >= 2) {
      chainNumEl.textContent = String(linkedTargets.length);
      hudChainEl.classList.add('show', 'pop');
      chainBadgeTimer = 1.6;
    }
  }
}

webglCanvas.addEventListener('pointerdown', (e) => {
  const pt = stageNormalizedCoords(e);
  const skyPos = harbor.screenToSkyPoint(pt.nx, pt.ny);
  harbor.aimMortarsAt(skyPos);

  if (state === 'ready') {
    startCountdown();
    isDrawing = true;
    pointerStartPt = pt;
    dragDistance = 0;
    fuseScreenPts = [pt];
    fuseWorldPts = [skyPos];
    linkedTargets = [];
    checkFuseLinksAt(pt);
    return;
  }

  if (state === 'play') {
    if (tryTriggerTimedSnap(pt)) return;
    isDrawing = true;
    pointerStartPt = pt;
    dragDistance = 0;
    fuseScreenPts = [pt];
    fuseWorldPts = [skyPos];
    linkedTargets = [];
    lastSparkEmitDist = 0;
    checkFuseLinksAt(pt);
    return;
  }

  if (state === 'encore') {
    isDrawing = true;
    pointerStartPt = pt;
    dragDistance = 0;
    fuseScreenPts = [pt];
    fuseWorldPts = [skyPos];
    lastSparkEmitDist = 0;
    audio.ensureContext();
    harbor.emitSparklerPoint(skyPos, selectedPalette);
    return;
  }

  if (state === 'reveal') {
    audio.playMortarLaunch(false);
    const pal = Math.floor(Math.random() * 3);
    harbor.launchRocketTo(skyPos, pal, null, () => audio.playFireworkBurst(3, true), SHELL_SPECS[pal].type);
  }
});

webglCanvas.addEventListener('pointermove', (e) => {
  if (!isDrawing) return;
  if (state !== 'play' && state !== 'encore') return;

  const pt = stageNormalizedCoords(e);
  const prev = fuseScreenPts[fuseScreenPts.length - 1];
  const step = Math.hypot(pt.x - prev.x, pt.y - prev.y);
  if (step < 5) return;

  dragDistance += step;
  const skyPos = harbor.screenToSkyPoint(pt.nx, pt.ny);
  harbor.aimMortarsAt(skyPos); // All 3 Brass Mortars live-track your dragging sparkler!
  fuseScreenPts.push(pt);
  fuseWorldPts.push(skyPos);

  if (dragDistance - lastSparkEmitDist >= 14) {
    lastSparkEmitDist = dragDistance;
    harbor.emitSparklerPoint(skyPos, selectedPalette);
    audio.playFuseSizzle();
  }

  if (state === 'play') {
    checkFuseLinksAt(pt);
  }
});

function finishPointerStroke() {
  if (!isDrawing) return;
  const pts = fuseScreenPts.slice();
  const worldPts = fuseWorldPts.slice();
  const linked = linkedTargets.slice();
  const dist = dragDistance;
  const startPt = pointerStartPt;
  resetDrawingState();

  if (state === 'encore') {
    if (dist >= 44 && worldPts.length >= 3) {
      launchChoreographedPathRunner(worldPts, selectedPalette);
      harbor.explodeDrawnPath(worldPts, selectedPalette, false);
      harbor.triggerBargeFountains(0.9);
      audio.playSkyArtBloom();
      const mid = worldPts[Math.floor(worldPts.length / 2)];
      harbor.launchRocketTo(mid, selectedPalette, null, null, SHELL_SPECS[selectedPalette].type, 1.3);
    } else if (startPt) {
      const skyPos = harbor.screenToSkyPoint(startPt.nx, startPt.ny);
      audio.playMortarLaunch(false);
      harbor.launchRocketTo(skyPos, selectedPalette, null, () => audio.playFireworkBurst(4, true), SHELL_SPECS[selectedPalette].type);
    }
    return;
  }

  if (state !== 'play') return;

  // 1. CRISP TAP
  if (dist <= 18 && startPt) {
    const tappedCloud = findClosestTargetInScreen(startPt, 54, (t) => t.kind === 'cloud');
    if (tappedCloud) { fireGuidedMortarAtTarget(tappedCloud); return; }
    const tappedOther = findClosestTargetInScreen(startPt, 52);
    if (tappedOther) { fireGuidedMortarAtTarget(tappedOther); return; }

    const skyPos = harbor.screenToSkyPoint(startPt.nx, startPt.ny);
    const spec = SHELL_SPECS[selectedPalette];
    targetReticles.push({ x: startPt.x, y: startPt.y, color: spec.color, life: 1.0 });
    audio.playMortarLaunch(false);
    harbor.launchRocketTo(
      skyPos, selectedPalette, null,
      (detPos) => {
        score += 90;
        audio.playFireworkBurst(1, false);
        for (let i = 0; i < harbor.targets.length; i++) {
          const tg = harbor.targets[i];
          if (tg.alive && Math.hypot(tg.x - detPos.x, tg.y - detPos.y) <= 2.45) {
            detonateTargetNow(tg, 1, 1);
            break;
          }
        }
        updateHUD();
      },
      spec.type, 1.25
    );
    return;
  }

  // 2. LASSO-PURIFY GRUMPY STORM CLOUDS!
  const lassoedClouds = findLassoedClouds(pts);
  if (lassoedClouds.length > 0) {
    tutorialDone = true;
    launchChoreographedPathRunner(worldPts, 0);
    harbor.explodeDrawnPath(worldPts, 0, false);
    lassoedClouds.forEach((c, idx) => {
      pendingDetonations.push({ delay: 0.02 + idx * 0.08, target: c, chainIdx: 1, totalLinked: 1, opts: { isLasso: true } });
    });
  }

  // 3. CONSTELLATION SYMPHONY (2+ Linked Stars / Comets / 2026 Locks!)
  if (linked.length >= 2) {
    tutorialDone = true;
    if (linked.length > bestLink) bestLink = linked.length;
    chainNumEl.textContent = String(linked.length);
    hudChainEl.classList.add('show', 'pop');
    chainBadgeTimer = 1.8;

    const digitCountInLink = linked.filter((t) => t.kind === 'digit2026').length;
    const oneSweepDigits = digitCountInLink >= 4;

    const starPts = linked.map((t) => new THREE.Vector3(t.x, t.y, t.z));
    launchChoreographedPathRunner(starPts, selectedPalette);
    harbor.explodeDrawnPath(starPts, selectedPalette, true);
    harbor.triggerBargeFountains(1.2);
    audio.playMortarLaunch(true);

    linked.forEach((tg, idx) => {
      pendingDetonations.push({
        delay: 0.05 + idx * 0.11,
        target: tg,
        chainIdx: idx + 1,
        totalLinked: linked.length,
        opts: { oneSweepDigits },
      });
    });
    return;
  }

  // 4. SINGLE LINKED STAR
  if (linked.length === 1) {
    fireGuidedMortarAtTarget(linked[0]);
    if (dist >= 90 && lassoedClouds.length === 0) {
      launchChoreographedPathRunner(worldPts, selectedPalette);
    }
    return;
  }

  // 5. FREEHAND SKY-ART FIREWORK!
  if (dist >= 84 && lassoedClouds.length === 0) {
    launchChoreographedPathRunner(worldPts, selectedPalette);
    harbor.explodeDrawnPath(worldPts, selectedPalette, false);
    audio.playSkyArtBloom();
    const mid = worldPts[Math.floor(worldPts.length / 2)];
    score += 360;
    crystalCharge = Math.min(100, crystalCharge + 10);
    shootBeamToCrystal(mid, SHELL_SPECS[selectedPalette].color);
    spawnMicroPop(mid, '+360', SHELL_SPECS[selectedPalette].glow, 1.05);
    updateHUD();
  }
}

webglCanvas.addEventListener('pointerup', finishPointerStroke);
webglCanvas.addEventListener('pointercancel', finishPointerStroke);
webglCanvas.addEventListener('pointerleave', finishPointerStroke);

btnStartEl.addEventListener('click', (e) => { e.stopPropagation(); startCountdown(); });
shellBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => { e.stopPropagation(); selectPalette(Number(btn.dataset.pal)); });
});
btnSurgeEl.addEventListener('click', (e) => { e.stopPropagation(); fireCrystalSurge(); });
btnReplayEl.addEventListener('click', (e) => { e.stopPropagation(); startCountdown(); });
btnEncoreEl.addEventListener('click', (e) => { e.stopPropagation(); setBodyState('encore'); });
btnEncoreCardEl.addEventListener('click', (e) => { e.stopPropagation(); setBodyState('reveal'); });
btnEncoreReplayEl.addEventListener('click', (e) => { e.stopPropagation(); startCountdown(); });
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
    if (crystalCharge >= 100) fireCrystalSurge();
  } else if (e.code === 'Digit1') selectPalette(0);
  else if (e.code === 'Digit2') selectPalette(1);
  else if (e.code === 'Digit3') selectPalette(2);
});

// =========================================================================
// PURE VISUAL 2D FX LAYER (ZERO TEXT CLUTTER — ANIMATED GESTURE COMET ONLY!)
// =========================================================================
function draw2DFX(dt, elapsedSec) {
  fxCtx.clearRect(0, 0, stageW, stageH);

  if (flashAlpha > 0.005) {
    fxCtx.fillStyle = `rgba(${flashRgb}, ${flashAlpha})`;
    fxCtx.fillRect(0, 0, stageW, stageH);
    flashAlpha = Math.max(0, flashAlpha - dt * 1.45);
  }

  // 0. ZERO-TEXT ANIMATED GESTURE GUIDE (Golden Comet Sweeping Across Starter 3 Stars!)
  if (state === 'play' && !tutorialDone && timeLeft > MATCH_DURATION - 6.0) {
    const wishes = harbor.targets.filter((t) => t.alive && t.kind === 'wish');
    if (wishes.length >= 2) {
      const sorted = wishes.slice(0, 3).sort((a, b) => a.x - b.x);
      const pts = sorted.map((t) => {
        const p = harbor.projectToScreen(t.group.position);
        return { x: p.nx * stageW, y: p.ny * stageH };
      });
      fxCtx.save();
      fxCtx.strokeStyle = 'rgba(255, 232, 130, 0.72)';
      fxCtx.lineWidth = 3.2;
      fxCtx.setLineDash([7, 7]);
      fxCtx.lineDashOffset = -elapsedSec * 60;
      fxCtx.beginPath();
      fxCtx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) fxCtx.lineTo(pts[i].x, pts[i].y);
      fxCtx.stroke();
      fxCtx.setLineDash([]);

      // Sweeping glowing comet hand-cursor + concentric ripple!
      const u = (elapsedSec * 0.72) % 1;
      const segF = u * (pts.length - 1);
      const si = Math.min(pts.length - 2, Math.floor(segF));
      const st = segF - si;
      const gx = THREE.MathUtils.lerp(pts[si].x, pts[si + 1].x, st);
      const gy = THREE.MathUtils.lerp(pts[si].y, pts[si + 1].y, st);

      fxCtx.strokeStyle = 'rgba(255, 244, 180, 0.75)';
      fxCtx.lineWidth = 2.2;
      fxCtx.beginPath();
      fxCtx.arc(gx, gy, 11 + Math.sin(elapsedSec * 14) * 3, 0, Math.PI * 2);
      fxCtx.stroke();

      fxCtx.fillStyle = '#fffef0';
      fxCtx.shadowColor = '#ffd452';
      fxCtx.shadowBlur = 14;
      fxCtx.beginPath();
      fxCtx.arc(gx, gy, 6.5, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.restore();
    }
  }

  // 1. LIVE GLOWING SPARKLER FUSE + CONSTELLATION BEAMS WHILE DRAGGING!
  if (isDrawing && fuseScreenPts.length >= 2) {
    const spec = SHELL_SPECS[selectedPalette];
    fxCtx.save();
    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';

    fxCtx.strokeStyle = spec.color;
    fxCtx.shadowColor = spec.color;
    fxCtx.shadowBlur = 16;
    fxCtx.lineWidth = 7.0;
    fxCtx.globalAlpha = 0.88;
    fxCtx.beginPath();
    fxCtx.moveTo(fuseScreenPts[0].x, fuseScreenPts[0].y);
    for (let i = 1; i < fuseScreenPts.length; i++) fxCtx.lineTo(fuseScreenPts[i].x, fuseScreenPts[i].y);
    fxCtx.stroke();

    fxCtx.shadowBlur = 0;
    fxCtx.strokeStyle = '#fffef2';
    fxCtx.lineWidth = 2.6;
    fxCtx.globalAlpha = 0.98;
    fxCtx.stroke();

    const tip = fuseScreenPts[fuseScreenPts.length - 1];
    fxCtx.fillStyle = '#ffffff';
    fxCtx.beginPath();
    fxCtx.arc(tip.x, tip.y, 6.0 + Math.sin(elapsedSec * 38) * 2.0, 0, Math.PI * 2);
    fxCtx.fill();

    if (linkedTargets.length >= 2) {
      fxCtx.strokeStyle = '#fff6b2';
      fxCtx.lineWidth = 3.4;
      fxCtx.globalAlpha = 0.96;
      fxCtx.beginPath();
      linkedTargets.forEach((tg, idx) => {
        const p = harbor.projectToScreen(tg.group.position);
        if (idx === 0) fxCtx.moveTo(p.nx * stageW, p.ny * stageH);
        else fxCtx.lineTo(p.nx * stageW, p.ny * stageH);
      });
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  // 2. PURE VISUAL OVERLAYS ON 3D TARGETS (2·0·2·6 Digits + Linked Pulse Rings + Cloud Lasso Hint Ring — ZERO WORDS!)
  if (state === 'play') {
    fxCtx.save();
    for (let i = 0; i < harbor.targets.length; i++) {
      const tg = harbor.targets[i];
      if (!tg.alive) continue;
      const p = harbor.projectToScreen(tg.group.position);
      const sx = p.nx * stageW;
      const sy = p.ny * stageH;
      if (sx < 18 || sx > stageW - 18 || sy < 48 || sy > stageH - 115) continue;

      if (tg.kind === 'digit2026') {
        const pulse = 1 + Math.sin(elapsedSec * 7 + tg.phase) * 0.08;
        fxCtx.save();
        fxCtx.translate(sx, sy);
        fxCtx.scale(pulse, pulse);
        fxCtx.font = '900 34px Georgia, serif';
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.strokeStyle = 'rgba(20, 12, 40, 0.94)';
        fxCtx.lineWidth = 5;
        fxCtx.strokeText(tg.digit, 0, 1);
        fxCtx.fillStyle = tg.linked ? '#ffffff' : '#fff5b8';
        fxCtx.fillText(tg.digit, 0, 1);
        fxCtx.restore();
      } else if (tg.kind === 'cloud' && cloudsCleared === 0) {
        // Subtle animated rotating dashed circle around first Storm Cloud (pure visual lasso cue!)
        fxCtx.save();
        fxCtx.translate(sx, sy);
        fxCtx.rotate(elapsedSec * 1.4);
        fxCtx.strokeStyle = 'rgba(255, 224, 128, 0.65)';
        fxCtx.lineWidth = 2.0;
        fxCtx.setLineDash([6, 7]);
        fxCtx.beginPath();
        fxCtx.arc(0, 0, 42, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
      } else if (tg.linked) {
        fxCtx.strokeStyle = '#fff9c4';
        fxCtx.lineWidth = 2.8;
        fxCtx.beginPath();
        fxCtx.arc(sx, sy, 25 + Math.sin(elapsedSec * 18) * 3.0, 0, Math.PI * 2);
        fxCtx.stroke();
      }
    }
    fxCtx.restore();
  }

  // 3. CONTRACTING GOLDEN TIMED-SNAP RING ON TARGETED CLOUDS (Pure Ring — Zero Text!)
  for (let i = activeSnaps.length - 1; i >= 0; i--) {
    const s = activeSnaps[i];
    if (!s.target.alive || s.rk.detonated) { activeSnaps.splice(i, 1); continue; }
    const p = harbor.projectToScreen(s.target.group.position);
    const inSweet = s.rk.t >= 0.34 && s.rk.t <= 0.95;
    const rad = THREE.MathUtils.lerp(56, 17, Math.min(1, s.rk.t));
    fxCtx.save();
    fxCtx.strokeStyle = inSweet ? '#fff69e' : 'rgba(255, 200, 96, 0.65)';
    fxCtx.lineWidth = inSweet ? 4.2 : 2.2;
    fxCtx.beginPath();
    fxCtx.arc(p.nx * stageW, p.ny * stageH, rad, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 4. RETICLE RIPPLES & 2D SPARK BURSTS
  for (let i = targetReticles.length - 1; i >= 0; i--) {
    const r = targetReticles[i];
    r.life -= dt * 2.8;
    if (r.life <= 0) { targetReticles.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.globalAlpha = r.life * 0.85;
    fxCtx.strokeStyle = r.color;
    fxCtx.lineWidth = 2.4;
    fxCtx.beginPath();
    fxCtx.arc(r.x, r.y, 10 + (1 - r.life) * 30, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  for (let i = sparkBursts2D.length - 1; i >= 0; i--) {
    const s = sparkBursts2D[i];
    s.life -= dt * 2.4;
    if (s.life <= 0) { sparkBursts2D.splice(i, 1); continue; }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 190 * dt;
    fxCtx.save();
    fxCtx.globalAlpha = s.life;
    fxCtx.fillStyle = s.color;
    fxCtx.beginPath();
    fxCtx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
    fxCtx.fill();
    fxCtx.restore();
  }

  // 5. GOLDEN ENERGY BEAMS CHARGING THE 3D CRYSTAL NYE BALL!
  for (let i = energyBeams.length - 1; i >= 0; i--) {
    const b = energyBeams[i];
    b.life -= dt * 2.3;
    if (b.life <= 0) { energyBeams.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.globalAlpha = b.life * 0.90;
    fxCtx.strokeStyle = b.color;
    fxCtx.lineWidth = 4.6 * b.life;
    fxCtx.lineCap = 'round';
    fxCtx.beginPath();
    fxCtx.moveTo(b.x0, b.y0);
    fxCtx.quadraticCurveTo((b.x0 + b.x1) * 0.5, Math.min(b.y0, b.y1) - 26, b.x1, b.y1);
    fxCtx.stroke();
    fxCtx.strokeStyle = '#ffffff';
    fxCtx.lineWidth = 1.8 * b.life;
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 6. TINY PUNCHY MICRO-NUMBER POPS (+1200, 3★, ×2)
  for (let i = floatingPops.length - 1; i >= 0; i--) {
    const f = floatingPops[i];
    f.age += dt;
    f.life -= dt * 1.35;
    if (f.life <= 0) { floatingPops.splice(i, 1); continue; }
    f.y -= dt * 42;
    const pop = f.age < 0.11 ? 0.55 + (f.age / 0.11) * 0.62 : Math.max(1.0, 1.17 - (f.age - 0.11) * 1.4);
    fxCtx.save();
    fxCtx.translate(f.x, f.y);
    fxCtx.scale(pop * f.scale, pop * f.scale);
    fxCtx.globalAlpha = Math.min(1, f.life * 1.6);
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.font = '900 17px "Segoe UI", system-ui, sans-serif';
    fxCtx.strokeStyle = 'rgba(10, 18, 42, 0.92)';
    fxCtx.lineWidth = 4.5;
    fxCtx.strokeText(f.text, 0, 0);
    fxCtx.fillStyle = f.color;
    fxCtx.fillText(f.text, 0, 0);
    fxCtx.restore();
  }

  // 7. GIANT TRANSPARENT COUNTDOWN WATERMARK DURING FINAL 5 SECONDS
  if (state === 'play' && timeLeft > 0 && timeLeft <= 5.05) {
    const sec = Math.ceil(timeLeft);
    const frac = timeLeft - Math.floor(timeLeft);
    const sc = 1.0 + frac * 0.28;
    fxCtx.save();
    fxCtx.translate(stageW * 0.5, stageH * 0.44);
    fxCtx.scale(sc, sc);
    fxCtx.globalAlpha = 0.26 + frac * 0.28;
    fxCtx.font = '900 98px Georgia, serif';
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillStyle = '#fff2a4';
    fxCtx.fillText(String(sec), 0, 0);
    fxCtx.restore();
  }
}

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
seedReadyPreview();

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

  // Smooth rolling score animation!
  if (displayScore < score) {
    displayScore = Math.min(score, displayScore + Math.max(120, (score - displayScore) * 10) * dt);
    hudScoreEl.textContent = Math.round(displayScore).toLocaleString();
  }

  if (chainBadgeTimer > 0) {
    chainBadgeTimer -= dt;
    if (chainBadgeTimer <= 0) hudChainEl.classList.remove('show', 'pop');
    else if (chainBadgeTimer < 1.55) hudChainEl.classList.remove('pop');
  }

  // Choreographed Sequential Zip-Along Sky-Art / Constellation Spark Runners!
  for (let i = pathRunners.length - 1; i >= 0; i--) {
    const pr = pathRunners[i];
    pr.timer -= dt;
    while (pr.timer <= 0 && pr.idx < pr.nodes.length) {
      harbor.emitPathNodeSpark(pr.nodes[pr.idx], pr.palIdx);
      pr.idx++;
      pr.timer += 0.022;
    }
    if (pr.idx >= pr.nodes.length) pathRunners.splice(i, 1);
  }

  let hype = 0;
  let ballDropProgress = 0;
  let stormDim = 0;

  if (state === 'ready') {
    ambientTimer -= dt;
    if (ambientTimer <= 0) {
      ambientTimer = 1.65 + Math.random() * 0.9;
      const ax = (Math.random() - 0.5) * 8.0;
      const ay = 8.4 + Math.random() * 3.6;
      const types = ['willow', 'heart', 'double', 'ring'];
      harbor.explodeShell(
        new THREE.Vector3(ax, ay, -9.5),
        Math.floor(Math.random() * 4),
        types[Math.floor(Math.random() * types.length)],
        0.95
      );
    }
  } else if (state === 'play') {
    timeLeft = Math.max(0, timeLeft - dt);
    const wholeSec = Math.ceil(timeLeft);

    const activeCloudCount = harbor.targets.filter((t) => t.alive && t.kind === 'cloud').length;
    stormDim = Math.min(1, activeCloudCount * 0.34);
    hype = THREE.MathUtils.clamp((crystalCharge / 100) * 0.65 + (timeLeft <= 10 ? 0.45 : 0) - stormDim * 0.25, 0, 1);
    ballDropProgress = timeLeft <= 10.0 ? THREE.MathUtils.clamp((10.0 - timeLeft) / 10.0, 0, 1) : 0;

    audio.updateMusic(dt, hype, timeLeft <= 10);

    if (wholeSec < lastWholeSec) {
      lastWholeSec = wholeSec;
      updateHUD();
      if (wholeSec === 22 && !comet1Spawned) { comet1Spawned = true; spawnGoldenComet(true); }
      else if (wholeSec === 14 && !comet2Spawned) { comet2Spawned = true; spawnGoldenComet(false); }
      if (wholeSec === 10) spawn2026Constellation();
      if (wholeSec <= 10 && wholeSec >= 1) {
        audio.playCountdownBell(wholeSec);
        harbor.updateMarquee(String(wholeSec), '★ 2027 ★', wholeSec <= 3);
        harbor.triggerBargeFountains(0.55); // Synchronized twin gold fountain pulse on every countdown beat!
      }
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = timeLeft <= 10 ? 3.8 : 2.15;
      if (timeLeft > 10.2) spawnWishCluster();
    }

    cloudTimer -= dt;
    if (cloudTimer <= 0) {
      cloudTimer = timeLeft <= 10 ? 6.0 : 3.9;
      if (timeLeft > 10.2) spawnStormCloud();
    }

    for (let i = pendingDetonations.length - 1; i >= 0; i--) {
      pendingDetonations[i].delay -= dt;
      if (pendingDetonations[i].delay <= 0) {
        const item = pendingDetonations.splice(i, 1)[0];
        detonateTargetNow(item.target, item.chainIdx, item.totalLinked, item.opts);
      }
    }

    if (timeLeft <= 0) {
      triggerMidnight2027();
    }
  } else if (state === 'reveal' || state === 'encore') {
    revealAge += dt;
    hype = 0.85;
    ballDropProgress = 1.0;

    // Fire staggered 5-wave Grand Finale choreography!
    for (let i = finaleWaves.length - 1; i >= 0; i--) {
      finaleWaves[i].delay -= dt;
      if (finaleWaves[i].delay <= 0) {
        const w = finaleWaves.splice(i, 1)[0];
        harbor.explodeShell(new THREE.Vector3(w.x, w.y, -9.5), w.pal, w.type, w.scale);
        audio.playFireworkBurst(5, true);
      }
    }

    if (state === 'reveal') {
      bannerRefreshTimer -= dt;
      if (bannerRefreshTimer <= 0) {
        bannerRefreshTimer = 5.0;
        harbor.explode2027SkyBanner();
        harbor.triggerBargeFountains(1.8);
      }
    }

    encoreTimer -= dt;
    if (encoreTimer <= 0) {
      encoreTimer = state === 'encore' ? 3.2 : (1.7 + Math.random() * 0.9);
      const types = ['willow', 'heart', 'double', 'ring'];
      harbor.explodeShell(
        new THREE.Vector3((Math.random() - 0.5) * 8.2, 7.6 + Math.random() * 2.6, -9.5),
        Math.floor(Math.random() * SHELL_PALETTES.length),
        types[Math.floor(Math.random() * types.length)],
        1.05
      );
      if (state === 'reveal') {
        harbor.spawnConfettiBurst(new THREE.Vector3((Math.random() - 0.5) * 5, 11.5, -7.5), 16, 4.5);
      }
    }
  }

  let visualDt = dt;
  if (hitstopTimer > 0) {
    hitstopTimer -= dt;
    visualDt = dt * 0.14;
  }

  harbor.update(visualDt, elapsedSec, {
    hype,
    isMidnight: state === 'reveal' || state === 'encore',
    surgeReady: state === 'play' && crystalCharge >= 100,
    crystalCharge: state === 'ready' ? 0.38 : (state === 'play' ? crystalCharge / 100 : 1.0),
    ballDropProgress,
    stormDim,
  });

  const fever = (state === 'reveal' || state === 'encore') ? 0.28 : THREE.MathUtils.clamp((crystalCharge - 50) / 50, 0, 1) * 0.52;
  postFX.render(harbor.scene, harbor.camera, fever, adaptiveReduced);
  draw2DFX(dt, elapsedSec);
}

requestAnimationFrame(tick);

window.__MIDNIGHT_SPARK__ = {
  getState: () => ({
    state,
    timeLeft: Number(timeLeft.toFixed(1)),
    score,
    bestLink,
    cloudsCleared,
    digitsBlasted,
    crystalCharge: Math.round(crystalCharge),
    activeTargets: harbor.targets.length,
    stageW,
    stageH,
  }),
};
