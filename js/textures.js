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

// 1. Velvet Midnight-Indigo-to-Champagne-Horizon Harbor Sky (1024x768 exact aspect — crisp pinpoint stars!)
function createSkyBackdropTexture() {
  const w = 1024;
  const h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.00, '#050b1f');
  g.addColorStop(0.28, '#0c183c');
  g.addColorStop(0.56, '#1a2756');
  g.addColorStop(0.76, '#362954');
  g.addColorStop(0.90, '#6e3f52');
  g.addColorStop(1.00, '#a8644c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Warm glowing city haze rising gently behind the harbor skyline
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.90, 20, w * 0.5, h * 0.90, w * 0.46);
  glow.addColorStop(0, 'rgba(255, 190, 118, 0.42)');
  glow.addColorStop(0.5, 'rgba(202, 112, 92, 0.16)');
  glow.addColorStop(1, 'rgba(14, 24, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle silk twilight cloud bands
  const rng = createNoise(2027);
  for (let i = 0; i < 12; i++) {
    const cx = rng() * w;
    const cy = h * (0.28 + rng() * 0.44);
    const rx = 85 + rng() * 145;
    const ry = 9 + rng() * 16;
    const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cg.addColorStop(0, 'rgba(255, 224, 190, 0.06)');
    cg.addColorStop(1, 'rgba(255, 224, 190, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp round pinpoint starfield + delicate 4-point diamond glints on bright stars
  for (let i = 0; i < 210; i++) {
    const sx = rng() * w;
    const sy = rng() * h * 0.68;
    const r = 0.7 + rng() * 1.4;
    const a = 0.35 + rng() * 0.65;
    ctx.fillStyle = rng() > 0.28 ? `rgba(255, 249, 232, ${a})` : `rgba(182, 226, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
    if (i < 18) {
      ctx.strokeStyle = `rgba(255, 248, 224, ${a * 0.55})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 5, sy);
      ctx.lineTo(sx + 5, sy);
      ctx.moveTo(sx, sy - 5);
      ctx.lineTo(sx, sy + 5);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 2. Refined High-Resolution Art-Deco Skyscraper Curtain-Wall Facade (256x512 — slim luxury windows, zero blocky squares!)
function createBuildingWindowsTexture(seed = 101) {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = createNoise(seed);

  // Subtle architectural vertical façade gradient (rich midnight slate-indigo)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#182442');
  bg.addColorStop(0.55, '#101830');
  bg.addColorStop(1, '#080e1f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Vertical Art-Deco stone pilasters
  ctx.fillStyle = 'rgba(130, 160, 215, 0.08)';
  for (let x = 0; x < w; x += 32) {
    ctx.fillRect(x, 0, 4, h);
  }

  // Fine slim architectural office & penthouse windows (10 cols x 28 floors!)
  const cols = 10;
  const rows = 28;
  const padX = 14;
  const padY = 18;
  const cw = (w - padX * 2) / cols;
  const rh = (h - padY * 2) / rows;
  const palette = ['#ffea9e', '#ffd478', '#fff4cc', '#ffb678', '#b8e0ff'];

  for (let r = 0; r < rows; r++) {
    // Cozy warm terrace / mechanical floor divider every 9 floors
    if (r === 8 || r === 18) {
      ctx.fillStyle = 'rgba(255, 224, 154, 0.14)';
      ctx.fillRect(padX, padY + r * rh + 4, w - padX * 2, 4);
      continue;
    }
    const rowActivity = 0.25 + rng() * 0.55;
    for (let col = 0; col < cols; col++) {
      if (rng() < rowActivity) {
        const px = padX + col * cw + 3;
        const py = padY + r * rh + 3.5;
        ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
        ctx.globalAlpha = 0.45 + rng() * 0.55;
        ctx.fillRect(px, py, cw - 6, rh - 7.5);
      }
    }
  }
  ctx.globalAlpha = 1;

  // Warm illuminated Art-Deco penthouse crown trim band at top
  ctx.fillStyle = 'rgba(255, 226, 146, 0.42)';
  ctx.fillRect(8, 8, w - 16, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 3. Weathered Warm Cedar Waterfront Pier Planks
function createPierWoodTexture() {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = createNoise(8812);

  ctx.fillStyle = '#2c1a10';
  ctx.fillRect(0, 0, w, h);

  const planks = 8;
  const ph = h / planks;
  for (let r = 0; r < planks; r++) {
    const shade = 0.82 + rng() * 0.28;
    ctx.fillStyle = `rgb(${Math.floor(104 * shade)}, ${Math.floor(64 * shade)}, ${Math.floor(40 * shade)})`;
    ctx.fillRect(0, r * ph + 2, w, ph - 4);
    for (let g = 0; g < 18; g++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 224, 180, 0.06)' : 'rgba(20, 10, 5, 0.16)';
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

// 4. Ribbed Glowing Paper Sky Lantern Texture
function createLanternTexture(topHex = '#ffeaa8', midHex = '#ffa242', botHex = '#d83834') {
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

  ctx.strokeStyle = 'rgba(72, 22, 12, 0.26)';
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

  ctx.fillStyle = 'rgba(255, 236, 156, 0.72)';
  ctx.fillRect(0, 12, w, 5);
  ctx.fillRect(0, h - 18, w, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 5. Live Dynamic Art-Deco 3D Harbor Barge Marquee ("2026" -> "10..9..8.." -> "★ HAPPY 2027 ★")
export function createHarborMarqueeCanvas() {
  const w = 512;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const draw = (mainText = '2026', subText = 'COUNTDOWN TO 2027', celebratory = false) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (celebratory) {
      bg.addColorStop(0, '#3e1e08');
      bg.addColorStop(1, '#18102c');
    } else {
      bg.addColorStop(0, '#101a38');
      bg.addColorStop(1, '#081024');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Art-Deco sunburst rays softly behind the celebratory 2027!
    if (celebratory) {
      ctx.save();
      ctx.translate(w * 0.5, h * 0.56);
      ctx.fillStyle = 'rgba(255, 212, 92, 0.08)';
      for (let i = 0; i < 16; i++) {
        ctx.rotate((Math.PI * 2) / 16);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -260);
        ctx.lineTo(14, -260);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.strokeStyle = celebratory ? '#fff296' : '#f2c464';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = celebratory ? '#ffbe44' : 'rgba(242, 196, 100, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    for (let x = 28; x <= w - 28; x += 28) {
      [14, h - 14].forEach((by) => {
        ctx.fillStyle = celebratory ? '#fffac2' : '#ffe494';
        ctx.beginPath();
        ctx.arc(x, by, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.fillStyle = celebratory ? '#ffea8c' : '#b8d6ff';
    ctx.font = '800 20px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(subText, w * 0.5, 48);

    ctx.save();
    ctx.shadowColor = celebratory ? '#ffbe38' : '#ff9848';
    ctx.shadowBlur = celebratory ? 26 : 14;
    ctx.fillStyle = celebratory ? '#fffbe0' : '#ffea9e';
    ctx.font = '900 90px Georgia, serif';
    ctx.fillText(mainText, w * 0.5, 118);
    ctx.restore();

    tex.needsUpdate = true;
  };

  draw('2026', 'COUNTDOWN TO 2027', false);
  return { tex, draw };
}

// 6. Razor-Sharp Incandescent Firework Spark Core + Crisp 4-Point Diffraction Glint
function createFireworkSparkTexture() {
  const size = 64;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;

  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 28);
  g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.20, 'rgba(255,252,240,0.96)');
  g.addColorStop(0.46, 'rgba(255,234,194,0.34)');
  g.addColorStop(1.0, 'rgba(255,200,150,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255,255,255,0.82)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy);
  ctx.lineTo(cx + 24, cy);
  ctx.moveTo(cx, cy - 24);
  ctx.lineTo(cx, cy + 24);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 7. Soft Radial Halo Texture
function createSoftGlowTexture() {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.35, 'rgba(255,244,210,0.46)');
  g.addColorStop(0.75, 'rgba(255,210,140,0.12)');
  g.addColorStop(1.0, 'rgba(255,180,100,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 8. Warm New Year's Eve Harbor Gala PMREM Environment
function createHarborEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.background = new THREE.Color('#0f1834');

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
    lanternGold: createLanternTexture('#fff5c0', '#ffae42', '#d84e26'),
    lanternRose: createLanternTexture('#ffe0ea', '#ff6492', '#b81e56'),
    lanternCyan: createLanternTexture('#dcffff', '#44d6ff', '#1668b8'),
    marquee: createHarborMarqueeCanvas(),
    spark: createFireworkSparkTexture(),
    glow: createSoftGlowTexture(),
    envMap: createHarborEnvMap(renderer),
  };
}
