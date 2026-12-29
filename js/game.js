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
const hudCrystalPctEl = document.getElementById('hud-crystal-pct');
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

const shellBtns = Array.from(document.querySelectorAll('.shell-btn[data-pal]'));
const btnSurgeEl = document.getElementById('btn-salvo');
const surgeFillEl = document.getElementById('salvo-fill');
const surgeLabelEl = document.getElementById('salvo-label');

const revealRankEl = document.getElementById('reveal-rank');
const revealHeadingEl = document.getElementById('reveal-heading');
const revealBestBadgeEl = document.getElementById('reveal-best-badge');
const revealFortuneEl = document.getElementById('reveal-fortune');
const manifestWishesEl = document.getElementById('manifest-wishes');
const manifestByeEl = document.getElementById('manifest-bye');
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
// 2027 WISH CATALOG, CHEEKY 2026 BAD-VIBE CLOUDS & PERSONALIZED FORTUNES
// =========================================================================
const SHELL_SPECS = [
  { type: 'willow', color: '#ffd45c', glow: '#fff8d0' },
  { type: 'heart',  color: '#ff528e', glow: '#ffe2ee' },
  { type: 'ring',   color: '#46ccff', glow: '#e0faff' },
];

const WISHES_2027 = [
  { label: 'TRAVEL',  pal: 2, title: '2027 · BOUNDLESS HORIZONS', line: 'New cities, window seats, and unforgettable adventures await.' },
  { label: 'WEALTH',  pal: 0, title: '2027 · GOLDEN PROSPERITY',  line: 'Bold bets pay off and bright abundance lights your whole year.' },
  { label: 'LOVE',    pal: 1, title: '2027 · RADIANT HEART',      line: 'Warm connections, laughter, and magic nights surround you.' },
  { label: 'LUCK',    pal: 0, title: '2027 · LUCKY BREAKTHROUGHS', line: 'Green lights, perfect timing, and serendipity follow your spark.' },
  { label: 'PEACE',   pal: 2, title: '2027 · CLEAR CALM SKIES',   line: 'Deep calm, steady clarity, and effortless balance guide every step.' },
  { label: 'JOY',     pal: 1, title: '2027 · PURE CELEBRATION',   line: 'Big smiles, wild stories, and bright energy fill every month.' },
  { label: 'DREAMS',  pal: 0, title: '2027 · DREAM BUILDER',      line: 'Your wildest midnight plans turn into real milestones this year.' },
  { label: 'HEALTH',  pal: 2, title: '2027 · UNSTOPPABLE GLOW',   line: 'Fresh energy, strong mornings, and glowing vitality carry you forward.' },
];

const BAD_VIBES_2026 = [
  'MONDAYS', 'BILLS', 'BURNOUT', '404 SLEEP',
  'TRAFFIC', 'DEADLINES', 'BAD EX', 'OVERTHINKING',
];

const STORAGE_KEY = 'midnight_spark_27_best_v3';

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
      // ignore storage restrictions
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
// GAME STATE: SPARKLER FUSE CONSTELLATIONS, STORM LASSO & 3D CRYSTAL DROP
// =========================================================================
const MATCH_DURATION = 38.0;

let state = 'ready'; // 'ready' | 'play' | 'reveal' | 'encore'
let timeLeft = MATCH_DURATION;
let lastWholeSec = 38;
let score = 0;
let bestLink = 0;
let constellationsDrawn = 0;
let cloudsCleared = 0;
let lassoPurifies = 0;
let skyArtCount = 0;
let digitsBlasted = 0;
let digitsSpawned = false;
let sendoffBonusAwarded = false;
let comet1Spawned = false;
let comet2Spawned = false;
let firstCloudSpawned = false;
let tutorialDone = false;

let crystalCharge = 0; // 0..100 (charges 3D Crystal NYE Ball + unlocks Crystal Surge!)
let selectedPalette = 0;

// Player's Personal 2027 Manifest & 2026 Baggage Cleared!
const wishCounts = new Map();
const blastedCloudNames = [];

let spawnTimer = 2.0;
let cloudTimer = 3.2;
let ambientTimer = 1.4;
let encoreTimer = 0;
let bannerRefreshTimer = 0;
let revealAge = 0;
let toastTimer = 0;
let chainBadgeTimer = 0;
let hitstopTimer = 0;
let flashAlpha = 0;
let flashRgb = '255, 240, 180';

// LIVE SPARKLER FUSE DRAWING STATE
let isDrawing = false;
let pointerStartPt = null;
let dragDistance = 0;
let fuseScreenPts = [];
let fuseWorldPts = [];
let linkedTargets = []; // ordered list of Harbor targets snapped into current Sparkler Fuse!
let lastSparkEmitDist = 0;

// Active Guided Rockets (for Mid-Air "TIMED SNAP!" Sweet-Spot Bonus!)
const activeSnaps = []; // { rk, target, screenX, screenY }
const pendingDetonations = [];
const energyBeams = [];
const floatingPops = [];
const targetReticles = [];
const sparkBursts2D = [];

function setBodyState(next) {
  state = next;
  document.body.className = `state-${next}`;
}

function showToast(text, dur = 1.55) {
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

function recordWish(label) {
  if (!label) return;
  const clean = label.replace(/^★\s*/, '');
  wishCounts.set(clean, (wishCounts.get(clean) || 0) + 1);
  updateGoalPill();
}

function recordBlastedCloud(label) {
  if (!label) return;
  cloudsCleared++;
  if (!blastedCloudNames.includes(label)) {
    blastedCloudNames.push(label);
  }
}

function getTopWishes(limit = 3) {
  const arr = Array.from(wishCounts.entries()).sort((a, b) => b[1] - a[1]).map((e) => e[0]);
  return arr.slice(0, limit);
}

function updateGoalPill() {
  if (state !== 'play') return;
  if (timeLeft <= 10.2 && digitsBlasted < 4) {
    hudGoalPillEl.classList.add('urgent');
    goalTextEl.textContent = `SLICE 2·0·2·6! (${digitsBlasted}/4)`;
    return;
  }
  hudGoalPillEl.classList.remove('urgent');
  const top = getTopWishes(2);
  if (top.length > 0) {
    goalTextEl.textContent = `2027: ★ ${top.join(' · ')}`;
  } else {
    goalTextEl.textContent = 'DRAG ★ TO LINK · TAP CLOUDS!';
  }
}

function updateHUD() {
  hudScoreEl.textContent = score.toLocaleString();
  const pct = Math.min(100, Math.round(crystalCharge));
  hudCrystalPctEl.textContent = `${pct}%`;

  const secCeil = Math.max(0, Math.ceil(timeLeft));
  hudClockEl.textContent = `00:${String(secCeil).padStart(2, '0')}`;
  hudClockPillEl.classList.toggle('final-ten', state === 'play' && secCeil <= 10 && secCeil > 0);

  surgeFillEl.style.width = `${pct}%`;
  const ready = pct >= 100;
  btnSurgeEl.disabled = !ready;
  btnSurgeEl.classList.toggle('ready', ready);
  surgeLabelEl.textContent = ready ? '★ CRYSTAL SURGE!' : `SURGE ${pct}%`;
}

function emit2DSparks(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 45 + Math.random() * 125;
    sparkBursts2D.push({
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      color,
      life: 1.0,
      size: 1.8 + Math.random() * 2.2,
    });
  }
}

function shootBeamToCrystal(fromWorldPos, color = '#ffe884') {
  const p0 = harbor.projectToScreen(fromWorldPos);
  const p1 = harbor.projectToScreen(harbor.getCrystalBallWorldPos());
  energyBeams.push({
    x0: p0.nx * stageW, y0: p0.ny * stageH,
    x1: p1.nx * stageW, y1: p1.ny * stageH,
    color,
    life: 1.0,
  });
}

// =========================================================================
// SPAWNING INVITING CONSTELLATION CLUSTERS & CHEEKY 2026 STORM CLOUDS
// =========================================================================
function pickWishSpec() {
  return WISHES_2027[Math.floor(Math.random() * WISHES_2027.length)];
}

function seedReadyPreview() {
  harbor.clearAllTargets();
  harbor.spawnTarget('wish',  { x: -3.2, y: 9.2, vx: 0.10, vy: 0.03, paletteIdx: 0, label: 'WEALTH' });
  harbor.spawnTarget('wish',  { x: -1.9, y: 7.2, vx: 0.08, vy: 0.03, paletteIdx: 1, label: 'LOVE' });
  harbor.spawnTarget('wish',  { x:  2.9, y: 9.1, vx: -0.10, vy: 0.03, paletteIdx: 2, label: 'TRAVEL' });
  harbor.spawnTarget('cloud', { x:  2.7, y: 6.4, vx: -0.22, vy: 0, label: 'MONDAYS' });
}

function spawnStarterCluster() {
  // Inviting 3-star golden smile arc cleanly BELOW the 3D Crystal NYE Ball in prime thumb sweep zone!
  harbor.spawnTarget('wish', { x: -2.85, y: 7.4, vx: 0.10, vy: 0.03, paletteIdx: 2, label: 'TRAVEL' });
  harbor.spawnTarget('wish', { x:  0.00, y: 6.4, vx: -0.04, vy: 0.03, paletteIdx: 0, label: 'WEALTH' });
  harbor.spawnTarget('wish', { x:  2.85, y: 7.4, vx: -0.10, vy: 0.03, paletteIdx: 1, label: 'LOVE' });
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
    const spec = pickWishSpec();
    const ox = (i - (count - 1) * 0.5) * (2.15 + Math.random() * 0.45);
    const oy = (i === 1 ? 1.15 : -0.25) + (Math.random() - 0.5) * 0.65;
    harbor.spawnTarget('wish', {
      x: THREE.MathUtils.clamp(cx + ox, -4.5, 4.5),
      y: THREE.MathUtils.clamp(cy + oy, 5.2, 11.4),
      paletteIdx: spec.pal,
      label: spec.label,
    });
  }
}

function spawnStormCloud(forcedLabel = null) {
  const existingClouds = harbor.targets.filter((t) => t.alive && t.kind === 'cloud');
  if (existingClouds.length >= 3) return;
  const label = forcedLabel || BAD_VIBES_2026[Math.floor(Math.random() * BAD_VIBES_2026.length)];
  const fromLeft = Math.random() < 0.5;
  let cx = fromLeft ? -3.6 + Math.random() * 1.4 : 2.2 + Math.random() * 1.4;
  let cy = 6.2 + Math.random() * 3.8;
  // Keep storm clouds cleanly separated so their cheeky labels never collide!
  for (let tries = 0; tries < 6; tries++) {
    const tooClose = existingClouds.some((c) => Math.hypot(c.x - cx, c.y - cy) < 2.8);
    if (!tooClose) break;
    cx = (Math.random() - 0.5) * 7.6;
    cy = 6.0 + Math.random() * 4.2;
  }
  harbor.spawnTarget('cloud', {
    x: cx,
    y: cy,
    vx: (cx < 0 ? 1 : -1) * (0.46 + Math.random() * 0.22),
    vy: 0,
    label,
  });
}

function spawnGoldenComet(fromLeft = true) {
  const dir = fromLeft ? 1 : -1;
  harbor.spawnTarget('comet', {
    x: fromLeft ? -5.5 : 5.5,
    y: 10.0 + Math.random() * 1.2,
    vx: dir * 2.55,
    vy: -0.25,
    label: '⚡ COMET!',
  });
  audio.playCometShimmer();
  showToast('★ LINK OR TAP THE COMET! ★', 1.35);
}

function spawn2026Constellation() {
  if (digitsSpawned) return;
  digitsSpawned = true;
  const digits = ['2', '0', '2', '6'];
  const xs = [-3.35, -1.12, 1.12, 3.35];
  const ys = [9.2, 10.6, 10.6, 9.2];
  digits.forEach((d, idx) => {
    harbor.spawnTarget('digit2026', {
      x: xs[idx],
      y: ys[idx],
      digit: d,
      digitIdx: idx,
      label: d,
    });
  });
  updateGoalPill();
  showToast('FINAL 10s · DRAG ACROSS 2·0·2·6!', 1.8);
}

function startCountdown() {
  score = 0;
  bestLink = 0;
  constellationsDrawn = 0;
  cloudsCleared = 0;
  lassoPurifies = 0;
  skyArtCount = 0;
  digitsBlasted = 0;
  digitsSpawned = false;
  sendoffBonusAwarded = false;
  comet1Spawned = false;
  comet2Spawned = false;
  firstCloudSpawned = false;
  tutorialDone = false;

  crystalCharge = 22;
  timeLeft = MATCH_DURATION;
  lastWholeSec = Math.ceil(MATCH_DURATION);
  spawnTimer = 3.2;
  cloudTimer = 2.8;
  revealAge = 0;

  wishCounts.clear();
  blastedCloudNames.length = 0;
  pendingDetonations.length = 0;
  activeSnaps.length = 0;
  energyBeams.length = 0;
  floatingPops.length = 0;
  targetReticles.length = 0;
  resetDrawingState();

  hudChainEl.classList.remove('show', 'pop');
  harbor.updateMarquee('2026', 'COUNTDOWN TO 2027', false);
  harbor.clearAllTargets();
  spawnStarterCluster();

  audio.startShowMusic();
  setBodyState('play');
  updateGoalPill();
  updateHUD();
  showToast('DRAG ACROSS 3 STARS TO LINK!', 1.5);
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
// LASSO-PURIFY WINDING ANGLE MATH (Detects Circled 2026 Storm Clouds!)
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
    const cx = p.nx * stageW;
    const cy = p.ny * stageH;
    const winding = computeWindingAngle(pts, cx, cy);
    if (winding >= 4.35) { // ~250 degrees around cloud center = effortless lasso!
      res.push(tg);
    }
  }
  return res;
}

// =========================================================================
// DETONATING WISH CONSTELLATIONS, 2026 STORM CLOUDS & 2·0·2·6 LOCKS
// =========================================================================
function spawnPop(worldPos, title, sub, color, scale = 1.0) {
  const p = harbor.projectToScreen(worldPos);
  const px = THREE.MathUtils.clamp(p.nx * stageW, 74, stageW - 74);
  const py = THREE.MathUtils.clamp(p.ny * stageH, 118, stageH - 145);
  floatingPops.push({ x: px, y: py, title, sub, color, life: 1.0, age: 0, scale });
}

function check2026SendoffComplete(wasOneSweep = false) {
  if (digitsBlasted >= 4 && !sendoffBonusAwarded) {
    sendoffBonusAwarded = true;
    const bonus = wasOneSweep ? 3027 : 2027;
    score += bonus;
    crystalCharge = 100;
    goalTextEl.textContent = `2026 SENT OFF! +${bonus.toLocaleString()}!`;
    showToast(wasOneSweep ? '★ ONE-SWEEP 2026 SLICE! +3,027 ★' : '★ 2026 SENT OFF! +2,027 ★', 1.75);
    triggerFlash('255, 238, 156', 0.26);
    harbor.explodeShell(new THREE.Vector3(-3.8, 11.4, -9.5), 0, 'willow', 1.25);
    harbor.explodeShell(new THREE.Vector3(3.8, 11.4, -9.5), 1, 'heart', 1.22);
    updateHUD();
  }
}

function detonateTargetNow(tg, chainIdx = 1, totalLinked = 1, opts = {}) {
  if (!tg || !tg.alive) return;
  tg.alive = false;
  const pos = new THREE.Vector3(tg.x, tg.y, tg.z);
  const isCloud = tg.kind === 'cloud';
  const isDigit = tg.kind === 'digit2026';
  const isComet = tg.kind === 'comet';

  if (isCloud) {
    const isLasso = !!opts.isLasso;
    const isSnap = !!opts.isPerfectSnap;
    const palIdx = isLasso ? 0 : selectedPalette;
    harbor.explodeShell(pos, palIdx, isLasso ? 'willow' : 'double', isLasso ? 1.48 : (isSnap ? 1.38 : 1.15));
    audio.playCloudBlast(isSnap, isLasso);
    recordBlastedCloud(tg.label);
    if (isLasso) lassoPurifies++;

    const gained = isLasso ? 1800 : (isSnap ? 1300 : 650);
    score += gained;
    crystalCharge = Math.min(100, crystalCharge + (isLasso ? 36 : (isSnap ? 28 : 18)));
    shootBeamToCrystal(pos, isLasso ? '#fff08c' : '#a8e4ff');

    if (isLasso || isSnap) {
      hitstopTimer = Math.max(hitstopTimer, 0.045);
      triggerFlash('255, 240, 168', 0.22);
    }
    const headline = isLasso
      ? `★ PURIFIED ${tg.label}!`
      : (isSnap ? `★ PERFECT SNAP!` : `BYE ${tg.label}!`);
    spawnPop(pos, headline, `+${gained}`, isLasso ? '#fff288' : '#d8c2ff', isLasso ? 1.24 : 1.12);
    updateHUD();
    return;
  }

  // 2027 Wish Star, Golden Comet, or 2026 Digit Lock!
  const spec = SHELL_SPECS[selectedPalette];
  const scale = isComet ? 1.50 : (isDigit ? 1.40 : Math.min(1.45, 1.0 + totalLinked * 0.11));
  const shellType = isComet
    ? 'willow'
    : (isDigit ? 'willow' : (totalLinked >= 3 ? spec.type : (chainIdx % 2 === 0 ? 'double' : 'chrysanthemum')));

  harbor.explodeShell(pos, isDigit ? 0 : (tg.paletteIdx ?? selectedPalette), shellType, scale);
  if (isComet) {
    audio.playCometCatch();
  } else if (isDigit) {
    audio.play2026DigitBlast(tg.digitIdx);
  } else {
    audio.playFireworkBurst(chainIdx + (totalLinked >= 3 ? 2 : 0), totalLinked >= 3);
  }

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
    recordWish(tg.label);
    crystalCharge = Math.min(100, crystalCharge + (10 + totalLinked * 4));
  }

  shootBeamToCrystal(pos, SHELL_PALETTES[(tg.paletteIdx ?? 0) % SHELL_PALETTES.length].outer);

  if (totalLinked >= 2 || isDigit || isComet) {
    hitstopTimer = Math.max(hitstopTimer, (isDigit || isComet || totalLinked >= 3) ? 0.042 : 0.022);
    triggerFlash('255, 240, 178', (isDigit || totalLinked >= 4) ? 0.22 : 0.12);
  }

  const col = (isDigit || isComet) ? '#fff292' : SHELL_PALETTES[(tg.paletteIdx ?? 0) % 3].core;
  const title = isComet
    ? '⚡ COMET CATCH!'
    : (isDigit ? `BYE '${tg.digit}!` : (totalLinked >= 2 && chainIdx === totalLinked ? `${totalLinked}★ CONSTELLATION!` : `★ ${tg.label}`));
  spawnPop(pos, title, `+${gained}`, col, (isDigit || isComet || (totalLinked >= 3 && chainIdx === totalLinked)) ? 1.24 : 1.04);

  if (isDigit) {
    check2026SendoffComplete(!!opts.oneSweepDigits);
  }
  updateGoalPill();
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
    pos,
    pal,
    null,
    () => {
      if (tg.alive) {
        detonateTargetNow(tg, 1, 1);
      }
    },
    spec.type,
    tg.kind === 'cloud' ? 0.88 : 1.25
  );

  // Register Cloud or Comet for the "TIMED SNAP! ×2" skill window!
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
    // Generous sweet-spot timing window while rocket nears target!
    if (dist <= 78 && s.rk.t >= 0.36 && s.rk.t <= 0.96) {
      s.rk.detonated = true;
      activeSnaps.splice(i, 1);
      const center = new THREE.Vector3(s.target.x, s.target.y, s.target.z);
      detonateTargetNow(s.target, 1, 1, { isPerfectSnap: true });

      // Shockwave bonus: also blasts any neighboring Storm Cloud within 4.0 units!
      for (let j = 0; j < harbor.targets.length; j++) {
        const other = harbor.targets[j];
        if (other.alive && other.kind === 'cloud' && Math.hypot(other.x - center.x, other.y - center.y) <= 4.2) {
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
  showToast('★ CRYSTAL BALL SURGE! ★', 1.35);
  triggerFlash('255, 242, 168', 0.26);

  // 1. Instantly LASSO-PURIFY every 2026 Storm Cloud on screen!
  const clouds = harbor.targets.filter((t) => t.alive && t.kind === 'cloud');
  clouds.forEach((c, idx) => {
    pendingDetonations.push({ delay: 0.08 + idx * 0.09, target: c, chainIdx: 1, totalLinked: 1, opts: { isLasso: true } });
  });

  // 2. Simultaneously blast any active 2026 lock or launch 3 ceremonial celebratory shells!
  const lock = harbor.targets.find((t) => t.alive && t.kind === 'digit2026');
  if (lock) {
    pendingDetonations.push({ delay: 0.14, target: lock, chainIdx: 1, totalLinked: 2, opts: {} });
  }

  const salvoPts = [
    new THREE.Vector3(-3.5, 8.8, -9.5),
    new THREE.Vector3(0.0, 10.6, -9.5),
    new THREE.Vector3(3.5, 8.8, -9.5),
  ];
  salvoPts.forEach((pos, idx) => {
    harbor.launchRocketTo(
      pos,
      (selectedPalette + idx) % 3,
      idx,
      () => {
        score += 200;
        audio.playFireworkBurst(4 + idx, true);
        updateHUD();
      },
      idx === 1 ? 'willow' : (idx === 0 ? 'heart' : 'ring'),
      1.15
    );
  });
}

// =========================================================================
// MIDNIGHT 2027 BALL DROP TOUCHDOWN & PERSONALIZED POSTCARD REVEAL
// =========================================================================
function triggerMidnight2027() {
  audio.stopShowMusic();
  harbor.clearAllTargets();
  pendingDetonations.length = 0;
  activeSnaps.length = 0;
  resetDrawingState();
  toastTimer = 0;
  phaseToastEl.classList.remove('show');
  revealAge = 0;

  let rank = 'B';
  if (score >= 16500 || (digitsBlasted >= 4 && score >= 11500)) rank = 'S';
  else if (score >= 8500 || digitsBlasted >= 3) rank = 'A';

  // Build Personalized 2027 Postcard from ACTUAL linked wishes & cleared 2026 clouds!
  const topWishes = getTopWishes(3);
  const primaryWishName = topWishes[0] || 'TRAVEL';
  const wishSpec = WISHES_2027.find((w) => w.label === primaryWishName) || WISHES_2027[0];
  const displayWishes = topWishes.length > 0 ? topWishes : ['SPARK', 'JOY', 'LUCK'];
  const displayBye = blastedCloudNames.length > 0
    ? blastedCloudNames.slice(0, 4).join(' · ')
    : '2026 STATIC · OLD ROUTINES';

  const isNewBest = saveBest(score, rank);

  revealRankEl.textContent = rank;
  revealHeadingEl.textContent = wishSpec.title;
  revealFortuneEl.textContent = wishSpec.line;
  revealBestBadgeEl.classList.toggle('hidden', !isNewBest);

  manifestWishesEl.innerHTML = displayWishes
    .map((w) => `<span class="wish-chip">★ ${w}</span>`)
    .join('');
  manifestByeEl.textContent = displayBye;

  statScoreEl.textContent = score.toLocaleString();
  statChainEl.textContent = `${Math.max(1, bestLink)}★`;
  statSendoffEl.textContent = digitsBlasted >= 4 ? '4/4 ★' : `${digitsBlasted}/4`;

  // Grand Ball Drop Touchdown + 3-Cannon Salute + Giant 3D "2 0 2 7" Sky-Writing!
  harbor.mortars.forEach((m) => { m.recoil = 1.0; m.aimPitch = -0.58; });
  harbor.updateMarquee('2027', '★ HAPPY NEW YEAR ★', true);
  harbor.triggerCrystalPurifyWave();
  harbor.explode2027SkyBanner();
  audio.playMidnight2027Finale();
  triggerFlash('255, 246, 198', 0.34);

  encoreTimer = 3.0;
  bannerRefreshTimer = 4.6;
  setBodyState('reveal');
}

// =========================================================================
// INPUT HANDLERS: DRAG SPARKLER FUSE · LASSO CLOUDS · TAP BLAST · SKY ART!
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

function findClosestTargetInScreen(pt, maxPx = 44, filterFn = null) {
  let best = null;
  let bestD = maxPx;
  for (let i = 0; i < harbor.targets.length; i++) {
    const tg = harbor.targets[i];
    if (!tg.alive) continue;
    if (filterFn && !filterFn(tg)) continue;
    const p = harbor.projectToScreen(tg.group.position);
    const d = Math.hypot(p.nx * stageW - pt.x, p.ny * stageH - pt.y);
    if (d < bestD) {
      bestD = d;
      best = tg;
    }
  }
  return best;
}

function checkFuseLinksAt(pt) {
  // 1. Check Tactical Hazard: Touching a 2026 Storm Cloud CORE while dragging snips the fuse!
  if (dragDistance > 30) {
    const hitCloud = findClosestTargetInScreen(pt, 25, (t) => t.kind === 'cloud');
    if (hitCloud) {
      audio.playFuseZap();
      emit2DSparks(pt.x, pt.y, '#c486ff', 14);
      triggerFlash('164, 96, 255', 0.16);
      harbor.triggerShake(0.14, 0.18);
      spawnPop(new THREE.Vector3(hitCloud.x, hitCloud.y, hitCloud.z), '⚡ FUSE ZAPPED!', 'TAP OR CIRCLE CLOUD', '#e2c4ff', 1.06);
      resetDrawingState();
      return;
    }
  }

  // 2. Magnetically snap onto 2027 Wish Stars, Golden Comets & 2026 Locks!
  const linkable = findClosestTargetInScreen(
    pt,
    45,
    (t) => !t.linked && (t.kind === 'wish' || t.kind === 'comet' || t.kind === 'digit2026')
  );
  if (linkable) {
    harbor.setTargetLinked(linkable, true);
    linkedTargets.push(linkable);
    audio.playFuseSnap(linkedTargets.length);

    const p = harbor.projectToScreen(linkable.group.position);
    emit2DSparks(p.nx * stageW, p.ny * stageH, SHELL_SPECS[selectedPalette].color, 10);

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

  if (state === 'ready') {
    startCountdown();
    // Immediately begin drawing from this very touch (true open-and-play!)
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
    // Check if player hit a mid-air TIMED SNAP! bonus on an incoming cloud rocket first!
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
    // Quick celebratory burst if user taps sky behind postcard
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
  fuseScreenPts.push(pt);
  fuseWorldPts.push(skyPos);

  if (dragDistance - lastSparkEmitDist >= 16) {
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

  // ---- ENCORE FREEHAND 3D SKY-ART CANVAS MODE ----
  if (state === 'encore') {
    if (dist >= 48 && worldPts.length >= 3) {
      harbor.explodeDrawnPath(worldPts, selectedPalette, false);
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

  // ---- PLAY MODE: RESOLVE TAP vs. LASSO-PURIFY vs. CONSTELLATION vs. FREEHAND SKY-ART ----

  // 1. CRISP TAP (Short Press <= 18px movement)
  if (dist <= 18 && startPt) {
    const tappedCloud = findClosestTargetInScreen(startPt, 52, (t) => t.kind === 'cloud');
    if (tappedCloud) {
      fireGuidedMortarAtTarget(tappedCloud);
      return;
    }
    const tappedOther = findClosestTargetInScreen(startPt, 50);
    if (tappedOther) {
      fireGuidedMortarAtTarget(tappedOther);
      return;
    }
    // Open sky tap -> snappy brass mortar firework!
    const skyPos = harbor.screenToSkyPoint(startPt.nx, startPt.ny);
    const spec = SHELL_SPECS[selectedPalette];
    targetReticles.push({ x: startPt.x, y: startPt.y, color: spec.color, life: 1.0 });
    audio.playMortarLaunch(false);
    harbor.launchRocketTo(
      skyPos,
      selectedPalette,
      null,
      (detPos) => {
        score += 90;
        audio.playFireworkBurst(1, false);
        // Sympathetic splash on any nearby Wish Star or Cloud!
        for (let i = 0; i < harbor.targets.length; i++) {
          const tg = harbor.targets[i];
          if (tg.alive && Math.hypot(tg.x - detPos.x, tg.y - detPos.y) <= 2.35) {
            detonateTargetNow(tg, 1, 1);
            break;
          }
        }
        updateHUD();
      },
      spec.type,
      1.25
    );
    return;
  }

  // 2. CHECK LASSO-PURIFY (Player drew a glowing loop around a 2026 Storm Cloud!)
  const lassoedClouds = findLassoedClouds(pts);
  if (lassoedClouds.length > 0) {
    tutorialDone = true;
    harbor.explodeDrawnPath(worldPts, 0, false);
    lassoedClouds.forEach((c, idx) => {
      pendingDetonations.push({
        delay: 0.04 + idx * 0.10,
        target: c,
        chainIdx: 1,
        totalLinked: 1,
        opts: { isLasso: true },
      });
    });
  }

  // 3. CONSTELLATION SYMPHONY (Linked 2+ Wish Stars / Comets / 2026 Digits!)
  if (linked.length >= 2) {
    tutorialDone = true;
    constellationsDrawn++;
    if (linked.length > bestLink) bestLink = linked.length;

    chainNumEl.textContent = String(linked.length);
    hudChainEl.classList.add('show', 'pop');
    chainBadgeTimer = 1.85;

    // Count if player sliced ALL 4 "2·0·2·6" locks in ONE single continuous fuse!
    const digitCountInLink = linked.filter((t) => t.kind === 'digit2026').length;
    const oneSweepDigits = digitCountInLink >= 4;

    // Ignite the player's EXACT drawn constellation shape in 3D fire!
    const starPts = linked.map((t) => new THREE.Vector3(t.x, t.y, t.z));
    harbor.explodeDrawnPath(starPts, selectedPalette, true);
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

  // 4. SINGLE LINKED STAR SWIPE
  if (linked.length === 1) {
    fireGuidedMortarAtTarget(linked[0]);
    if (dist >= 95 && lassoedClouds.length === 0) {
      harbor.explodeDrawnPath(worldPts, selectedPalette, false);
    }
    return;
  }

  // 5. FREEHAND SKY-ART FIREWORK (Player drew a custom shape/heart/arc in open sky!)
  if (dist >= 88 && lassoedClouds.length === 0) {
    skyArtCount++;
    harbor.explodeDrawnPath(worldPts, selectedPalette, false);
    audio.playSkyArtBloom();
    const mid = worldPts[Math.floor(worldPts.length / 2)];
    score += 360;
    crystalCharge = Math.min(100, crystalCharge + 10);
    shootBeamToCrystal(mid, SHELL_SPECS[selectedPalette].color);
    spawnPop(mid, '✦ SKY ART!', '+360', SHELL_SPECS[selectedPalette].glow, 1.06);
    updateHUD();
  }
}

webglCanvas.addEventListener('pointerup', finishPointerStroke);
webglCanvas.addEventListener('pointercancel', finishPointerStroke);
webglCanvas.addEventListener('pointerleave', finishPointerStroke);

btnStartEl.addEventListener('click', (e) => {
  e.stopPropagation();
  startCountdown();
});

shellBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectPalette(Number(btn.dataset.pal));
  });
});

btnSurgeEl.addEventListener('click', (e) => {
  e.stopPropagation();
  fireCrystalSurge();
});

btnReplayEl.addEventListener('click', (e) => {
  e.stopPropagation();
  startCountdown();
});

btnEncoreEl.addEventListener('click', (e) => {
  e.stopPropagation();
  setBodyState('encore');
});

btnEncoreCardEl.addEventListener('click', (e) => {
  e.stopPropagation();
  setBodyState('reveal');
});

btnEncoreReplayEl.addEventListener('click', (e) => {
  e.stopPropagation();
  startCountdown();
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
    if (crystalCharge >= 100) fireCrystalSurge();
  } else if (e.code === 'Digit1') selectPalette(0);
  else if (e.code === 'Digit2') selectPalette(1);
  else if (e.code === 'Digit3') selectPalette(2);
});

// =========================================================================
// 2D RETINA OVERLAYS: LIVE SPARKLER FUSE, TUTORIAL ARC, SNAP RINGS & TAGS
// =========================================================================
function draw2DFX(dt, elapsedSec) {
  fxCtx.clearRect(0, 0, stageW, stageH);

  if (flashAlpha > 0.005) {
    fxCtx.fillStyle = `rgba(${flashRgb}, ${flashAlpha})`;
    fxCtx.fillRect(0, 0, stageW, stageH);
    flashAlpha = Math.max(0, flashAlpha - dt * 1.45);
  }

  // 0. INTEGRATED FIRST-TIME VISUAL GUIDE (Pulsing Golden Dotted Arc across Starter 3 Stars!)
  if (state === 'play' && !tutorialDone && timeLeft > MATCH_DURATION - 6.0) {
    const wishes = harbor.targets.filter((t) => t.alive && t.kind === 'wish');
    if (wishes.length >= 2) {
      const sorted = wishes.slice(0, 3).sort((a, b) => a.x - b.x);
      const pts = sorted.map((t) => {
        const p = harbor.projectToScreen(t.group.position);
        return { x: p.nx * stageW, y: p.ny * stageH };
      });
      fxCtx.save();
      fxCtx.strokeStyle = 'rgba(255, 232, 128, 0.78)';
      fxCtx.lineWidth = 3.0;
      fxCtx.setLineDash([7, 7]);
      fxCtx.lineDashOffset = -elapsedSec * 52;
      fxCtx.beginPath();
      fxCtx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) fxCtx.lineTo(pts[i].x, pts[i].y);
      fxCtx.stroke();
      fxCtx.setLineDash([]);

      // Moving golden guide spark sweeping along the starter arc!
      const u = (elapsedSec * 0.65) % 1;
      const segF = u * (pts.length - 1);
      const si = Math.min(pts.length - 2, Math.floor(segF));
      const st = segF - si;
      const gx = THREE.MathUtils.lerp(pts[si].x, pts[si + 1].x, st);
      const gy = THREE.MathUtils.lerp(pts[si].y, pts[si + 1].y, st);
      fxCtx.fillStyle = '#fffbe0';
      fxCtx.shadowColor = '#ffd452';
      fxCtx.shadowBlur = 12;
      fxCtx.beginPath();
      fxCtx.arc(gx, gy, 6.5, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.restore();
    }
  }

  // 1. LIVE GLOWING SPARKLER FUSE LINE + CONSTELLATION BEAMS WHILE DRAGGING!
  if (isDrawing && fuseScreenPts.length >= 2) {
    const spec = SHELL_SPECS[selectedPalette];
    fxCtx.save();
    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';

    // Outer radiant sparkler ribbon
    fxCtx.strokeStyle = spec.color;
    fxCtx.shadowColor = spec.color;
    fxCtx.shadowBlur = 14;
    fxCtx.lineWidth = 6.5;
    fxCtx.globalAlpha = 0.85;
    fxCtx.beginPath();
    fxCtx.moveTo(fuseScreenPts[0].x, fuseScreenPts[0].y);
    for (let i = 1; i < fuseScreenPts.length; i++) {
      fxCtx.lineTo(fuseScreenPts[i].x, fuseScreenPts[i].y);
    }
    fxCtx.stroke();

    // Hot white incandescent sparkler core
    fxCtx.shadowBlur = 0;
    fxCtx.strokeStyle = '#fffef2';
    fxCtx.lineWidth = 2.4;
    fxCtx.globalAlpha = 0.96;
    fxCtx.stroke();

    // Glowing tip spark star at fingertip
    const tip = fuseScreenPts[fuseScreenPts.length - 1];
    fxCtx.fillStyle = '#ffffff';
    fxCtx.beginPath();
    fxCtx.arc(tip.x, tip.y, 5.5 + Math.sin(elapsedSec * 36) * 1.8, 0, Math.PI * 2);
    fxCtx.fill();

    // Crisp straight Golden Constellation Lines locked between linked Wish Stars!
    if (linkedTargets.length >= 2) {
      fxCtx.strokeStyle = '#fff6b2';
      fxCtx.lineWidth = 3.2;
      fxCtx.globalAlpha = 0.95;
      fxCtx.beginPath();
      linkedTargets.forEach((tg, idx) => {
        const p = harbor.projectToScreen(tg.group.position);
        const lx = p.nx * stageW;
        const ly = p.ny * stageH;
        if (idx === 0) fxCtx.moveTo(lx, ly);
        else fxCtx.lineTo(lx, ly);
      });
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  // 2. CRISP RETINA LABELS ON 3D WISH STARS, 2026 STORM CLOUDS & 2·0·2·6 LOCKS
  if (state === 'play' || state === 'ready') {
    fxCtx.save();
    for (let i = 0; i < harbor.targets.length; i++) {
      const tg = harbor.targets[i];
      if (!tg.alive) continue;
      const p = harbor.projectToScreen(tg.group.position);
      const sx = p.nx * stageW;
      const sy = p.ny * stageH;
      if (sx < 18 || sx > stageW - 18 || sy < 52 || sy > stageH - 125) continue;

      if (tg.kind === 'digit2026') {
        const pulse = 1 + Math.sin(elapsedSec * 7 + tg.phase) * 0.08;
        fxCtx.save();
        fxCtx.translate(sx, sy);
        fxCtx.scale(pulse, pulse);
        fxCtx.font = '900 32px Georgia, serif';
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.strokeStyle = 'rgba(20, 12, 40, 0.94)';
        fxCtx.lineWidth = 5;
        fxCtx.strokeText(tg.digit, 0, 1);
        fxCtx.fillStyle = tg.linked ? '#ffffff' : '#fff5b8';
        fxCtx.fillText(tg.digit, 0, 1);

        fxCtx.font = '900 9px "Segoe UI", system-ui, sans-serif';
        fxCtx.fillStyle = tg.linked ? '#ffffff' : '#ffd874';
        fxCtx.fillText(tg.linked ? 'LINKED!' : 'SLICE!', 0, 29);
        fxCtx.restore();
      } else if (tg.kind === 'cloud') {
        // Distinct 2026 Storm Cloud Badge + Cheeky Label!
        fxCtx.font = '900 10px "Segoe UI", system-ui, sans-serif';
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.strokeStyle = 'rgba(18, 8, 36, 0.95)';
        fxCtx.lineWidth = 3.8;
        fxCtx.strokeText(`⚡ ${tg.label}`, sx, sy + 30);
        fxCtx.fillStyle = '#e5ccff';
        fxCtx.fillText(`⚡ ${tg.label}`, sx, sy + 30);

        if (state === 'play' && cloudsCleared === 0) {
          fxCtx.font = '800 8.5px "Segoe UI", system-ui, sans-serif';
          fxCtx.strokeText('TAP OR CIRCLE!', sx, sy - 28);
          fxCtx.fillStyle = '#ffe878';
          fxCtx.fillText('TAP OR CIRCLE!', sx, sy - 28);
        }
      } else if (tg.label) {
        // 2027 Wish Star or Golden Comet!
        if (tg.linked) {
          fxCtx.strokeStyle = '#fff9c4';
          fxCtx.lineWidth = 2.6;
          fxCtx.beginPath();
          fxCtx.arc(sx, sy, 23 + Math.sin(elapsedSec * 16) * 2.5, 0, Math.PI * 2);
          fxCtx.stroke();
        }
        fxCtx.font = tg.kind === 'comet' ? '900 11px "Segoe UI", system-ui, sans-serif' : '900 10px "Segoe UI", system-ui, sans-serif';
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.strokeStyle = 'rgba(8, 16, 38, 0.92)';
        fxCtx.lineWidth = 3.6;
        const txt = tg.kind === 'comet' ? tg.label : `★ ${tg.label}`;
        fxCtx.strokeText(txt, sx, sy + 27);
        fxCtx.fillStyle = tg.linked ? '#ffffff' : (tg.kind === 'comet' ? '#fff48a' : '#ffea98');
        fxCtx.fillText(txt, sx, sy + 27);
      }
    }
    fxCtx.restore();
  }

  // 3. CONTRACTING GOLDEN SWEET-SPOT RINGS FOR "TIMED SNAP! ×2" ON TARGETED STORM CLOUDS
  for (let i = activeSnaps.length - 1; i >= 0; i--) {
    const s = activeSnaps[i];
    if (!s.target.alive || s.rk.detonated) {
      activeSnaps.splice(i, 1);
      continue;
    }
    const p = harbor.projectToScreen(s.target.group.position);
    const cx = p.nx * stageW;
    const cy = p.ny * stageH;
    const inSweet = s.rk.t >= 0.36 && s.rk.t <= 0.94;
    const rad = THREE.MathUtils.lerp(56, 18, Math.min(1, s.rk.t));

    fxCtx.save();
    fxCtx.strokeStyle = inSweet ? '#fff496' : 'rgba(255, 200, 96, 0.65)';
    fxCtx.lineWidth = inSweet ? 3.5 : 2.0;
    fxCtx.beginPath();
    fxCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    fxCtx.stroke();

    if (inSweet) {
      fxCtx.font = '900 10px "Segoe UI", system-ui, sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.strokeStyle = 'rgba(12, 16, 40, 0.92)';
      fxCtx.lineWidth = 3.5;
      fxCtx.strokeText('SNAP!', cx, cy - 30);
      fxCtx.fillStyle = '#fff59c';
      fxCtx.fillText('SNAP!', cx, cy - 30);
    }
    fxCtx.restore();
  }

  // 4. TAP RETICLE RIPPLES & SPARK BURSTS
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

  for (let i = sparkBursts2D.length - 1; i >= 0; i--) {
    const s = sparkBursts2D[i];
    s.life -= dt * 2.4;
    if (s.life <= 0) { sparkBursts2D.splice(i, 1); continue; }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 180 * dt;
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
    b.life -= dt * 2.4;
    if (b.life <= 0) { energyBeams.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.globalAlpha = b.life * 0.88;
    fxCtx.strokeStyle = b.color;
    fxCtx.lineWidth = 4.2 * b.life;
    fxCtx.lineCap = 'round';
    fxCtx.beginPath();
    fxCtx.moveTo(b.x0, b.y0);
    fxCtx.quadraticCurveTo((b.x0 + b.x1) * 0.5, Math.min(b.y0, b.y1) - 24, b.x1, b.y1);
    fxCtx.stroke();
    fxCtx.strokeStyle = '#ffffff';
    fxCtx.lineWidth = 1.6 * b.life;
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 6. FLOATING SPRING-POP CALLOUTS
  for (let i = floatingPops.length - 1; i >= 0; i--) {
    const f = floatingPops[i];
    f.age += dt;
    f.life -= dt * 1.12;
    if (f.life <= 0) { floatingPops.splice(i, 1); continue; }
    f.y -= dt * 36;
    const pop = f.age < 0.12 ? 0.6 + (f.age / 0.12) * 0.55 : Math.max(1.0, 1.15 - (f.age - 0.12) * 1.2);
    fxCtx.save();
    fxCtx.translate(f.x, f.y);
    fxCtx.scale(pop * f.scale, pop * f.scale);
    fxCtx.globalAlpha = Math.min(1, f.life * 1.5);
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';

    fxCtx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    fxCtx.strokeStyle = 'rgba(10, 18, 42, 0.94)';
    fxCtx.lineWidth = 4.4;
    fxCtx.strokeText(f.title, 0, 0);
    fxCtx.fillStyle = f.color;
    fxCtx.fillText(f.title, 0, 0);

    if (f.sub) {
      fxCtx.font = '900 12px "Segoe UI", system-ui, sans-serif';
      fxCtx.lineWidth = 3.8;
      fxCtx.strokeText(f.sub, 0, 17);
      fxCtx.fillStyle = '#fffef4';
      fxCtx.fillText(f.sub, 0, 17);
    }
    fxCtx.restore();
  }

  // 7. GIANT SUBTLE COUNTDOWN WATERMARK DURING FINAL 5 SECONDS
  if (state === 'play' && timeLeft > 0 && timeLeft <= 5.05) {
    const sec = Math.ceil(timeLeft);
    const frac = timeLeft - Math.floor(timeLeft);
    const sc = 1.0 + frac * 0.25;
    fxCtx.save();
    fxCtx.translate(stageW * 0.5, stageH * 0.44);
    fxCtx.scale(sc, sc);
    fxCtx.globalAlpha = 0.26 + frac * 0.26;
    fxCtx.font = '900 94px Georgia, serif';
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillStyle = '#fff2a4';
    fxCtx.fillText(String(sec), 0, 0);
    fxCtx.restore();
  }

  // 8. RADIANT "★ HAPPY NEW YEAR ★" HEADER ABOVE THE GIANT 3D "2 0 2 7" SKY-WRITING!
  if (state === 'reveal') {
    const p27 = harbor.projectToScreen(new THREE.Vector3(0, 12.8, -9.5));
    const rx = p27.nx * stageW;
    const ry = THREE.MathUtils.clamp(p27.ny * stageH, 62, stageH * 0.18);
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

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) phaseToastEl.classList.remove('show');
  }
  if (chainBadgeTimer > 0) {
    chainBadgeTimer -= dt;
    if (chainBadgeTimer <= 0) hudChainEl.classList.remove('show', 'pop');
    else if (chainBadgeTimer < 1.55) hudChainEl.classList.remove('pop');
  }

  let hype = 0;
  let ballDropProgress = 0;
  let stormDim = 0;

  if (state === 'ready') {
    ambientTimer -= dt;
    if (ambientTimer <= 0) {
      ambientTimer = 2.6 + Math.random() * 1.2;
      const ax = (Math.random() - 0.5) * 7.6;
      const ay = 9.0 + Math.random() * 3.2;
      harbor.explodeShell(new THREE.Vector3(ax, ay, -9.5), Math.floor(Math.random() * 3), Math.random() < 0.5 ? 'willow' : 'heart', 0.82);
    }
  } else if (state === 'play') {
    timeLeft = Math.max(0, timeLeft - dt);
    const wholeSec = Math.ceil(timeLeft);

    const activeCloudCount = harbor.targets.filter((t) => t.alive && t.kind === 'cloud').length;
    stormDim = Math.min(1, activeCloudCount * 0.34);
    hype = THREE.MathUtils.clamp((crystalCharge / 100) * 0.65 + (timeLeft <= 10 ? 0.42 : 0) - stormDim * 0.25, 0, 1);

    // Physical 3D Crystal Ball Drop along the centerpiece spire during Final 10 Seconds!
    ballDropProgress = timeLeft <= 10.0 ? THREE.MathUtils.clamp((10.0 - timeLeft) / 10.0, 0, 1) : 0;

    audio.updateMusic(dt, hype, timeLeft <= 10);

    if (wholeSec < lastWholeSec) {
      lastWholeSec = wholeSec;
      updateHUD();

      if (wholeSec === 24 && !comet1Spawned) {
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
        harbor.updateMarquee(String(wholeSec), 'BALL DROP TO 2027!', wholeSec <= 3);
      }
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = timeLeft <= 10 ? 2.6 : 2.3;
      spawnWishCluster();
    }

    cloudTimer -= dt;
    if (cloudTimer <= 0) {
      cloudTimer = timeLeft <= 10 ? 4.8 : 4.2;
      if (!firstCloudSpawned) {
        firstCloudSpawned = true;
        spawnStormCloud('MONDAYS');
      } else {
        spawnStormCloud();
      }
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
    hype = 0.78;
    ballDropProgress = 1.0;
    if (state === 'reveal') {
      bannerRefreshTimer -= dt;
      if (bannerRefreshTimer <= 0) {
        bannerRefreshTimer = 5.2;
        harbor.explode2027SkyBanner();
      }
    }
    encoreTimer -= dt;
    if (encoreTimer <= 0) {
      encoreTimer = state === 'encore' ? 3.8 : (2.4 + Math.random() * 1.1);
      const types = ['willow', 'heart', 'double', 'ring'];
      harbor.explodeShell(
        new THREE.Vector3((Math.random() - 0.5) * 7.8, 7.6 + Math.random() * 2.2, -9.5),
        Math.floor(Math.random() * SHELL_PALETTES.length),
        types[Math.floor(Math.random() * types.length)],
        0.92
      );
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
    crystalCharge: state === 'ready' ? 0.35 : (state === 'play' ? crystalCharge / 100 : 1.0),
    ballDropProgress,
    stormDim,
  });

  const fever = (state === 'reveal' || state === 'encore') ? 0.25 : THREE.MathUtils.clamp((crystalCharge - 55) / 45, 0, 1) * 0.48;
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
    constellationsDrawn,
    cloudsCleared,
    lassoPurifies,
    skyArtCount,
    digitsBlasted,
    crystalCharge: Math.round(crystalCharge),
    wishes: Array.from(wishCounts.keys()),
    blastedClouds: blastedCloudNames.slice(),
    activeTargets: harbor.targets.length,
    stageW,
    stageH,
  }),
};
