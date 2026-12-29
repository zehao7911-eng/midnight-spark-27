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

function createLanternGeometry() {
  const pts = [
    new THREE.Vector2(0.001, -0.42),
    new THREE.Vector2(0.20, -0.40),
    new THREE.Vector2(0.32, -0.15),
    new THREE.Vector2(0.36, 0.14),
    new THREE.Vector2(0.26, 0.36),
    new THREE.Vector2(0.001, 0.40),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

function createMortarBarrelGeometry() {
  // Sculpted Art-Deco ceremonial flared brass festival mortar cannon profile!
  const pts = [
    new THREE.Vector2(0.001, 0.00),
    new THREE.Vector2(0.27, 0.00),
    new THREE.Vector2(0.29, 0.08), // breech ring
    new THREE.Vector2(0.26, 0.16),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.255, 0.48), // mid-band molding
    new THREE.Vector2(0.23, 0.54),
    new THREE.Vector2(0.205, 0.90),
    new THREE.Vector2(0.255, 1.00), // flared ceremonial bell muzzle!
    new THREE.Vector2(0.26, 1.06),
    new THREE.Vector2(0.20, 1.07),
    new THREE.Vector2(0.16, 0.94),
    new THREE.Vector2(0.001, 0.88),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

function createStarGeometry(outerR = 0.44, innerR = 0.20) {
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
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.06);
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
  // Deep Velvety Midnight-Sapphire Mirror Water with Sharp Broken Golden Reflection Ripples!
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFlash: { value: 0 },
      uFlashColor: { value: new THREE.Color('#ffd878') },
      uFlashX: { value: 0.5 },
      uHype: { value: 0 },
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
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        // Deep rich luxury midnight-sapphire water (high contrast so fireworks & golden reflections gleam!)
        float distNorm = clamp((vWorldPos.z + 24.0) / 30.0, 0.0, 1.0);
        vec3 deepNear = vec3(0.012, 0.032, 0.088);
        vec3 deepMid  = vec3(0.022, 0.056, 0.145);
        vec3 horizon  = vec3(0.068, 0.092, 0.210);
        vec3 col = mix(horizon, mix(deepMid, deepNear, distNorm), smoothstep(0.0, 0.85, distNorm));

        // Crisp multi-frequency horizontal water ripple wavelets
        float wx = vWorldPos.x;
        float wz = vWorldPos.z;
        float wave1 = sin(wx * 2.2 + wz * 5.4 + uTime * 2.3) * 0.5 + 0.5;
        float wave2 = sin(wx * 5.2 - wz * 7.8 - uTime * 1.9) * 0.5 + 0.5;
        float wave3 = sin(wz * 13.5 + sin(wx * 2.0 + uTime) * 1.8 - uTime * 2.6) * 0.5 + 0.5;
        float ripple = wave1 * 0.45 + wave2 * 0.35 + wave3 * 0.20;
        float glint = smoothstep(0.56, 0.94, ripple);

        // Subtle cool moonlit silver wave crests
        col += vec3(0.04, 0.09, 0.19) * glint * 0.85;

        // Sharp broken golden city skyline & Ferris wheel reflection columns dancing on the bay!
        float cityBands = pow(sin(wx * 1.45 + sin(wz * 2.4 + uTime * 1.5) * 0.45) * 0.5 + 0.5, 5.0);
        float cityBands2 = pow(sin(wx * 2.85 - 0.9 + sin(wz * 3.1 - uTime * 1.8) * 0.42) * 0.5 + 0.5, 6.0);
        float horizonMask = smoothstep(0.72, 0.02, distNorm);
        col += vec3(1.0, 0.72, 0.32) * (cityBands * 0.50 + cityBands2 * 0.42) * horizonMask * (0.28 + glint * 1.35) * (0.85 + uHype * 0.45);

        // Warm amber reflection directly below the central 2026/2027 Barge Marquee
        float bargeDist = length(vec2(wx * 0.42, (wz + 3.6) * 0.50));
        float bargeRefl = exp(-bargeDist * bargeDist * 1.05) * (0.30 + glint * 0.95);
        col += vec3(1.0, 0.78, 0.36) * bargeRefl * 0.55;

        // Live dynamic firework reflection dancing across the dark water ripples!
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
    this.scene.fog = new THREE.FogExp2('#0e1838', 0.0105);
    this.scene.environment = textures.envMap;

    // 9:16 Portrait Waterfront Vista looking across the Bay up into the vast Midnight Sky!
    this.baseFov = 48;
    this.camera = new THREE.PerspectiveCamera(this.baseFov, 390 / 844, 0.1, 120);
    this.baseCamPos = new THREE.Vector3(0, 3.60, 12.1);
    this.baseLookAt = new THREE.Vector3(0, 4.40, -10.0);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    this.skyPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 9.5);
    this.raycaster = new THREE.Raycaster();

    // Dynamic State
    this.hype = 0;
    this.salvoReady = false;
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
    this.waterReflections = [];
    this.shockRings = [];

    // High-Capacity Volumetric 3D Firework Sparks + 3D Velocity Motion-Streak Ribbons!
    this.maxSparks = 960;
    this.sparks = [];
    this.sparkCursor = 0;

    this._initMaterials();
    this._initLighting();
    this._buildSkyBackdrop();
    this._buildHarborWater();
    this._buildSuspensionBridgeAndSkyline();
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
      lanternGold: new THREE.MeshStandardMaterial({
        map: t.lanternGold,
        emissiveMap: t.lanternGold,
        emissive: '#ffaa44',
        emissiveIntensity: 0.88,
        roughness: 0.62,
      }),
      lanternRose: new THREE.MeshStandardMaterial({
        map: t.lanternRose,
        emissiveMap: t.lanternRose,
        emissive: '#ff5c8a',
        emissiveIntensity: 0.88,
        roughness: 0.62,
      }),
      lanternCyan: new THREE.MeshStandardMaterial({
        map: t.lanternCyan,
        emissiveMap: t.lanternCyan,
        emissive: '#44d6ff',
        emissiveIntensity: 0.88,
        roughness: 0.62,
      }),
      starGold: new THREE.MeshPhysicalMaterial({
        color: '#fff08e',
        emissive: '#ffba28',
        emissiveIntensity: 0.95,
        roughness: 0.14,
        metalness: 0.92,
        clearcoat: 0.9,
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
    const hemi = new THREE.HemisphereLight('#8cb2f0', '#1a1628', 0.86);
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

    // Slender Sculpted Glowing Crescent Moon perched high in upper-left zenith (100% clear of 2027!)
    const moonGrp = new THREE.Group();
    moonGrp.position.set(-5.6, 18.4, -32);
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

    // Twin Art-Deco Steel Bridge Pylons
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

    // Sculpted Multi-Tiered Art-Deco Harbor City Skyline (stepped setbacks + lit crowns + spires!)
    const towers = [
      { x: -13.0, w: 2.6, h: 6.2, d: 2.2, z: -25.5, tier: false, spire: false },
      { x: -10.2, w: 2.2, h: 8.6, d: 2.0, z: -26.0, tier: true,  spire: true },
      { x: -7.8,  w: 2.4, h: 5.8, d: 2.2, z: -24.8, tier: false, spire: false },
      { x: -4.8,  w: 2.1, h: 7.4, d: 2.1, z: -26.4, tier: true,  spire: false },
      { x: -2.4,  w: 2.3, h: 9.6, d: 2.2, z: -26.8, tier: true,  spire: true },
      { x: 0.3,   w: 2.6, h: 11.2, d: 2.4, z: -27.4, tier: true, spire: true }, // Centerpiece Art-Deco Tower!
      { x: 3.1,   w: 2.2, h: 8.2, d: 2.1, z: -26.2, tier: true,  spire: false },
      { x: 5.6,   w: 2.4, h: 6.8, d: 2.2, z: -25.6, tier: false, spire: false },
      { x: 8.2,   w: 2.3, h: 9.1, d: 2.1, z: -26.4, tier: true,  spire: true },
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
        // Subtle illuminated brass cornice rim between setback tiers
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
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), idx === 5 ? this.mats.rubyBeacon : this.mats.goldBulb);
        tip.position.set(tw.x, topY + 2.38, tw.z);
        this.scene.add(tip);
      }
    });
  }

  _buildHarborFerrisWheel() {
    // Iconic Rotating Illuminated 3D Waterfront Ferris Wheel on the Right Harbor Pier!
    const fwBase = new THREE.Group();
    fwBase.position.set(4.55, 0.0, -21.2);
    this.scene.add(fwBase);

    // Twin A-frame steel legs anchored on the waterfront
    [-0.9, 0.9].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.6, 8), this.mats.steelBridge);
      leg.position.set(lx * 0.55, 2.2, 0);
      leg.rotation.z = lx < 0 ? -0.22 : 0.22;
      fwBase.add(leg);
    });

    // Rotating Wheel Hub + Rim + 12 Illuminated Spokes & Champagne Gondolas!
    this.ferrisWheel = new THREE.Group();
    this.ferrisWheel.position.set(0, 4.45, 0.18);
    fwBase.add(this.ferrisWheel);

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.055, 8, 36), this.mats.brass);
    this.ferrisWheel.add(outerRim);
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.032, 6, 28), this.mats.steelBridge);
    this.ferrisWheel.add(innerRim);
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

    // Dainty Warm Golden Pier Festoon Fairy Lights draped neatly along the foreground brass rail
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

    // 3 SCULPTED ART-DECO CEREMONIAL BRASS MORTAR CANNONS with Glowing Salvo Gauge Rings!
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

      // Ceremonial deep-navy collar band
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.255, 0.14, 20), this.mats.bargeHull);
      band.position.y = 0.38;
      pivot.add(band);

      // Glowing Salvo Charge Ring around upper mortar neck (lights up dazzling gold when Triple Salvo is READY!)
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
        base,
        pivot,
        barrel,
        gaugeMat,
        flash,
        flashMat,
        x: mx,
        recoil: 0,
        aimYaw: 0,
        aimPitch: -0.42,
      });
    });
  }

  _buildParticleSystems() {
    // 1. Volumetric 3D Spark Cores + Synchronized 3D Velocity Motion-Streak Ribbons!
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
        drag: 0.95,
        grav: 2.2,
        streak: 0.14,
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

    // 3D Luminous Motion-Streak Tails (renders authentic drooping hanabi firework ribbons!)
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

    // 2. Delicate Gossamer Firework Shockwave Rings
    for (let i = 0; i < 12; i++) {
      const rm = new THREE.MeshBasicMaterial({
        color: '#ffe688',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.50, 0.545, 36), rm);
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
    this.baseLookAt.set(0, 4.40, -10.0);
    this.camera.updateProjectionMatrix();
  }

  screenToSkyPoint(nx, ny) {
    const ndc = new THREE.Vector2(nx * 2 - 1, -(ny * 2 - 1));
    this.raycaster.setFromCamera(ndc, this.camera);
    const out = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.skyPlane, out);
    out.x = THREE.MathUtils.clamp(out.x, -6.2, 6.2);
    out.y = THREE.MathUtils.clamp(out.y, 4.0, 13.8);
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

  // ---- SPAWNING 3D SKY LANTERNS, STAR CLUSTERS, SHOOTING COMETS & 2026 ORBS ----

  spawnTarget(kind = 'lantern', opts = {}) {
    const grp = new THREE.Group();
    const x = opts.x ?? (Math.random() - 0.5) * 9.2;
    const y = opts.y ?? (4.8 + Math.random() * 6.8);
    const z = -9.5;
    let radius = 1.65;
    let paletteIdx = opts.paletteIdx ?? Math.floor(Math.random() * SHELL_PALETTES.length);

    if (kind === 'lantern') {
      const lMats = [this.mats.lanternGold, this.mats.lanternRose, this.mats.lanternCyan];
      const mat = lMats[paletteIdx % lMats.length];
      const body = new THREE.Mesh(createLanternGeometry(), mat);
      body.scale.setScalar(1.38);
      grp.add(body);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.09, 12), this.mats.brass);
      cap.position.y = 0.55;
      grp.add(cap);
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 8), this.mats.brass);
      tassel.position.y = -0.68;
      grp.add(tassel);

      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 2.4),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow,
          color: SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length].outer,
          transparent: true,
          opacity: 0.44,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.z = -0.2;
      grp.add(halo);
      radius = 2.05;
    } else if (kind === 'star') {
      const star = new THREE.Mesh(createStarGeometry(0.56, 0.25), this.mats.starGold);
      grp.add(star);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 8, 28), this.mats.brass);
      ring.rotation.x = 0.45;
      grp.add(ring);
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(2.9, 2.9),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow,
          color: '#ffe678',
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.z = -0.2;
      grp.add(halo);
      radius = 2.25;
      paletteIdx = 0;
    } else if (kind === 'comet') {
      // Streaking Golden New Year Shooting Comet target!
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), this.mats.cometCore);
      grp.add(core);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 24), this.mats.starGold);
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
      radius = 2.45;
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

      radius = 2.35;
      paletteIdx = 0;
    }

    grp.position.set(x, y, z);
    this.scene.add(grp);

    const target = {
      id: Math.random().toString(36).slice(2),
      kind,
      group: grp,
      x, y, z,
      vx: opts.vx ?? ((Math.random() - 0.5) * 0.65),
      vy: opts.vy ?? (kind === 'digit2026' ? 0 : (0.28 + Math.random() * 0.35)),
      radius,
      paletteIdx,
      label: opts.label || '',
      digit: opts.digit || '',
      digitIdx: opts.digitIdx ?? 0,
      age: 0,
      maxAge: kind === 'digit2026' ? 14 : (kind === 'comet' ? 5.2 : (9.5 + Math.random() * 3.5)),
      alive: true,
      phase: Math.random() * 6.28,
    };
    this.targets.push(target);
    return target;
  }

  clearAllTargets() {
    for (let i = 0; i < this.targets.length; i++) {
      this.scene.remove(this.targets[i].group);
    }
    this.targets.length = 0;
  }

  // ---- LAUNCHING 3D BRASS MORTAR ROCKETS (With Shell Specialty Speeds!) ----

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
    const baseDur = (0.34 + Math.min(0.15, targetPos.y * 0.010)) / Math.max(0.5, speedMul);
    this.rockets.push({
      mesh: shell,
      start: startPos,
      end: targetPos.clone(),
      t: 0,
      dur: baseDur,
      paletteIdx: paletteIdx % SHELL_PALETTES.length,
      shellType: shellType || types[Math.floor(Math.random() * types.length)],
      onDetonate,
    });
  }

  // ---- VOLUMETRIC 3D FIREWORK SHELL EXPLOSIONS WITH LUMINOUS STREAK RIBBONS ----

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

  explodeShell(pos, paletteIdx = 0, shellType = 'chrysanthemum', scale = 1.0) {
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const count = Math.round((shellType === 'willow' ? 84 : 74) * scale);

    if (shellType === 'heart') {
      // Iconic 3D Rose-Gold Heart Firework Bloom!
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
          0.946,
          1.5,
          0.18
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
      // Lush Drooping Golden Champagne Weeping Willow with LONG glowing comet strands!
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
          0.954,
          3.1,
          0.26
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
          0.945,
          2.1,
          isInner ? 0.14 : 0.22
        );
      }
    } else {
      // Classic Spherical Japanese Hanabi Chrysanthemum with Long Radiant Streaks!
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
          0.945,
          2.1,
          0.22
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
    const baseY = 10.6;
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
                4.4 + Math.random() * 0.6,
                0.992,
                0.04,
                0.02
              );
            }
          }
        }
      }
    });

    // Flanking twin celebratory golden willow & rose heart bursts framed cleanly below "2027"!
    this.explodeShell(new THREE.Vector3(-4.3, 7.6, -9.5), 0, 'willow', 1.15);
    this.explodeShell(new THREE.Vector3(4.3, 7.6, -9.5), 1, 'heart', 1.12);
    this.fireworkLight.position.set(0, 10, -7);
    this.fireworkLight.color.set('#ffe484');
    this.fireworkFlash = 1.65;
    this.fovPunch = 3.5;
    this.triggerShake(0.20, 0.36);
  }

  // ---- MAIN 3D SCENE UPDATE ----

  update(dt, time, hype = 0, isMidnight = false, salvoReady = false) {
    this.hype = THREE.MathUtils.lerp(this.hype, hype, Math.min(1, dt * 4));
    this.isMidnight = isMidnight;
    this.salvoReady = salvoReady;
    this.fovPunch = THREE.MathUtils.lerp(this.fovPunch, 0, Math.min(1, dt * 6));

    // 1. Animate deep midnight mirror water shader & pulse skyline lights!
    this.fireworkFlash = Math.max(0, this.fireworkFlash - dt * 2.4);
    this.fireworkLight.intensity = this.fireworkFlash * 7.8;
    this.mats.water.uniforms.uTime.value = time;
    this.mats.water.uniforms.uFlash.value = Math.min(1.25, this.fireworkFlash);
    this.mats.water.uniforms.uFlashColor.value.copy(this.fireworkLight.color);
    this.mats.water.uniforms.uFlashX.value = THREE.MathUtils.clamp(this.fireworkLight.position.x / 14 + 0.5, 0.1, 0.9);
    this.mats.water.uniforms.uHype.value = this.hype + (isMidnight ? 0.55 : 0);

    const skylineGlow = (isMidnight ? 1.18 : 0.66) + this.hype * 0.42 + this.fireworkFlash * 0.28;
    for (let i = 0; i < this.skylineMats.length; i++) {
      this.skylineMats[i].emissiveIntensity = skylineGlow;
    }

    // 2. Rotate Iconic Harbor Ferris Wheel & shimmer its gondolas!
    if (this.ferrisWheel) {
      this.ferrisWheel.rotation.z -= dt * (isMidnight ? 0.65 : (0.18 + this.hype * 0.22));
      if (isMidnight) {
        const pulse = Math.sin(time * 8) > 0;
        for (let i = 0; i < this.ferrisLights.length; i++) {
          this.ferrisLights[i].color.set((i % 2 === 0) === pulse ? '#fff5b0' : '#ff9848');
        }
      }
    }

    // 3. Harbor Barge Bobbing & Sightseeing Ferries Cruising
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

    // 4. Ceremonial Brass Mortar Cannons Swivel, Recoil & Salvo Gauge Glow!
    const gaugePulse = 0.5 + 0.5 * Math.sin(time * 10);
    for (let i = 0; i < this.mortars.length; i++) {
      const m = this.mortars[i];
      m.recoil = Math.max(0, m.recoil - dt * 4.2);
      m.pivot.rotation.y = THREE.MathUtils.lerp(m.pivot.rotation.y, m.aimYaw, Math.min(1, dt * 12));
      m.pivot.rotation.x = THREE.MathUtils.lerp(m.pivot.rotation.x, m.aimPitch, Math.min(1, dt * 12));
      m.barrel.position.y = -Math.sin(m.recoil * Math.PI) * 0.22;
      m.flashMat.opacity = Math.max(0, (m.recoil - 0.35) * 1.45);
      m.flash.scale.setScalar(1.0 + (1 - m.recoil) * 0.85);
      if (salvoReady) {
        m.gaugeMat.color.set(gaugePulse > 0.5 ? '#fff8b8' : '#ffaa28');
      } else {
        m.gaugeMat.color.set('#446ca8');
      }
    }

    // 5. Update Flying Mortar Rockets & Emit Long Golden Rocket Comet Tails!
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rk = this.rockets[i];
      rk.t += dt / rk.dur;
      if (rk.t >= 1) {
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
          0.34,
          0.92,
          1.4,
          0.18
        );
      }
    }

    // 6. Update Drifting Sky Lanterns, Star Clusters, Streaking Golden Comets & 2026 Orbs!
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const tg = this.targets[i];
      if (!tg.alive) {
        this.scene.remove(tg.group);
        this.targets.splice(i, 1);
        continue;
      }
      tg.age += dt;
      if (tg.age >= tg.maxAge || tg.y > 15.2 || Math.abs(tg.x) > 7.5) {
        this.scene.remove(tg.group);
        this.targets.splice(i, 1);
        continue;
      }
      if (tg.kind === 'digit2026') {
        tg.group.position.set(tg.x, tg.y + Math.sin(time * 2.4 + tg.phase) * 0.20, tg.z);
        tg.group.rotation.y = Math.sin(time * 1.6 + tg.phase) * 0.24;
        tg.group.scale.setScalar(1 + Math.sin(time * 5.2 + tg.phase) * 0.08);
      } else if (tg.kind === 'comet') {
        tg.x += tg.vx * dt;
        tg.y += tg.vy * dt;
        tg.group.position.set(tg.x, tg.y, tg.z);
        tg.group.rotation.z = time * 6.0;
        tg.group.rotation.y = time * 4.0;
        // Sparkling golden comet trail behind the streaking comet!
        if (Math.random() < 0.85) {
          this._allocSpark(
            tg.x, tg.y, tg.z,
            -tg.vx * 0.35 + (Math.random() - 0.5) * 0.6,
            -tg.vy * 0.35 + (Math.random() - 0.5) * 0.6,
            0,
            '#ffe884',
            0.55,
            0.94,
            0.5,
            0.22
          );
        }
      } else {
        tg.x += tg.vx * dt;
        tg.y += tg.vy * dt;
        if (tg.x < -5.4 || tg.x > 5.4) tg.vx *= -1;
        tg.group.position.set(tg.x, tg.y, tg.z);
        if (tg.kind === 'star') {
          tg.group.rotation.y = time * 2.2 + tg.phase;
          tg.group.rotation.z = Math.sin(time * 2.5 + tg.phase) * 0.22;
        } else {
          tg.group.rotation.z = Math.sin(time * 1.8 + tg.phase) * 0.14;
          tg.group.rotation.y = time * 0.6 + tg.phase;
        }
        tg.group.scale.setScalar(Math.min(1, tg.age * 3.5));
      }
    }

    // 7. Shockwave Rings & Shimmering Water Reflections
    for (let i = 0; i < this.shockRings.length; i++) {
      const r = this.shockRings[i];
      if (r.life <= 0) continue;
      r.life -= dt * 2.2;
      if (r.life <= 0) { r.mesh.visible = false; continue; }
      const u = 1 - r.life;
      r.mesh.scale.setScalar(0.4 + u * r.maxScale);
      r.mat.opacity = r.life * 0.38;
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

    // 8. Update Volumetric 3D Firework Sparks + Luminous Motion-Streak LineSegments!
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
      // Strobe glitter crackle twinkle in final 35% of life!
      const twinkle = u > 0.50 ? (0.62 + 0.38 * Math.sin(time * 36 + sp.twinkle)) : 1.0;
      const lum = fade * twinkle;

      const i3 = i * 3;
      this.spPos[i3] = sp.x;
      this.spPos[i3 + 1] = sp.y;
      this.spPos[i3 + 2] = sp.z;
      this.spCol[i3] = sp.r * lum;
      this.spCol[i3 + 1] = sp.g * lum;
      this.spCol[i3 + 2] = sp.b * lum;

      // Velocity-stretched glowing motion streak from tail -> head!
      const i6 = i * 6;
      const sLen = sp.streak;
      this.lnPos[i6] = sp.x;
      this.lnPos[i6 + 1] = sp.y;
      this.lnPos[i6 + 2] = sp.z;
      this.lnPos[i6 + 3] = sp.x - sp.vx * sLen;
      this.lnPos[i6 + 4] = sp.y - sp.vy * sLen;
      this.lnPos[i6 + 5] = sp.z - sp.vz * sLen;

      // Head bright incandescent -> tail softly fading colored gold!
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

    // 9. Camera Motion, Gentle Harbor Sway, Rumble Shake & Dynamic FOV Punch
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
    const swayX = Math.sin(time * 0.45) * 0.16;
    const swayY = Math.cos(time * 0.35) * 0.08;
    const lookY = isMidnight ? this.baseLookAt.y + 0.55 : this.baseLookAt.y;
    this.camera.position.lerp(
      new THREE.Vector3(this.baseCamPos.x + swayX + sx, this.baseCamPos.y + swayY + sy, this.baseCamPos.z),
      Math.min(1, dt * 7)
    );
    this.camera.lookAt(0, lookY, this.baseLookAt.z);
  }
}
