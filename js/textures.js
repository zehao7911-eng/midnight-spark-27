import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createNoise(seed = 2027) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 1. Velvet Twilight-to-Midnight Harbor Sky Backdrop (1024x768 matching 76x56 aspect — crisp pinpoint stars!)
function createSkyBackdropTexture() {
  const w = 1024;
  const h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.00, '#070f28');
  g.addColorStop(0.30, '#0f1e46');
  g.addColorStop(0.58, '#1e2c5c');
  g.addColorStop(0.78, '#3f305a');
  g.addColorStop(0.91, '#7a4856');
  g.addColorStop(1.00, '#b56e52');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Soft warm ambient glow behind the central bay skyline
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.90, 20, w * 0.5, h * 0.90, w * 0.45);
  glow.addColorStop(0, 'rgba(255, 188, 114, 0.36)');
  glow.addColorStop(0.5, 'rgba(208, 114, 92, 0.14)');
  glow.addColorStop(1, 'rgba(18, 28, 66, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Soft moonlit evening cloud wisps
  const rng = createNoise(2027);
  for (let i = 0; i < 12; i++) {
    const cx = rng() * w;
    const cy = h * (0.28 + rng() * 0.44);
    const rx = 80 + rng() * 140;
    const ry = 10 + rng() * 18;
    const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cg.addColorStop(0, 'rgba(255, 224, 188, 0.065)');
    cg.addColorStop(1, 'rgba(255, 224, 188, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp round pinpoint starfield in upper twilight sky
  for (let i = 0; i < 190; i++) {
    const sx = rng() * w;
    const sy = rng() * h * 0.68;
    const r = 0.8 + rng() * 1.5;
    const a = 0.38 + rng() * 0.62;
    ctx.fillStyle = rng() > 0.3 ? `rgba(255, 249, 230, ${a})` : `rgba(188, 228, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 2. Warm Illuminated Harbor City Skyscraper Facade Texture!
function createBuildingWindowsTexture(seed = 101) {
  const w = 128;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = createNoise(seed);

  // Deep architectural slate-indigo building facade
  ctx.fillStyle = '#151e34';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical architectural mullions
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let x = 0; x < w; x += 16) {
    ctx.fillRect(x, 0, 2, h);
  }

  // Warm golden, champagne, honey & soft coral illuminated NYE apartment/office windows!
  const cols = 6;
  const rows = 14;
  const padX = 8;
  const padY = 10;
  const cw = (w - padX * 2) / cols;
  const rh = (h - padY * 2) / rows;
  const palette = ['#ffe494', '#ffd070', '#fff2c4', '#ffad72', '#a8d8ff'];

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      if (rng() < 0.56) {
        const px = padX + col * cw + 3;
        const py = padY + r * rh + 3;
        ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
        ctx.globalAlpha = 0.55 + rng() * 0.45;
        ctx.fillRect(px, py, cw - 6, rh - 6);
      }
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 3. Weathered Warm Cedar Waterfront Pier Planks
function createPierWoodTexture() {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = createNoise(8812);

  ctx.fillStyle = '#3a2418';
  ctx.fillRect(0, 0, w, h);

  const planks = 8;
  const ph = h / planks;
  for (let r = 0; r < planks; r++) {
    const shade = 0.84 + rng() * 0.28;
    ctx.fillStyle = `rgb(${Math.floor(112 * shade)}, ${Math.floor(72 * shade)}, ${Math.floor(46 * shade)})`;
    ctx.fillRect(0, r * ph + 2, w, ph - 4);
    for (let g = 0; g < 16; g++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 224, 180, 0.06)' : 'rgba(26, 12, 6, 0.14)';
      ctx.fillRect(0, r * ph + 3 + rng() * (ph - 6), w, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 4. Water Surface Ripple Bump Map (makes moonlight & firework reflections shimmer organically!)
function createWaterBumpTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = createNoise(9901);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 220; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rw = 16 + rng() * 44;
    const rh = 2.5 + rng() * 4.5;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  return tex;
}

// 5. Ribbed Glowing Paper Sky Lantern Texture
function createLanternTexture(topHex = '#ffe7a2', midHex = '#ff9d48', botHex = '#d43a3a') {
  const w = 128;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, botHex);
  g.addColorStop(0.55, midHex);
  g.addColorStop(1, topHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Delicate bamboo ribs
  ctx.strokeStyle = 'rgba(72, 24, 14, 0.28)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= w; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 24; y < h; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Gold decorative trim band
  ctx.fillStyle = 'rgba(255, 232, 148, 0.65)';
  ctx.fillRect(0, 12, w, 5);
  ctx.fillRect(0, h - 18, w, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6. Live Dynamic Art-Deco 3D Harbor Barge Marquee ("GOODBYE 2026" -> "10..9..8.." -> "★ HAPPY 2027 ★")!
export function createHarborMarqueeCanvas() {
  const w = 512;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const draw = (mainText = '2026', subText = 'TAP SKY TO LAUNCH', celebratory = false) => {
    // Rich dark midnight-velvet Art-Deco marquee backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (celebratory) {
      bg.addColorStop(0, '#3a1e0a');
      bg.addColorStop(1, '#1a1228');
    } else {
      bg.addColorStop(0, '#121d3a');
      bg.addColorStop(1, '#0b1226');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Art-Deco double brushed-gold border
    ctx.strokeStyle = celebratory ? '#fff08c' : '#f2c464';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = celebratory ? '#ffbe44' : 'rgba(242, 196, 100, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Warm marquee perimeter light bulbs!
    for (let x = 28; x <= w - 28; x += 28) {
      [14, h - 14].forEach((by) => {
        ctx.fillStyle = celebratory ? '#fff8b8' : '#ffe494';
        ctx.beginPath();
        ctx.arc(x, by, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Top subtitle kicker
    ctx.fillStyle = celebratory ? '#ffe98a' : '#b8d6ff';
    ctx.font = '800 20px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(subText, w * 0.5, 48);

    // Giant Illuminated Main Year / Countdown Typography
    ctx.save();
    ctx.shadowColor = celebratory ? '#ffbe38' : '#ff9848';
    ctx.shadowBlur = celebratory ? 24 : 14;
    ctx.fillStyle = celebratory ? '#fff9d6' : '#ffe89c';
    ctx.font = celebratory ? '900 92px Georgia, serif' : '900 88px Georgia, serif';
    ctx.fillText(mainText, w * 0.5, 118);
    ctx.restore();

    tex.needsUpdate = true;
  };

  draw('2026', 'COUNTDOWN TO 2027', false);
  return { tex, draw };
}

// 7. Crisp Starburst Firework Particle Texture (Radiant core + subtle 4-point diffraction star!)
function createFireworkSparkTexture() {
  const size = 64;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;

  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 30);
  g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.24, 'rgba(255,250,235,0.92)');
  g.addColorStop(0.55, 'rgba(255,230,190,0.28)');
  g.addColorStop(1.0, 'rgba(255,200,150,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Delicate 4-point star lens flare glint
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy);
  ctx.lineTo(cx + 22, cy);
  ctx.moveTo(cx, cy - 22);
  ctx.lineTo(cx, cy + 22);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 8. Soft Radial Halo Texture (for warm water firework reflections & mortar muzzle flash!)
function createSoftGlowTexture() {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.35, 'rgba(255,244,210,0.48)');
  g.addColorStop(0.75, 'rgba(255,210,140,0.12)');
  g.addColorStop(1.0, 'rgba(255,180,100,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 9. Warm New Year's Eve Harbor Gala PMREM Environment (Specular brass mortars & shimmering bay water!)
function createHarborEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.background = new THREE.Color('#131d3b');

  const warmHorizon = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb868').multiplyScalar(2.4), side: THREE.DoubleSide })
  );
  warmHorizon.position.set(0, 1.5, -8);
  warmHorizon.lookAt(0, 0, 0);
  s.add(warmHorizon);

  const overheadMoon = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#b8d6ff').multiplyScalar(1.9), side: THREE.DoubleSide })
  );
  overheadMoon.position.set(2, 9, 2);
  overheadMoon.lookAt(0, 0, 0);
  s.add(overheadMoon);

  const stringLights = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe08c').multiplyScalar(2.6), side: THREE.DoubleSide })
  );
  stringLights.position.set(0, 4, 7);
  stringLights.lookAt(0, 0, 0);
  s.add(stringLights);

  const rt = pmrem.fromScene(s, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function createHarborTextures(renderer) {
  return {
    skyBackdrop: createSkyBackdropTexture(),
    buildingA: createBuildingWindowsTexture(2026),
    buildingB: createBuildingWindowsTexture(2027),
    buildingC: createBuildingWindowsTexture(7712),
    pierWood: createPierWoodTexture(),
    waterBump: createWaterBumpTexture(),
    lanternGold: createLanternTexture('#fff5c0', '#ffae42', '#d84e26'),
    lanternRose: createLanternTexture('#ffe0ea', '#ff6492', '#b81e56'),
    lanternCyan: createLanternTexture('#dcffff', '#44d6ff', '#1668b8'),
    marquee: createHarborMarqueeCanvas(),
    spark: createFireworkSparkTexture(),
    glow: createSoftGlowTexture(),
    envMap: createHarborEnvMap(renderer),
  };
}
