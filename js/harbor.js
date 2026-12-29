import * as THREE from '../vendor/three.module.min.js';

// Jewel-tone New Year's Eve Champagne Gala Firework Palettes
export const SHELL_PALETTES = [
  { name: 'gold',     core: '#fff9dc', outer: '#ffc23c', accent: '#ff7d38' },
  { name: 'rose',     core: '#ffe6f0', outer: '#ff4e88', accent: '#ffd672' },
  { name: 'sapphire', core: '#e2faff', outer: '#3ecaff', accent: '#a88cff' },
  { name: 'emerald',  core: '#e4fff0', outer: '#3ce2a2', accent: '#ffe67a' },
  { name: 'coral',    core: '#fff2de', outer: '#ff6e48', accent: '#ffea7a' },
];

// Crisp Pixel-Dot Matrix for Giant 3D "2 0 2 7" Midnight Sky Firework Finale!
const DIGIT_PATTERNS = {
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
};

function createMortarBarrelGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0.00),
    new THREE.Vector2(0.27, 0.00),
    new THREE.Vector2(0.29, 0.08),
    new THREE.Vector2(0.26, 0.16),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.255, 0.48),
    new THREE.Vector2(0.23, 0.54),
    new THREE.Vector2(0.205, 0.90),
    new THREE.Vector2(0.255, 1.00),
    new THREE.Vector2(0.26, 1.06),
    new THREE.Vector2(0.20, 1.07),
    new THREE.Vector2(0.16, 0.94),
    new THREE.Vector2(0.001, 0.88),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

function createStarGeometry(outerR = 0.50, innerR = 0.22) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.032,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.07);
  return geo;
}

function createLightningBoltGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.04, 0.34);
  s.lineTo(0.18, 0.34);
  s.lineTo(0.03, 0.05);
  s.lineTo(0.20, 0.05);
  s.lineTo(-0.12, -0.38);
  s.lineTo(-0.02, -0.04);
  s.lineTo(-0.18, -0.04);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
  geo.translate(0, 0, -0.04);
  return geo;
}

function createCrescentMoonGeometry(radius = 0.92) {
  const s = new THREE.Shape();
  const ox = radius * 0.44;
  const ir = radius * 0.92;
  const ix = (radius * radius - ir * ir + ox * ox) / (2 * ox);
  const iy = Math.sqrt(Math.max(0.01, radius * radius - ix * ix));
  const outerTop = Math.atan2(iy, ix);
  const outerBot = -outerTop;

  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const a = THREE.MathUtils.lerp(outerTop, Math.PI * 2 + outerBot, i / segs);
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  const innerBot = Math.atan2(-iy, ix - ox);
  const innerTop = Math.atan2(iy, ix - ox);
  const bStart = innerBot < 0 ? innerBot + Math.PI * 2 : innerBot;
  for (let i = 1; i < segs; i++) {
    const a = THREE.MathUtils.lerp(bStart, innerTop, i / segs);
    s.lineTo(ox + Math.cos(a) * ir, Math.sin(a) * ir);
  }
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

function createHarborWaterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFlash: { value: 0 },
      uFlashColor: { value: new THREE.Color('#ffd878') },
      uFlashX: { value: 0.5 },
      uHype: { value: 0 },
      uStormDim: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uFlash;
      uniform vec3 uFlashColor;
      uniform float uFlashX;
      uniform float uHype;
      uniform float uStormDim;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        float distNorm = clamp((vWorldPos.z + 24.0) / 30.0, 0.0, 1.0);
        vec3 deepNear = vec3(0.012, 0.032, 0.088);
        vec3 deepMid  = vec3(0.022, 0.056, 0.145);
        vec3 horizon  = vec3(0.068, 0.092, 0.210);
        vec3 col = mix(horizon, mix(deepMid, deepNear, distNorm), smoothstep(0.0, 0.85, distNorm));

        float wx = vWorldPos.x;
        float wz = vWorldPos.z;
        float wave1 = sin(wx * 2.2 + wz * 5.4 + uTime * 2.3) * 0.5 + 0.5;
        float wave2 = sin(wx * 5.2 - wz * 7.8 - uTime * 1.9) * 0.5 + 0.5;
        float wave3 = sin(wz * 13.5 + sin(wx * 2.0 + uTime) * 1.8 - uTime * 2.6) * 0.5 + 0.5;
        float ripple = wave1 * 0.45 + wave2 * 0.35 + wave3 * 0.20;
        float glint = smoothstep(0.56, 0.94, ripple);

        col += vec3(0.04, 0.09, 0.19) * glint * 0.85;

        float stormFade = 1.0 - clamp(uStormDim * 0.42, 0.0, 0.42);
        float cityBands = pow(sin(wx * 1.45 + sin(wz * 2.4 + uTime * 1.5) * 0.45) * 0.5 + 0.5, 5.0);
        float cityBands2 = pow(sin(wx * 2.85 - 0.9 + sin(wz * 3.1 - uTime * 1.8) * 0.42) * 0.5 + 0.5, 6.0);
        float horizonMask = smoothstep(0.72, 0.02, distNorm);
        col += vec3(1.0, 0.72, 0.32) * (cityBands * 0.50 + cityBands2 * 0.42) * horizonMask * (0.28 + glint * 1.35) * (0.85 + uHype * 0.45) * stormFade;

        float bargeDist = length(vec2(wx * 0.42, (wz + 3.6) * 0.50));
        float bargeRefl = exp(-bargeDist * bargeDist * 1.05) * (0.30 + glint * 0.95);
        col += vec3(1.0, 0.78, 0.36) * bargeRefl * 0.55;

        float fx = (uFlashX - 0.5) * 14.0;
        float fDist = length(vec2((wx - fx) * 0.25, (wz + 9.2) * 0.17));
        float fRefl = exp(-fDist * fDist * 0.95) * uFlash * (0.28 + glint * 1.25);
        col += uFlashColor * fRefl * 0.95;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export class HarborScene {
  constructor(renderer, textures) {
    this.renderer = renderer;
    this.textures = textures;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070f28');
    this.scene.fog = new THREE.FogExp2('#0e1838', 0.0102);
    this.scene.environment = textures.envMap;

    // 9:16 Portrait Waterfront Vista looking across the Bay up into the vast Midnight Sky!
    this.baseFov = 48;
    this.camera = new THREE.PerspectiveCamera(this.baseFov, 390 / 844, 0.1, 120);
    this.baseCamPos = new THREE.Vector3(0, 3.60, 12.1);
    this.baseLookAt = new THREE.Vector3(0, 4.45, -10.0);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    this.skyPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 9.5);
    this.raycaster = new THREE.Raycaster();

    // Dynamic World State
    this.hype = 0;
    this.crystalCharge = 0;
    this.ballDropProgress = 0;
    this.stormDim = 0;
    this.surgeReady = false;
    this.isMidnight = false;
    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.fovPunch = 0;
    this.fireworkFlash = 0;

    // Entities
    this.mortars = [];
    this.rockets = [];
    this.targets = [];
    this.ferries = [];
    this.skylineMats = [];
    this.bridgeBulbs = [];
    this.stringBulbs = [];
    this.ferrisLights = [];
    this.spireRings = [];
    this.waterReflections = [];
    this.shockRings = [];

    // Shared Target Geometries
    this.geoStar = createStarGeometry(0.56, 0.25);
    this.geoBolt = createLightningBoltGeometry();
    this.geoCloudPuff = new THREE.SphereGeometry(0.46, 12, 10);

    // High-Capacity Volumetric 3D Firework Sparks + 3D Velocity Motion-Streak Ribbons!
    this.maxSparks = 1200;
    this.sparks = [];
    this.sparkCursor = 0;

    this._initMaterials();
    this._initLighting();
    this._buildSkyBackdrop();
    this._buildHarborWater();
    this._buildSuspensionBridgeAndSkyline();
    this._buildCrystalBallDropTower();
    this._buildHarborFerrisWheel();
    this._buildSightseeingFerries();
    this._buildMarqueeBarge();
    this._buildWaterfrontPierAndMortars();
    this._buildParticleSystems();
  }

  _initMaterials() {
    const t = this.textures;
    this.mats = {
      sky: new THREE.MeshBasicMaterial({ map: t.skyBackdrop, depthWrite: false, fog: false }),
      water: createHarborWaterMaterial(),
      pierWood: new THREE.MeshStandardMaterial({ map: t.pierWood, roughness: 0.72, metalness: 0.04 }),
      walnut: new THREE.MeshStandardMaterial({ color: '#382014', roughness: 0.54, metalness: 0.08 }),
      brass: new THREE.MeshPhysicalMaterial({
        color: '#f5c962',
        roughness: 0.20,
        metalness: 0.95,
        clearcoat: 0.62,
      }),
      steelBridge: new THREE.MeshStandardMaterial({ color: '#223352', roughness: 0.42, metalness: 0.72 }),
      goldBulb: new THREE.MeshBasicMaterial({ color: '#ffec9c' }),
      rubyBeacon: new THREE.MeshBasicMaterial({ color: '#ff4852' }),
      bargeHull: new THREE.MeshStandardMaterial({ color: '#182840', roughness: 0.52, metalness: 0.30 }),
      marquee: new THREE.MeshStandardMaterial({
        map: t.marquee.tex,
        emissiveMap: t.marquee.tex,
        emissive: '#ffeed2',
        emissiveIntensity: 0.82,
        roughness: 0.30,
      }),
      // 2027 Wish Star Materials (Gold / Rose / Sapphire + Linked Incandescent Glow)
      wishGold: new THREE.MeshPhysicalMaterial({
        color: '#fff08e', emissive: '#ffba28', emissiveIntensity: 0.98, roughness: 0.14, metalness: 0.90, clearcoat: 0.9,
      }),
      wishRose: new THREE.MeshPhysicalMaterial({
        color: '#ffd4e6', emissive: '#ff4a86', emissiveIntensity: 0.98, roughness: 0.16, metalness: 0.82, clearcoat: 0.9,
      }),
      wishSky: new THREE.MeshPhysicalMaterial({
        color: '#d8faff', emissive: '#34c4ff', emissiveIntensity: 0.98, roughness: 0.16, metalness: 0.82, clearcoat: 0.9,
      }),
      wishLinked: new THREE.MeshBasicMaterial({ color: '#fffef0' }),

      // 2026 Bad-Vibe Storm Cloud Materials (Unmistakably Dark Stormy Indigo-Violet + Electric Yellow Bolt!)
      stormCloudBody: new THREE.MeshStandardMaterial({
        color: '#2d244e',
        emissive: '#4c2c84',
        emissiveIntensity: 0.65,
        roughness: 0.88,
        metalness: 0.06,
      }),
      stormCloudTrim: new THREE.MeshStandardMaterial({
        color: '#1b1433',
        emissive: '#2e1a58',
        emissiveIntensity: 0.55,
        roughness: 0.92,
      }),
      stormBolt: new THREE.MeshBasicMaterial({ color: '#ffe44c' }),
      stormRing: new THREE.MeshBasicMaterial({
        color: '#a864ff',
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),

      // 3D Faceted Crystal NYE Ball Material
      crystalCore: new THREE.MeshPhysicalMaterial({
        color: '#fff6d0',
        emissive: '#ffb838',
        emissiveIntensity: 0.72,
        roughness: 0.08,
        metalness: 0.25,
        clearcoat: 1.0,
        flatShading: true,
      }),
      crystalCage: new THREE.MeshBasicMaterial({
        color: '#ffe89c',
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      }),

      cometCore: new THREE.MeshBasicMaterial({ color: '#fffce2' }),
      digitOrb: new THREE.MeshPhysicalMaterial({
        color: '#ffe078',
        emissive: '#ff8a28',
        emissiveIntensity: 1.05,
        roughness: 0.16,
        metalness: 0.82,
        clearcoat: 1.0,
      }),
      rocketShell: new THREE.MeshBasicMaterial({ color: '#fff8d4' }),
      ferryHull: new THREE.MeshStandardMaterial({ color: '#f2eadc', roughness: 0.42 }),
      ferryStripe: new THREE.MeshStandardMaterial({ color: '#c82636', roughness: 0.48 }),
      ferryCabin: new THREE.MeshBasicMaterial({ color: '#ffdf88' }),
    };

    [t.buildingA, t.buildingB, t.buildingC].forEach((bTex) => {
      this.skylineMats.push(new THREE.MeshStandardMaterial({
        map: bTex,
        emissiveMap: bTex,
        emissive: '#ffdc9c',
        emissiveIntensity: 0.68,
        roughness: 0.72,
      }));
    });
  }

  _initLighting() {
    const hemi = new THREE.HemisphereLight('#8cb2f0', '#1a1628', 0.88);
    this.scene.add(hemi);

    const moon = new THREE.DirectionalLight('#b8d4ff', 1.15);
    moon.position.set(-8, 16, 10);
    this.scene.add(moon);

    const pierWarm = new THREE.PointLight('#ffbe66', 2.8, 16, 1.3);
    pierWarm.position.set(0, 4.2, 8.2);
    this.scene.add(pierWarm);

    this.fireworkLight = new THREE.PointLight('#ffdf88', 0, 48, 1.2);
    this.fireworkLight.position.set(0, 8, -9);
    this.scene.add(this.fireworkLight);
  }

  _buildSkyBackdrop() {
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(76, 56), this.mats.sky);
    sky.position.set(0, 14, -36);
    this.scene.add(sky);

    // Slender Sculpted Glowing Crescent Moon perched high upper-left (100% clear of 2027 sky-writing!)
    const moonGrp = new THREE.Group();
    moonGrp.position.set(-7.1, 20.2, -32);
    const moonMesh = new THREE.Mesh(
      createCrescentMoonGeometry(0.96),
      new THREE.MeshBasicMaterial({ color: '#fff7dc', fog: false })
    );
    moonMesh.rotation.z = -0.28;
    moonGrp.add(moonMesh);

    const moonHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.2),
      new THREE.MeshBasicMaterial({
        map: this.textures.glow,
        color: '#ffe4a8',
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    moonHalo.position.z = -0.2;
    moonGrp.add(moonHalo);
    this.scene.add(moonGrp);
  }

  _buildHarborWater() {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 44), this.mats.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0, -10);
    this.scene.add(water);

    for (let i = 0; i < 12; i++) {
      const rm = new THREE.MeshBasicMaterial({
        map: this.textures.glow,
        color: '#ffe488',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), rm);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.set(0, 0.05 + i * 0.002, -8.8);
      rMesh.visible = false;
      this.scene.add(rMesh);
      this.waterReflections.push({ mesh: rMesh, mat: rm, life: 0 });
    }
  }

  _buildSuspensionBridgeAndSkyline() {
    const bridgeZ = -18.5;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.28, 1.1), this.mats.steelBridge);
    deck.position.set(0, 2.05, bridgeZ);
    this.scene.add(deck);

    [-5.6, 5.6].forEach((tx) => {
      [-0.45, 0.45].forEach((oz) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.2, 0.36), this.mats.steelBridge);
        col.position.set(tx, 3.1, bridgeZ + oz);
        this.scene.add(col);
      });
      [3.6, 5.2, 6.0].forEach((cy) => {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 1.25), this.mats.brass);
        cross.position.set(tx, cy, bridgeZ);
        this.scene.add(cross);
      });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), this.mats.goldBulb);
      beacon.position.set(tx, 6.32, bridgeZ);
      this.scene.add(beacon);
      this.bridgeBulbs.push(beacon);
    });

    const cablePts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = THREE.MathUtils.lerp(-5.6, 5.6, u);
      const sag = Math.pow((u - 0.5) * 2, 2);
      const y = 2.45 + sag * 3.55;
      cablePts.push(new THREE.Vector3(x, y, bridgeZ));
    }
    const cableCurve = new THREE.CatmullRomCurve3(cablePts);
    this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 32, 0.06, 6, false), this.mats.steelBridge));

    [-1, 1].forEach((s) => {
      const wing = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 5.6, 6.0, bridgeZ),
        new THREE.Vector3(s * 10.5, 3.4, bridgeZ),
        new THREE.Vector3(s * 16.5, 2.1, bridgeZ),
      ]);
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(wing, 16, 0.055, 6, false), this.mats.steelBridge));
    });

    const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
    for (let i = 1; i < 16; i++) {
      const pt = cableCurve.getPoint(i / 16);
      const b = new THREE.Mesh(bulbGeo, this.mats.goldBulb);
      b.position.copy(pt);
      b.position.z += 0.14;
      this.scene.add(b);
      this.bridgeBulbs.push(b);
    }

    // Multi-Tiered Art-Deco Harbor City Skyline
    const towers = [
      { x: -13.0, w: 2.6, h: 6.2, d: 2.2, z: -25.5, tier: false, spire: false },
      { x: -10.2, w: 2.2, h: 8.6, d: 2.0, z: -26.0, tier: true,  spire: true },
      { x: -7.8,  w: 2.4, h: 5.8, d: 2.2, z: -24.8, tier: false, spire: false },
      { x: -4.8,  w: 2.1, h: 7.4, d: 2.1, z: -26.4, tier: true,  spire: false },
      { x: -2.6,  w: 2.3, h: 9.2, d: 2.2, z: -26.8, tier: true,  spire: true },
      { x:  0.0,  w: 2.9, h: 7.8, d: 2.5, z: -25.2, tier: true,  spire: false }, // Grand Pedestal Tower for NYE Crystal Ball!
      { x:  2.9,  w: 2.2, h: 8.6, d: 2.1, z: -26.4, tier: true,  spire: true },
      { x:  5.6,  w: 2.4, h: 6.8, d: 2.2, z: -25.6, tier: false, spire: false },
      { x:  8.2,  w: 2.3, h: 9.1, d: 2.1, z: -26.4, tier: true,  spire: true },
      { x: 11.0,  w: 2.5, h: 6.4, d: 2.2, z: -25.2, tier: false, spire: false },
      { x: 13.6,  w: 2.4, h: 7.2, d: 2.0, z: -26.0, tier: false, spire: false },
    ];
    towers.forEach((tw, idx) => {
      const m = this.skylineMats[idx % this.skylineMats.length];
      const baseH = tw.tier ? tw.h * 0.78 : tw.h;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(tw.w, baseH, tw.d), m);
      mesh.position.set(tw.x, baseH * 0.5 - 0.1, tw.z);
      this.scene.add(mesh);

      let topY = baseH;
      if (tw.tier) {
        const upperH = tw.h - baseH;
        const upper = new THREE.Mesh(new THREE.BoxGeometry(tw.w * 0.74, upperH, tw.d * 0.74), m);
        upper.position.set(tw.x, baseH + upperH * 0.5 - 0.1, tw.z);
        this.scene.add(upper);
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(tw.w * 0.78, 0.12, tw.d * 0.78), this.mats.brass);
        cornice.position.set(tw.x, baseH - 0.05, tw.z);
        this.scene.add(cornice);
        topY = tw.h;
      }

      if (tw.spire) {
        const crown = new THREE.Mesh(new THREE.BoxGeometry(tw.w * 0.46, 0.65, tw.d * 0.46), this.mats.steelBridge);
        crown.position.set(tw.x, topY + 0.22, tw.z);
        this.scene.add(crown);
        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.095, 1.85, 8), this.mats.brass);
        needle.position.set(tw.x, topY + 1.42, tw.z);
        this.scene.add(needle);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), this.mats.goldBulb);
        tip.position.set(tw.x, topY + 2.38, tw.z);
        this.scene.add(tip);
      }
    });
  }

  _buildCrystalBallDropTower() {
    // ICONIC 3D TIMES-SQUARE-STYLE NEW YEAR'S EVE CRYSTAL BALL DROP SPIRE!
    this.ballTowerZ = -24.0;
    this.ballTopY = 13.8;
    this.ballBotY = 8.4;

    const tower = new THREE.Group();
    tower.position.set(0, 0, this.ballTowerZ);
    this.scene.add(tower);

    // Ornate Art-Deco Rooftop Pedestal Crown at y = 7.75
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.05, 0.55, 12), this.mats.brass);
    pedestal.position.y = 7.85;
    tower.add(pedestal);

    // Tall Brass Drop Mast (y = 8.0 to 14.6)
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 6.8, 10), this.mats.brass);
    mast.position.y = 11.4;
    tower.add(mast);

    // Top Spire Finial Beacon
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), this.mats.goldBulb);
    finial.position.y = 14.95;
    tower.add(finial);

    // 10 Illuminated Countdown Milestone Rings along the Drop Pole!
    for (let i = 0; i < 10; i++) {
      const ry = THREE.MathUtils.lerp(this.ballBotY, this.ballTopY, i / 9);
      const rm = new THREE.MeshBasicMaterial({ color: '#3b4e7c' });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 6, 18), rm);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      tower.add(ring);
      this.spireRings.push({ mesh: ring, mat: rm, y: ry });
    }

    // THE 3D FACETED CRYSTAL NYE DROP BALL!
    this.crystalBallGroup = new THREE.Group();
    this.crystalBallGroup.position.set(0, this.ballTopY, 0);
    tower.add(this.crystalBallGroup);

    this.crystalCoreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 1), this.mats.crystalCore);
    this.crystalBallGroup.add(this.crystalCoreMesh);

    this.crystalCageMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 1), this.mats.crystalCage);
    this.crystalBallGroup.add(this.crystalCageMesh);

    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.045, 8, 28), this.mats.brass);
    eqRing.rotation.x = Math.PI / 2;
    this.crystalBallGroup.add(eqRing);

    this.crystalHaloMat = new THREE.MeshBasicMaterial({
      map: this.textures.glow,
      color: '#ffd86b',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.crystalHalo = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), this.crystalHaloMat);
    this.crystalHalo.position.z = -0.3;
    this.crystalBallGroup.add(this.crystalHalo);
  }

  getCrystalBallWorldPos() {
    return new THREE.Vector3(0, this.crystalBallGroup.position.y, this.ballTowerZ);
  }

  _buildHarborFerrisWheel() {
    const fwBase = new THREE.Group();
    fwBase.position.set(4.55, 0.0, -21.2);
    this.scene.add(fwBase);

    [-0.9, 0.9].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.6, 8), this.mats.steelBridge);
      leg.position.set(lx * 0.55, 2.2, 0);
      leg.rotation.z = lx < 0 ? -0.22 : 0.22;
      fwBase.add(leg);
    });

    this.ferrisWheel = new THREE.Group();
    this.ferrisWheel.position.set(0, 4.45, 0.18);
    fwBase.add(this.ferrisWheel);

    this.ferrisWheel.add(new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.055, 8, 36), this.mats.brass));
    this.ferrisWheel.add(new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.032, 6, 28), this.mats.steelBridge));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 14), this.mats.brass);
    hub.rotation.x = Math.PI / 2;
    this.ferrisWheel.add(hub);

    const spokeGeo = new THREE.CylinderGeometry(0.022, 0.022, 4.9, 6);
    const podGeo = new THREE.SphereGeometry(0.14, 10, 8);
    const podColors = ['#ffea94', '#ff78a8', '#6ee0ff'];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(spokeGeo, this.mats.steelBridge);
      sp.rotation.z = (i / 6) * Math.PI;
      this.ferrisWheel.add(sp);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pm = new THREE.MeshBasicMaterial({ color: podColors[i % 3] });
      const pod = new THREE.Mesh(podGeo, pm);
      pod.position.set(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0.05);
      this.ferrisWheel.add(pod);
      this.ferrisLights.push(pm);
    }
  }

  _buildSightseeingFerries() {
    [
      { x: -6.2, z: -11.8, dir: 1, spd: 0.42 },
      { x: 6.6,  z: -14.2, dir: -1, spd: 0.34 },
    ].forEach((cfg) => {
      const f = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 0.68), this.mats.ferryHull);
      hull.position.y = 0.14;
      f.add(hull);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 0.70), this.mats.ferryStripe);
      stripe.position.y = 0.26;
      f.add(stripe);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 0.54), this.mats.ferryCabin);
      cabin.position.y = 0.48;
      f.add(cabin);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.60), this.mats.steelBridge);
      roof.position.y = 0.68;
      f.add(roof);

      f.position.set(cfg.x, 0.02, cfg.z);
      this.scene.add(f);
      this.ferries.push({ group: f, dir: cfg.dir, spd: cfg.spd, phase: Math.random() * 6.28 });
    });
  }

  _buildMarqueeBarge() {
    this.bargeGroup = new THREE.Group();
    this.bargeGroup.position.set(0, 0.04, -5.8);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.48, 1.85), this.mats.bargeHull);
    hull.position.y = 0.22;
    this.bargeGroup.add(hull);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(5.76, 0.08, 1.96), this.mats.brass);
    rim.position.y = 0.44;
    this.bargeGroup.add(rim);

    [-2.0, 2.0].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.35, 10), this.mats.brass);
      post.position.set(px, 0.92, 0);
      this.bargeGroup.add(post);
    });

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(4.95, 1.92, 0.26), this.mats.walnut);
    boardFrame.position.set(0, 1.72, -0.05);
    this.bargeGroup.add(boardFrame);

    const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(4.78, 1.78), this.mats.marquee);
    boardFace.position.set(0, 1.72, 0.09);
    this.bargeGroup.add(boardFace);

    this.scene.add(this.bargeGroup);
  }

  _buildWaterfrontPierAndMortars() {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.36, 6.2), this.mats.pierWood);
    pier.position.set(0, 1.02, 8.2);
    this.scene.add(pier);

    const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 10.6, 10), this.mats.brass);
    railBar.rotation.z = Math.PI / 2;
    railBar.position.set(0, 1.44, 5.10);
    this.scene.add(railBar);

    [-2.45, 2.45].forEach((bx) => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.68, 12), this.mats.walnut);
      bollard.position.set(bx, 1.50, 5.12);
      this.scene.add(bollard);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), this.mats.brass);
      cap.position.set(bx, 1.84, 5.12);
      this.scene.add(cap);
    });

    const railGarland = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.45, 1.78, 5.12),
      new THREE.Vector3(-1.22, 1.56, 5.15),
      new THREE.Vector3(0.0,   1.64, 5.14),
      new THREE.Vector3(1.22,  1.56, 5.15),
      new THREE.Vector3(2.45,  1.78, 5.12),
    ]);
    for (let i = 1; i < 12; i++) {
      const pt = railGarland.getPoint(i / 12);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), this.mats.goldBulb);
      bulb.position.copy(pt);
      this.scene.add(bulb);
      this.stringBulbs.push(bulb);
    }

    const barrelGeo = createMortarBarrelGeometry();
    [-1.16, 0, 1.16].forEach((mx) => {
      const base = new THREE.Group();
      base.position.set(mx, 1.24, 5.58);
      base.scale.setScalar(0.76);

      const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.24, 0.88), this.mats.walnut);
      carriage.position.y = 0.14;
      base.add(carriage);
      [-0.42, 0.42].forEach((wx) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 14), this.mats.brass);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.12, 0.12);
        base.add(wheel);
      });

      const pivot = new THREE.Group();
      pivot.position.set(0, 0.34, 0);

      const barrel = new THREE.Mesh(barrelGeo, this.mats.brass);
      pivot.add(barrel);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.255, 0.14, 20), this.mats.bargeHull);
      band.position.y = 0.38;
      pivot.add(band);

      const gaugeMat = new THREE.MeshBasicMaterial({ color: '#4c76b8' });
      const gauge = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.024, 8, 22), gaugeMat);
      gauge.rotation.x = Math.PI / 2;
      gauge.position.y = 0.78;
      pivot.add(gauge);

      const flashMat = new THREE.MeshBasicMaterial({
        map: this.textures.glow,
        color: '#ffe888',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const flash = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), flashMat);
      flash.position.set(0, 1.12, 0);
      pivot.add(flash);

      pivot.rotation.x = -0.42;
      base.add(pivot);
      this.scene.add(base);

      this.mortars.push({
        base, pivot, barrel, gaugeMat, flash, flashMat,
        x: mx, recoil: 0, aimYaw: 0, aimPitch: -0.42,
      });
    });
  }

  _buildParticleSystems() {
    this.spPos = new Float32Array(this.maxSparks * 3);
    this.spCol = new Float32Array(this.maxSparks * 3);
    this.lnPos = new Float32Array(this.maxSparks * 6);
    this.lnCol = new Float32Array(this.maxSparks * 6);

    for (let i = 0; i < this.maxSparks; i++) {
      this.spPos[i * 3 + 1] = -999;
      this.lnPos[i * 6 + 1] = -999;
      this.lnPos[i * 6 + 4] = -999;
      this.sparks.push({
        active: false,
        x: 0, y: -999, z: 0,
        vx: 0, vy: 0, vz: 0,
        drag: 0.95, grav: 2.2, streak: 0.14,
        life: 0, maxLife: 1,
        r: 1, g: 0.9, b: 0.5,
        twinkle: Math.random() * 6.28,
      });
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(this.spPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(this.spCol, 3));
    const pMat = new THREE.PointsMaterial({
      map: this.textures.spark,
      size: 0.52,
      vertexColors: true,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sparkPoints = new THREE.Points(pGeo, pMat);
    this.sparkPoints.frustumCulled = false;
    this.sparkPoints.renderOrder = 31;
    this.scene.add(this.sparkPoints);

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(this.lnPos, 3));
    lGeo.setAttribute('color', new THREE.BufferAttribute(this.lnCol, 3));
    const lMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sparkLines = new THREE.LineSegments(lGeo, lMat);
    this.sparkLines.frustumCulled = false;
    this.sparkLines.renderOrder = 30;
    this.scene.add(this.sparkLines);

    for (let i = 0; i < 14; i++) {
      const rm = new THREE.MeshBasicMaterial({
        color: '#ffe688',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.50, 0.55, 36), rm);
      ring.visible = false;
      this.scene.add(ring);
      this.shockRings.push({ mesh: ring, mat: rm, life: 0, maxScale: 4.0 });
    }
  }

  // ---- COORDINATE PROJECTION & SKY RAYCASTING ----

  updateCameraAspect(aspect) {
    this.camera.aspect = aspect;
    const zoom = THREE.MathUtils.clamp(1.16 - (aspect - 0.46) * 0.72, 0.90, 1.18);
    this.baseCamPos.set(0, 3.60 * zoom, 12.1 * zoom);
    this.baseLookAt.set(0, 4.45, -10.0);
    this.camera.updateProjectionMatrix();
  }

  screenToSkyPoint(nx, ny) {
    const ndc = new THREE.Vector2(nx * 2 - 1, -(ny * 2 - 1));
    this.raycaster.setFromCamera(ndc, this.camera);
    const out = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.skyPlane, out);
    out.x = THREE.MathUtils.clamp(out.x, -6.0, 6.0);
    out.y = THREE.MathUtils.clamp(out.y, 4.2, 13.6);
    out.z = -9.5;
    return out;
  }

  projectToScreen(pos) {
    const v = pos.clone();
    v.project(this.camera);
    return { nx: v.x * 0.5 + 0.5, ny: -v.y * 0.5 + 0.5 };
  }

  updateMarquee(mainText, subText, celebratory = false) {
    this.textures.marquee.draw(mainText, subText, celebratory);
  }

  triggerShake(amp = 0.14, dur = 0.22) {
    this.shakeAmp = Math.max(this.shakeAmp, amp);
    this.shakeTime = Math.max(this.shakeTime, dur);
  }

  getNearestMortarIndex(targetX) {
    let bestIdx = 1;
    let bestDist = Infinity;
    this.mortars.forEach((m, i) => {
      const d = Math.abs(m.x - targetX * 0.36);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    });
    return bestIdx;
  }

  getMortarMuzzleWorld(mIdx) {
    const m = this.mortars[mIdx % this.mortars.length];
    return new THREE.Vector3(m.x, 2.08, 5.45);
  }

  // ---- SPAWNING 3D WISH STARS, 2026 STORM CLOUDS, GOLDEN COMETS & 2026 LOCKS ----

  spawnTarget(kind = 'wish', opts = {}) {
    const grp = new THREE.Group();
    const x = opts.x ?? (Math.random() - 0.5) * 8.4;
    const y = opts.y ?? (5.2 + Math.random() * 6.2);
    const z = -9.5;
    let radius = 1.65;
    let paletteIdx = opts.paletteIdx ?? Math.floor(Math.random() * 3);
    let starMesh = null;
    let boltMesh = null;

    if (kind === 'wish') {
      const wMats = [this.mats.wishGold, this.mats.wishRose, this.mats.wishSky];
      const mat = wMats[paletteIdx % 3];
      starMesh = new THREE.Mesh(this.geoStar, mat);
      grp.add(starMesh);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.042, 8, 28), this.mats.brass);
      ring.rotation.x = 0.38;
      grp.add(ring);

      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(2.85, 2.85),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow,
          color: SHELL_PALETTES[paletteIdx % 3].outer,
          transparent: true,
          opacity: 0.54,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.z = -0.2;
      grp.add(halo);
      radius = 1.38;
    } else if (kind === 'cloud') {
      // Sculpted 3D Grumpy "2026 Bad-Vibe" Thundercloud Cluster + Crackling Lightning Bolt!
      const puffs = [
        { x: 0.00, y: 0.14, z: 0.00, s: 1.05, dark: false },
        { x: -0.46, y: -0.02, z: 0.05, s: 0.82, dark: false },
        { x: 0.46, y: -0.02, z: 0.04, s: 0.82, dark: false },
        { x: -0.22, y: 0.36, z: -0.06, s: 0.72, dark: true },
        { x: 0.24, y: 0.32, z: -0.05, s: 0.70, dark: true },
      ];
      puffs.forEach((pf) => {
        const m = new THREE.Mesh(this.geoCloudPuff, pf.dark ? this.mats.stormCloudTrim : this.mats.stormCloudBody);
        m.position.set(pf.x, pf.y, pf.z);
        m.scale.set(pf.s * 1.12, pf.s * 0.86, pf.s * 0.85);
        grp.add(m);
      });

      // Crackling Golden-Yellow 3D Lightning Bolt suspended underneath!
      boltMesh = new THREE.Mesh(this.geoBolt, this.mats.stormBolt);
      boltMesh.position.set(0.02, -0.52, 0.18);
      grp.add(boltMesh);

      // Subtle violet storm aura so it pops unmistakably against the midnight sky!
      const aura = new THREE.Mesh(
        new THREE.PlaneGeometry(3.1, 2.4),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow,
          color: '#9b5cff',
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      aura.position.z = -0.28;
      grp.add(aura);

      const warnRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 0.99, 28), this.mats.stormRing);
      warnRing.position.z = -0.14;
      grp.add(warnRing);

      radius = 1.28;
      paletteIdx = 2;
    } else if (kind === 'comet') {
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), this.mats.cometCore);
      grp.add(core);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 24), this.mats.wishGold);
      grp.add(ring);
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 3.2),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow,
          color: '#ffda66',
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.z = -0.2;
      grp.add(halo);
      radius = 1.55;
      paletteIdx = 0;
    } else if (kind === 'digit2026') {
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(3.0, 3.0),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow,
          color: '#ffbe48',
          transparent: true,
          opacity: 0.58,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.z = -0.18;
      grp.add(halo);

      const core = new THREE.Mesh(
        new THREE.CircleGeometry(0.68, 28),
        new THREE.MeshBasicMaterial({ color: '#141a3c', transparent: true, opacity: 0.92 })
      );
      core.position.z = 0.0;
      grp.add(core);

      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.082, 12, 32), this.mats.digitOrb);
      ringOuter.position.z = 0.04;
      grp.add(ringOuter);

      radius = 1.50;
      paletteIdx = 0;
    }

    grp.position.set(x, y, z);
    this.scene.add(grp);

    const target = {
      id: Math.random().toString(36).slice(2),
      kind,
      group: grp,
      starMesh,
      boltMesh,
      baseStarMat: starMesh ? starMesh.material : null,
      x, y, z,
      vx: opts.vx ?? ((Math.random() - 0.5) * (kind === 'cloud' ? 0.55 : 0.42)),
      vy: opts.vy ?? (kind === 'digit2026' ? 0 : (kind === 'cloud' ? (Math.random() - 0.5) * 0.18 : 0.14 + Math.random() * 0.16)),
      radius,
      paletteIdx,
      label: opts.label || '',
      digit: opts.digit || '',
      digitIdx: opts.digitIdx ?? 0,
      linked: false,
      targeted: false,
      age: 0,
      maxAge: kind === 'digit2026' ? 14 : (kind === 'comet' ? 5.8 : (kind === 'cloud' ? 14.5 : 13.0)),
      alive: true,
      phase: Math.random() * 6.28,
    };
    this.targets.push(target);
    return target;
  }

  setTargetLinked(tg, linked) {
    if (!tg || !tg.alive) return;
    tg.linked = linked;
    if (tg.starMesh && tg.baseStarMat) {
      tg.starMesh.material = linked ? this.mats.wishLinked : tg.baseStarMat;
    }
  }

  clearAllTargets() {
    for (let i = 0; i < this.targets.length; i++) {
      this.scene.remove(this.targets[i].group);
    }
    this.targets.length = 0;
  }

  // ---- LAUNCHING 3D BRASS MORTAR ROCKETS ----

  launchRocketTo(targetPos, paletteIdx = 0, mortarIndex = null, onDetonate = null, shellType = null, speedMul = 1.0) {
    const mIdx = mortarIndex !== null ? mortarIndex : this.getNearestMortarIndex(targetPos.x);
    const mortar = this.mortars[mIdx % this.mortars.length];
    mortar.recoil = 1.0;
    mortar.aimYaw = THREE.MathUtils.clamp((targetPos.x - mortar.x) * -0.055, -0.45, 0.45);
    mortar.aimPitch = THREE.MathUtils.clamp(-0.28 - (targetPos.y - 4.0) * 0.032, -0.68, -0.22);

    const startPos = new THREE.Vector3(mortar.x, 2.08, 5.45);
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), this.mats.rocketShell);
    shell.position.copy(startPos);
    this.scene.add(shell);

    this._emitSparks(startPos, 12, pal.core, 2.6, 0.36, 1.8, 0.11);

    const types = ['chrysanthemum', 'willow', 'ring', 'double', 'heart'];
    const baseDur = (0.34 + Math.min(0.16, targetPos.y * 0.011)) / Math.max(0.5, speedMul);
    const rk = {
      mesh: shell,
      start: startPos,
      end: targetPos.clone(),
      t: 0,
      dur: baseDur,
      paletteIdx: paletteIdx % SHELL_PALETTES.length,
      shellType: shellType || types[Math.floor(Math.random() * types.length)],
      onDetonate,
      detonated: false,
    };
    this.rockets.push(rk);
    return rk;
  }

  // Emit live sparkling embers from the player's finger as they draw a golden Sparkler Fuse!
  emitSparklerPoint(worldPos, paletteIdx = 0) {
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.1 + Math.random() * 2.0;
      this._allocSpark(
        worldPos.x, worldPos.y, worldPos.z,
        Math.cos(a) * spd, Math.sin(a) * spd + 0.6, (Math.random() - 0.5) * 0.6,
        i === 0 ? '#ffffff' : pal.outer,
        0.34 + Math.random() * 0.18,
        0.92,
        2.8,
        0.10
      );
    }
  }

  // ---- VOLUMETRIC 3D FIREWORK SHELL EXPLOSIONS & CUSTOM DRAWN SKY-ART BLOOMS ----

  _allocSpark(x, y, z, vx, vy, vz, hex, maxLife, drag = 0.955, grav = 2.0, streak = 0.15) {
    const sp = this.sparks[this.sparkCursor];
    this.sparkCursor = (this.sparkCursor + 1) % this.maxSparks;
    const c = new THREE.Color(hex);
    sp.active = true;
    sp.x = x; sp.y = y; sp.z = z;
    sp.vx = vx; sp.vy = vy; sp.vz = vz;
    sp.r = c.r; sp.g = c.g; sp.b = c.b;
    sp.life = 0;
    sp.maxLife = maxLife;
    sp.drag = drag;
    sp.grav = grav;
    sp.streak = streak;
  }

  _emitSparks(pos, count, hex, spd = 4.5, maxLife = 0.85, grav = 2.2, streak = 0.14) {
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const s = spd * (0.4 + Math.random() * 0.7);
      this._allocSpark(
        pos.x, pos.y, pos.z,
        Math.sin(ph) * Math.cos(th) * s,
        Math.cos(ph) * s,
        Math.sin(ph) * Math.sin(th) * s,
        hex,
        maxLife * (0.7 + Math.random() * 0.5),
        0.94,
        grav,
        streak
      );
    }
  }

  _spawnShockRing(pos, hex, maxScale = 4.2) {
    for (let i = 0; i < this.shockRings.length; i++) {
      const r = this.shockRings[i];
      if (r.life <= 0) {
        r.life = 1.0;
        r.maxScale = maxScale;
        r.mesh.visible = true;
        r.mesh.position.copy(pos);
        r.mesh.scale.setScalar(0.4);
        r.mat.color.set(hex);
        break;
      }
    }
  }

  _spawnWaterReflection(x, hex) {
    for (let i = 0; i < this.waterReflections.length; i++) {
      const r = this.waterReflections[i];
      if (r.life <= 0) {
        r.life = 1.0;
        r.mesh.visible = true;
        r.mesh.position.x = x * 0.92;
        r.mesh.position.z = -9.2 + (Math.random() - 0.5) * 1.4;
        r.mesh.scale.set(1.0, 1.0, 1.0);
        r.mat.color.set(hex);
        break;
      }
    }
  }

  // PAINT THE PLAYER'S EXACT DRAWN CONSTELLATION OR FREEHAND SKY-ART SHAPE IN GLOWING 3D SPARKS!
  explodeDrawnPath(worldPoints, paletteIdx = 0, isConstellation = true) {
    if (!worldPoints || worldPoints.length < 2) return;
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const samples = isConstellation ? 56 : 74;

    // Resample path uniformly so every segment glows richly in 3D space!
    const dists = [0];
    let total = 0;
    for (let i = 1; i < worldPoints.length; i++) {
      total += worldPoints[i].distanceTo(worldPoints[i - 1]);
      dists.push(total);
    }
    if (total < 0.25) return;

    let sumX = 0;
    let sumY = 0;
    for (let s = 0; s < samples; s++) {
      const targetD = (s / (samples - 1)) * total;
      let idx = 0;
      while (idx < dists.length - 2 && dists[idx + 1] < targetD) idx++;
      const segLen = Math.max(0.0001, dists[idx + 1] - dists[idx]);
      const t = (targetD - dists[idx]) / segLen;
      const px = THREE.MathUtils.lerp(worldPoints[idx].x, worldPoints[idx + 1].x, t);
      const py = THREE.MathUtils.lerp(worldPoints[idx].y, worldPoints[idx + 1].y, t);
      const pz = -9.5;
      sumX += px;
      sumY += py;

      for (let k = 0; k < 2; k++) {
        const ang = Math.random() * Math.PI * 2;
        const drift = k === 0 ? 0.35 : 1.15;
        this._allocSpark(
          px + (Math.random() - 0.5) * 0.08,
          py + (Math.random() - 0.5) * 0.08,
          pz,
          Math.cos(ang) * drift,
          Math.sin(ang) * drift + 0.22,
          (Math.random() - 0.5) * 0.4,
          k === 0 ? pal.core : (s % 2 === 0 ? pal.outer : pal.accent),
          (isConstellation ? 1.85 : 2.25) + Math.random() * 0.45,
          0.96,
          0.42,
          0.12
        );
      }
    }

    const cx = sumX / samples;
    const cy = sumY / samples;
    this.fireworkLight.position.set(cx, cy, -7.0);
    this.fireworkLight.color.set(pal.outer);
    this.fireworkFlash = Math.min(1.65, this.fireworkFlash + 0.9);
    this._spawnShockRing(new THREE.Vector3(cx, cy, -9.5), pal.outer, 4.6);
    this._spawnWaterReflection(cx, pal.outer);
    this.triggerShake(0.11, 0.20);
  }

  // GOLDEN PURIFY WAVE RADIATING OUT OF THE 3D CRYSTAL NYE BALL!
  triggerCrystalPurifyWave() {
    const ballPos = new THREE.Vector3(0, 9.2, -9.5);
    this._spawnShockRing(ballPos, '#fff09c', 12.0);
    this._spawnShockRing(ballPos, '#ff9848', 8.5);
    this._emitSparks(ballPos, 48, '#fff7c4', 8.5, 1.35, 1.2, 0.22);
    this.fireworkLight.position.set(0, 10, -7);
    this.fireworkLight.color.set('#ffe478');
    this.fireworkFlash = 1.75;
    this.fovPunch = 3.8;
    this.triggerShake(0.22, 0.36);
  }

  explodeShell(pos, paletteIdx = 0, shellType = 'chrysanthemum', scale = 1.0) {
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const count = Math.round((shellType === 'willow' ? 84 : 74) * scale);

    if (shellType === 'heart') {
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const spd = 0.42 * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          hx * spd, hy * spd, (Math.random() - 0.5) * 1.2,
          i % 3 === 0 ? pal.core : pal.outer,
          1.35 + Math.random() * 0.3,
          0.946, 1.5, 0.18
        );
      }
      this._emitSparks(pos, 18, pal.accent, 2.8 * scale, 0.85, 1.4, 0.14);
    } else if (shellType === 'ring') {
      const tiltX = (Math.random() - 0.5) * 0.65;
      const tiltY = (Math.random() - 0.5) * 0.65;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, tiltY, 0));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const spd = (6.6 + (i % 2) * 0.65) * scale;
        const v = new THREE.Vector3(Math.cos(a) * spd, Math.sin(a) * spd, 0).applyQuaternion(q);
        this._allocSpark(pos.x, pos.y, pos.z, v.x, v.y, v.z, i % 3 === 0 ? pal.core : pal.outer, 1.22, 0.945, 1.5, 0.20);
      }
      this._emitSparks(pos, 22, pal.accent, 3.2 * scale, 0.78, 1.4, 0.15);
    } else if (shellType === 'willow') {
      for (let i = 0; i < count; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const spd = (4.8 + Math.random() * 3.0) * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.sin(ph) * Math.cos(th) * spd,
          Math.cos(ph) * spd + 1.35,
          Math.sin(ph) * Math.sin(th) * spd * 0.55,
          i % 4 === 0 ? '#fffbe4' : '#ffcf54',
          1.78 + Math.random() * 0.45,
          0.954, 3.1, 0.26
        );
      }
    } else if (shellType === 'double') {
      for (let i = 0; i < count; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const isInner = i < count * 0.36;
        const spd = (isInner ? 4.0 : 7.4) * scale * (0.88 + Math.random() * 0.24);
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.sin(ph) * Math.cos(th) * spd,
          Math.cos(ph) * spd,
          Math.sin(ph) * Math.sin(th) * spd * 0.60,
          isInner ? pal.core : (i % 2 === 0 ? pal.outer : pal.accent),
          isInner ? 1.0 : 1.42,
          0.945, 2.1, isInner ? 0.14 : 0.22
        );
      }
    } else {
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const th = golden * i;
        const spd = (6.8 + Math.random() * 1.6) * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.cos(th) * r * spd,
          y * spd,
          Math.sin(th) * r * spd * 0.55,
          i % 3 === 0 ? pal.core : (i % 3 === 1 ? pal.outer : pal.accent),
          1.26 + Math.random() * 0.35,
          0.945, 2.1, 0.22
        );
      }
    }

    this.fireworkLight.position.set(pos.x, pos.y, pos.z + 2.5);
    this.fireworkLight.color.set(pal.outer);
    this.fireworkFlash = Math.min(1.7, this.fireworkFlash + 0.98 * scale);
    this._spawnShockRing(pos, pal.outer, 4.4 * scale);
    this._spawnWaterReflection(pos.x, pal.outer);
    this.triggerShake(0.11 * scale, 0.20);
    if (scale >= 1.25) {
      this.fovPunch = Math.max(this.fovPunch, 2.8);
    }
  }

  // GIANT RAZOR-CRISP 3D PARTICLE SKY-WRITING FIREWORK SPELLING "2027" ABOVE THE HARBOR SKYLINE!
  explode2027SkyBanner() {
    const chars = ['2', '0', '2', '7'];
    const baseY = 10.9;
    const z = -9.5;
    const charSpacing = 1.72;
    const startX = -((chars.length - 1) * charSpacing) * 0.5;
    const cell = 0.255;

    chars.forEach((ch, ci) => {
      const grid = DIGIT_PATTERNS[ch];
      const ox = startX + ci * charSpacing;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (grid[r][c] === '1') {
            const px = ox + (c - 2) * cell;
            const py = baseY + (3 - r) * cell;
            for (let k = 0; k < 2; k++) {
              this._allocSpark(
                px + (Math.random() - 0.5) * 0.025,
                py + (Math.random() - 0.5) * 0.025,
                z,
                (Math.random() - 0.5) * 0.07,
                0.08 + (Math.random() - 0.5) * 0.05,
                (Math.random() - 0.5) * 0.03,
                k === 0 ? '#fffce4' : (ci === 3 ? '#ff7446' : '#ffd454'),
                4.8 + Math.random() * 0.6,
                0.992, 0.04, 0.02
              );
            }
          }
        }
      }
    });

    this.explodeShell(new THREE.Vector3(-4.3, 7.6, -9.5), 0, 'willow', 1.15);
    this.explodeShell(new THREE.Vector3(4.3, 7.6, -9.5), 1, 'heart', 1.12);
    this.fireworkLight.position.set(0, 10, -7);
    this.fireworkLight.color.set('#ffe484');
    this.fireworkFlash = 1.65;
    this.fovPunch = 3.5;
    this.triggerShake(0.20, 0.36);
  }

  // ---- MAIN 3D SCENE UPDATE ----

  update(dt, time, opts = {}) {
    const hype = opts.hype ?? 0;
    const isMidnight = !!opts.isMidnight;
    const surgeReady = !!opts.surgeReady;
    const crystalCharge = THREE.MathUtils.clamp(opts.crystalCharge ?? 0, 0, 1);
    const ballDropProgress = THREE.MathUtils.clamp(opts.ballDropProgress ?? 0, 0, 1);
    const stormDim = THREE.MathUtils.clamp(opts.stormDim ?? 0, 0, 1);

    this.hype = THREE.MathUtils.lerp(this.hype, hype, Math.min(1, dt * 4));
    this.crystalCharge = THREE.MathUtils.lerp(this.crystalCharge, crystalCharge, Math.min(1, dt * 5));
    this.ballDropProgress = THREE.MathUtils.lerp(this.ballDropProgress, ballDropProgress, Math.min(1, dt * 6));
    this.stormDim = THREE.MathUtils.lerp(this.stormDim, stormDim, Math.min(1, dt * 3));
    this.isMidnight = isMidnight;
    this.surgeReady = surgeReady;
    this.fovPunch = THREE.MathUtils.lerp(this.fovPunch, 0, Math.min(1, dt * 6));

    // 1. Deep midnight water shader & storm-reactive skyline glow!
    this.fireworkFlash = Math.max(0, this.fireworkFlash - dt * 2.4);
    this.fireworkLight.intensity = this.fireworkFlash * 7.8;
    this.mats.water.uniforms.uTime.value = time;
    this.mats.water.uniforms.uFlash.value = Math.min(1.25, this.fireworkFlash);
    this.mats.water.uniforms.uFlashColor.value.copy(this.fireworkLight.color);
    this.mats.water.uniforms.uFlashX.value = THREE.MathUtils.clamp(this.fireworkLight.position.x / 14 + 0.5, 0.1, 0.9);
    this.mats.water.uniforms.uHype.value = this.hype + (isMidnight ? 0.55 : 0);
    this.mats.water.uniforms.uStormDim.value = this.stormDim;

    const skylineGlow = Math.max(0.28, ((isMidnight ? 1.22 : 0.70) + this.hype * 0.44 + this.fireworkFlash * 0.28) * (1 - this.stormDim * 0.45));
    for (let i = 0; i < this.skylineMats.length; i++) {
      this.skylineMats[i].emissiveIntensity = skylineGlow;
    }

    // 2. 3D Faceted Crystal NYE Ball Drop & Spire Lighting!
    if (this.crystalBallGroup) {
      const targetBallY = THREE.MathUtils.lerp(this.ballTopY, this.ballBotY, this.ballDropProgress);
      this.crystalBallGroup.position.y = targetBallY;
      const spinSpd = isMidnight ? 2.6 : (0.55 + this.crystalCharge * 1.45 + (this.ballDropProgress > 0.01 ? 0.85 : 0));
      this.crystalCoreMesh.rotation.y += dt * spinSpd;
      this.crystalCoreMesh.rotation.x = Math.sin(time * 0.8) * 0.25;
      this.crystalCageMesh.rotation.y -= dt * spinSpd * 0.65;

      const ballScale = 0.92 + this.crystalCharge * 0.16 + (isMidnight ? 0.14 : 0) + Math.sin(time * 6) * (surgeReady ? 0.06 : 0.02);
      this.crystalBallGroup.scale.setScalar(ballScale);

      this.mats.crystalCore.emissiveIntensity = 0.55 + this.crystalCharge * 0.95 + (isMidnight ? 0.6 : 0);
      this.crystalHaloMat.opacity = 0.34 + this.crystalCharge * 0.42 + (isMidnight ? 0.25 : 0);
      this.crystalHalo.scale.setScalar(0.85 + this.crystalCharge * 0.45 + (isMidnight ? 0.35 : 0));

      for (let i = 0; i < this.spireRings.length; i++) {
        const sr = this.spireRings[i];
        const frac = i / (this.spireRings.length - 1);
        const litByCharge = frac <= this.crystalCharge + 0.02;
        const litByDrop = this.ballDropProgress > 0.01 && sr.y >= targetBallY - 0.1;
        if (isMidnight) {
          sr.mat.color.set((i + Math.floor(time * 8)) % 2 === 0 ? '#fff6b2' : '#ffaa38');
        } else if (litByDrop || litByCharge) {
          sr.mat.color.set('#ffe486');
        } else {
          sr.mat.color.set('#33446c');
        }
      }
    }

    // 3. Harbor Ferris Wheel (slows down slightly if clouds pile up, spins gold at midnight!)
    if (this.ferrisWheel) {
      const wheelSpd = isMidnight ? 0.68 : Math.max(0.08, (0.20 + this.hype * 0.25) * (1 - this.stormDim * 0.45));
      this.ferrisWheel.rotation.z -= dt * wheelSpd;
      if (isMidnight) {
        const pulse = Math.sin(time * 8) > 0;
        for (let i = 0; i < this.ferrisLights.length; i++) {
          this.ferrisLights[i].color.set((i % 2 === 0) === pulse ? '#fff5b0' : '#ff9848');
        }
      }
    }

    // 4. Harbor Barge & Sightseeing Ferries
    this.bargeGroup.position.y = 0.04 + Math.sin(time * 1.4) * 0.05;
    this.bargeGroup.rotation.z = Math.sin(time * 1.1) * 0.014;

    for (let i = 0; i < this.ferries.length; i++) {
      const f = this.ferries[i];
      f.group.position.x += f.dir * f.spd * dt;
      if (f.group.position.x > 13.5) f.group.position.x = -13.5;
      if (f.group.position.x < -13.5) f.group.position.x = 13.5;
      f.group.position.y = 0.02 + Math.sin(time * 2.1 + f.phase) * 0.035;
      f.group.rotation.z = Math.sin(time * 1.8 + f.phase) * 0.025;
    }

    // 5. Brass Mortars Swivel, Recoil & Crystal Surge Gauge Glow
    const gaugePulse = 0.5 + 0.5 * Math.sin(time * 10);
    for (let i = 0; i < this.mortars.length; i++) {
      const m = this.mortars[i];
      m.recoil = Math.max(0, m.recoil - dt * 4.2);
      m.pivot.rotation.y = THREE.MathUtils.lerp(m.pivot.rotation.y, m.aimYaw, Math.min(1, dt * 12));
      m.pivot.rotation.x = THREE.MathUtils.lerp(m.pivot.rotation.x, m.aimPitch, Math.min(1, dt * 12));
      m.barrel.position.y = -Math.sin(m.recoil * Math.PI) * 0.22;
      m.flashMat.opacity = Math.max(0, (m.recoil - 0.35) * 1.45);
      m.flash.scale.setScalar(1.0 + (1 - m.recoil) * 0.85);
      if (surgeReady) {
        m.gaugeMat.color.set(gaugePulse > 0.5 ? '#fff8b8' : '#ffaa28');
      } else {
        m.gaugeMat.color.set('#446ca8');
      }
    }

    // 6. Flying Mortar Rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rk = this.rockets[i];
      if (rk.detonated) {
        this.scene.remove(rk.mesh);
        this.rockets.splice(i, 1);
        continue;
      }
      rk.t += dt / rk.dur;
      if (rk.t >= 1) {
        rk.detonated = true;
        this.scene.remove(rk.mesh);
        this.rockets.splice(i, 1);
        this.explodeShell(rk.end, rk.paletteIdx, rk.shellType, 1.0);
        if (rk.onDetonate) rk.onDetonate(rk.end, rk.paletteIdx);
        continue;
      }
      const u = rk.t;
      const ease = 1 - Math.pow(1 - u, 1.8);
      const pos = new THREE.Vector3().lerpVectors(rk.start, rk.end, ease);
      pos.y += Math.sin(u * Math.PI) * 1.15;
      rk.mesh.position.copy(pos);

      if (Math.random() < 0.90) {
        const pal = SHELL_PALETTES[rk.paletteIdx];
        this._allocSpark(
          pos.x + (Math.random() - 0.5) * 0.08,
          pos.y + (Math.random() - 0.5) * 0.08,
          pos.z,
          (Math.random() - 0.5) * 0.55,
          -1.4 - Math.random() * 0.8,
          (Math.random() - 0.5) * 0.4,
          pal.core,
          0.34, 0.92, 1.4, 0.18
        );
      }
    }

    // 7. Update 2027 Wish Stars, 2026 Storm Clouds, Golden Comets & 2026 Locks
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const tg = this.targets[i];
      if (!tg.alive) {
        this.scene.remove(tg.group);
        this.targets.splice(i, 1);
        continue;
      }
      tg.age += dt;
      if (tg.age >= tg.maxAge || tg.y > 14.5 || tg.y < 4.0 || Math.abs(tg.x) > 7.4) {
        this.scene.remove(tg.group);
        this.targets.splice(i, 1);
        continue;
      }

      if (tg.kind === 'digit2026') {
        tg.group.position.set(tg.x, tg.y + Math.sin(time * 2.4 + tg.phase) * 0.18, tg.z);
        tg.group.rotation.y = Math.sin(time * 1.6 + tg.phase) * 0.22;
        const sc = (tg.linked ? 1.24 : 1.0) + Math.sin(time * 5.2 + tg.phase) * 0.07;
        tg.group.scale.setScalar(sc);
      } else if (tg.kind === 'comet') {
        tg.x += tg.vx * dt;
        tg.y += tg.vy * dt;
        tg.group.position.set(tg.x, tg.y, tg.z);
        tg.group.rotation.z = time * 6.0;
        tg.group.rotation.y = time * 4.0;
        if (Math.random() < 0.85) {
          this._allocSpark(
            tg.x, tg.y, tg.z,
            -tg.vx * 0.35 + (Math.random() - 0.5) * 0.6,
            -tg.vy * 0.35 + (Math.random() - 0.5) * 0.6,
            0, '#ffe884', 0.55, 0.94, 0.5, 0.22
          );
        }
      } else if (tg.kind === 'cloud') {
        tg.x += tg.vx * dt;
        tg.y += Math.sin(time * 1.8 + tg.phase) * 0.004;
        if (tg.x < -4.8 || tg.x > 4.8) tg.vx *= -1;
        tg.group.position.set(tg.x, tg.y + Math.sin(time * 2.2 + tg.phase) * 0.12, tg.z);
        tg.group.rotation.z = Math.sin(time * 2.4 + tg.phase) * 0.07;
        const popIn = Math.min(1, tg.age * 3.8);
        tg.group.scale.setScalar(popIn * (1 + Math.sin(time * 4.2 + tg.phase) * 0.04));
        if (tg.boltMesh) {
          // Flickering electric lightning bolt underneath grumpy 2026 cloud!
          const flick = Math.sin(time * 18 + tg.phase * 5) > -0.35;
          tg.boltMesh.visible = flick;
        }
      } else {
        // 2027 Wish Star!
        tg.x += tg.vx * dt;
        tg.y += tg.vy * dt;
        if (tg.x < -5.1 || tg.x > 5.1) tg.vx *= -1;
        if (tg.y > 12.2 || tg.y < 5.0) tg.vy *= -1;
        tg.group.position.set(tg.x, tg.y, tg.z);
        tg.group.rotation.y = time * (tg.linked ? 5.6 : 1.8) + tg.phase;
        tg.group.rotation.z = Math.sin(time * 2.4 + tg.phase) * 0.18;
        const popIn = Math.min(1, tg.age * 4.0);
        tg.group.scale.setScalar(popIn * (tg.linked ? 1.28 : 1.0));
      }
    }

    // 8. Shockwave Rings & Water Reflections
    for (let i = 0; i < this.shockRings.length; i++) {
      const r = this.shockRings[i];
      if (r.life <= 0) continue;
      r.life -= dt * 2.2;
      if (r.life <= 0) { r.mesh.visible = false; continue; }
      const u = 1 - r.life;
      r.mesh.scale.setScalar(0.4 + u * r.maxScale);
      r.mat.opacity = r.life * 0.42;
    }
    for (let i = 0; i < this.waterReflections.length; i++) {
      const r = this.waterReflections[i];
      if (r.life <= 0) continue;
      r.life -= dt * 1.15;
      if (r.life <= 0) { r.mesh.visible = false; continue; }
      const u = 1 - r.life;
      r.mesh.scale.set(1.0 + u * 1.4, 1.0 + u * 0.5, 1.0);
      r.mat.opacity = r.life * 0.45;
    }

    // 9. Volumetric 3D Sparks + Luminous Velocity-Stretched LineSegments
    let spDirty = false;
    for (let i = 0; i < this.maxSparks; i++) {
      const sp = this.sparks[i];
      if (!sp.active) continue;
      spDirty = true;
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.active = false;
        this.spPos[i * 3 + 1] = -999;
        this.lnPos[i * 6 + 1] = -999;
        this.lnPos[i * 6 + 4] = -999;
        continue;
      }
      const d = Math.pow(sp.drag, dt * 60);
      sp.vx *= d;
      sp.vy = sp.vy * d - sp.grav * dt;
      sp.vz *= d;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.z += sp.vz * dt;

      const u = sp.life / sp.maxLife;
      const fade = Math.pow(1 - u, 1.32);
      const twinkle = u > 0.48 ? (0.62 + 0.38 * Math.sin(time * 36 + sp.twinkle)) : 1.0;
      const lum = fade * twinkle;

      const i3 = i * 3;
      this.spPos[i3] = sp.x;
      this.spPos[i3 + 1] = sp.y;
      this.spPos[i3 + 2] = sp.z;
      this.spCol[i3] = sp.r * lum;
      this.spCol[i3 + 1] = sp.g * lum;
      this.spCol[i3 + 2] = sp.b * lum;

      const i6 = i * 6;
      const sLen = sp.streak;
      this.lnPos[i6] = sp.x;
      this.lnPos[i6 + 1] = sp.y;
      this.lnPos[i6 + 2] = sp.z;
      this.lnPos[i6 + 3] = sp.x - sp.vx * sLen;
      this.lnPos[i6 + 4] = sp.y - sp.vy * sLen;
      this.lnPos[i6 + 5] = sp.z - sp.vz * sLen;

      this.lnCol[i6] = sp.r * lum;
      this.lnCol[i6 + 1] = sp.g * lum;
      this.lnCol[i6 + 2] = sp.b * lum;
      this.lnCol[i6 + 3] = sp.r * lum * 0.16;
      this.lnCol[i6 + 4] = sp.g * lum * 0.16;
      this.lnCol[i6 + 5] = sp.b * lum * 0.16;
    }
    if (spDirty) {
      this.sparkPoints.geometry.attributes.position.needsUpdate = true;
      this.sparkPoints.geometry.attributes.color.needsUpdate = true;
      this.sparkLines.geometry.attributes.position.needsUpdate = true;
      this.sparkLines.geometry.attributes.color.needsUpdate = true;
    }

    // 10. Camera Motion, Gentle Harbor Sway, Rumble Shake & Dynamic FOV Punch
    const targetFov = this.baseFov + this.fovPunch;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 9));
      this.camera.updateProjectionMatrix();
    }

    let sx = 0;
    let sy = 0;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const f = this.shakeAmp * (this.shakeTime / 0.24);
      sx = (Math.random() - 0.5) * f;
      sy = (Math.random() - 0.5) * f;
    }
    const swayX = Math.sin(time * 0.45) * 0.15;
    const swayY = Math.cos(time * 0.35) * 0.07;
    const lookY = isMidnight ? this.baseLookAt.y + 0.60 : this.baseLookAt.y;
    this.camera.position.lerp(
      new THREE.Vector3(this.baseCamPos.x + swayX + sx, this.baseCamPos.y + swayY + sy, this.baseCamPos.z),
      Math.min(1, dt * 7)
    );
    this.camera.lookAt(0, lookY, this.baseLookAt.z);
  }
}
