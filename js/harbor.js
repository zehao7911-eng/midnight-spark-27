import * as THREE from '../vendor/three.module.min.js';

// Jewel-tone New Year's Eve Champagne Gala Firework Palettes (NEVER harsh cyber neon!)
export const SHELL_PALETTES = [
  { name: 'gold',     core: '#fff7d4', outer: '#ffbe3d', accent: '#ff7d38' },
  { name: 'rose',     core: '#ffe4ef', outer: '#ff5288', accent: '#ffd472' },
  { name: 'sapphire', core: '#e0f8ff', outer: '#44c8ff', accent: '#a488ff' },
  { name: 'emerald',  core: '#e2ffef', outer: '#3ce0a0', accent: '#ffe47a' },
  { name: 'coral',    core: '#fff0dd', outer: '#ff6e48', accent: '#ffe878' },
];

// Crisp Pixel-Dot Matrix for Giant 3D "2 0 2 7" Midnight Sky Firework Finale!
const DIGIT_PATTERNS = {
  '2': [
    '01110',
    '10001',
    '00001',
    '00110',
    '01000',
    '10000',
    '11111',
  ],
  '0': [
    '01110',
    '10001',
    '10011',
    '10101',
    '11001',
    '10001',
    '01110',
  ],
  '7': [
    '11111',
    '00001',
    '00010',
    '00100',
    '01000',
    '01000',
    '01000',
  ],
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
  return new THREE.LatheGeometry(pts, 12);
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
  // Classic slender sculpted crescent moon (exact circle-circle intersection!)
  const s = new THREE.Shape();
  const ox = radius * 0.44;
  const ir = radius * 0.92;
  // Intersection x of x^2 + y^2 = R^2 and (x - ox)^2 + y^2 = ir^2:
  const ix = (radius * radius - ir * ir + ox * ox) / (2 * ox);
  const iy = Math.sqrt(Math.max(0.01, radius * radius - ix * ix));
  const outerTop = Math.atan2(iy, ix);
  const outerBot = -outerTop;

  // Sweep counter-clockwise around the LEFT outer rim from outerTop to 2*PI + outerBot
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const a = THREE.MathUtils.lerp(outerTop, Math.PI * 2 + outerBot, i / segs);
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  // Sweep back along the inner circle arc from bottom intersection up to top intersection
  const innerBot = Math.atan2(-iy, ix - ox);
  const innerTop = Math.atan2(iy, ix - ox);
  // Go clockwise through PI (left side of inner circle): from (2*PI + innerBot) down to innerTop!
  const bStart = innerBot < 0 ? innerBot + Math.PI * 2 : innerBot;
  for (let i = 1; i < segs; i++) {
    const a = THREE.MathUtils.lerp(bStart, innerTop, i / segs);
    s.lineTo(ox + Math.cos(a) * ir, Math.sin(a) * ir);
  }
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

function createHarborWaterMaterial() {
  // Purpose-built Shimmering Midnight-Sapphire Harbor Water Shader with dancing city & bridge light reflections!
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

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        // Depth gradient from near dark-velvet sapphire pier water to horizon deep indigo-plum!
        float distNorm = clamp((vWorldPos.z + 24.0) / 30.0, 0.0, 1.0);
        vec3 deepNear = vec3(0.024, 0.058, 0.145);
        vec3 deepMid  = vec3(0.045, 0.105, 0.245);
        vec3 horizon  = vec3(0.115, 0.145, 0.300);
        vec3 col = mix(horizon, mix(deepMid, deepNear, distNorm), smoothstep(0.0, 0.85, distNorm));

        // Dual animated water ripple waves
        float wx = vWorldPos.x;
        float wz = vWorldPos.z;
        float wave1 = sin(wx * 2.4 + wz * 3.8 + uTime * 2.2) * 0.5 + 0.5;
        float wave2 = sin(wx * 4.6 - wz * 5.2 - uTime * 1.7) * 0.5 + 0.5;
        float ripple = wave1 * 0.6 + wave2 * 0.4;

        // Subtle cool moonlight wave crests
        col += vec3(0.05, 0.10, 0.20) * pow(ripple, 3.0) * 0.7;

        // Dancing warm golden city skyline & suspension bridge light reflection ribbons!
        float cityBands = pow(sin(wx * 1.35 + sin(wz * 1.8 + uTime * 1.6) * 0.65) * 0.5 + 0.5, 4.0);
        float cityBands2 = pow(sin(wx * 2.6 - 0.8 + sin(wz * 2.5 - uTime * 2.0) * 0.55) * 0.5 + 0.5, 5.0);
        float horizonMask = smoothstep(0.75, 0.04, distNorm);
        float shimmer = smoothstep(0.35, 0.92, ripple);
        col += vec3(0.95, 0.68, 0.34) * (cityBands * 0.42 + cityBands2 * 0.32) * horizonMask * (0.45 + shimmer * 0.85) * (0.85 + uHype * 0.45);

        // Warm golden reflection directly beneath the central 2026/2027 Harbor Barge (x ~ 0, z ~ -5.8)!
        float bargeDist = length(vec2(wx * 0.36, (wz + 3.8) * 0.42));
        float bargeRefl = exp(-bargeDist * bargeDist * 0.85) * (0.45 + shimmer * 0.55);
        col += vec3(1.0, 0.78, 0.38) * bargeRefl * 0.42;

        // Live dynamic firework color reflection pool dancing across the ripples!
        float fx = (uFlashX - 0.5) * 14.0;
        float fDist = length(vec2((wx - fx) * 0.24, (wz + 9.0) * 0.16));
        float fRefl = exp(-fDist * fDist * 0.9) * uFlash * (0.40 + shimmer * 0.85);
        col += uFlashColor * fRefl * 0.85;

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
    this.scene.background = new THREE.Color('#0c1736');
    this.scene.fog = new THREE.FogExp2('#152042', 0.0115);
    this.scene.environment = textures.envMap;

    // 9:16 Portrait Waterfront Vista looking across the Bay up into the vast Midnight Sky!
    this.baseFov = 48;
    this.camera = new THREE.PerspectiveCamera(this.baseFov, 390 / 844, 0.1, 120);
    this.baseCamPos = new THREE.Vector3(0, 3.65, 12.2);
    this.baseLookAt = new THREE.Vector3(0, 4.45, -10.0);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    // Interactive Target Plane in the Sky (z = -9.5)
    this.skyPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 9.5);
    this.raycaster = new THREE.Raycaster();

    // Dynamic State
    this.hype = 0;
    this.isMidnight = false;
    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.fovPunch = 0;
    this.fireworkFlash = 0;

    // Scene Entities
    this.mortars = [];
    this.rockets = [];
    this.targets = []; // Floating sky lanterns, star clusters & 2026 finale orbs!
    this.ferries = [];
    this.skylineMats = [];
    this.bridgeBulbs = [];
    this.stringBulbs = [];
    this.waterReflections = [];
    this.shockRings = [];

    // High-Capacity Volumetric 3D Firework Particle Pool (900 glowing sparks!)
    this.maxSparks = 950;
    this.sparks = [];
    this.sparkCursor = 0;

    this._initMaterials();
    this._initLighting();
    this._buildSkyBackdrop();
    this._buildHarborWater();
    this._buildSuspensionBridgeAndSkyline();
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
      walnut: new THREE.MeshStandardMaterial({ color: '#382014', roughness: 0.56, metalness: 0.08 }),
      brass: new THREE.MeshPhysicalMaterial({
        color: '#f5c962',
        roughness: 0.22,
        metalness: 0.94,
        clearcoat: 0.55,
      }),
      steelBridge: new THREE.MeshStandardMaterial({ color: '#263858', roughness: 0.42, metalness: 0.72 }),
      goldBulb: new THREE.MeshBasicMaterial({ color: '#ffec9c' }),
      rubyBeacon: new THREE.MeshBasicMaterial({ color: '#ff4852' }),
      bargeHull: new THREE.MeshStandardMaterial({ color: '#1b2c42', roughness: 0.55, metalness: 0.28 }),
      marquee: new THREE.MeshStandardMaterial({
        map: t.marquee.tex,
        emissiveMap: t.marquee.tex,
        emissive: '#ffeed2',
        emissiveIntensity: 0.78,
        roughness: 0.32,
      }),
      lanternGold: new THREE.MeshStandardMaterial({
        map: t.lanternGold,
        emissiveMap: t.lanternGold,
        emissive: '#ffaa44',
        emissiveIntensity: 0.85,
        roughness: 0.65,
      }),
      lanternRose: new THREE.MeshStandardMaterial({
        map: t.lanternRose,
        emissiveMap: t.lanternRose,
        emissive: '#ff5c8a',
        emissiveIntensity: 0.85,
        roughness: 0.65,
      }),
      lanternCyan: new THREE.MeshStandardMaterial({
        map: t.lanternCyan,
        emissiveMap: t.lanternCyan,
        emissive: '#44d6ff',
        emissiveIntensity: 0.85,
        roughness: 0.65,
      }),
      starGold: new THREE.MeshPhysicalMaterial({
        color: '#fff08e',
        emissive: '#ffba28',
        emissiveIntensity: 0.92,
        roughness: 0.14,
        metalness: 0.92,
        clearcoat: 0.9,
      }),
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
        emissiveIntensity: 0.62,
        roughness: 0.72,
      }));
    });
  }

  _initLighting() {
    const hemi = new THREE.HemisphereLight('#92b6f0', '#241c2c', 0.88);
    this.scene.add(hemi);

    // Moonlit rim & warm horizon glow
    const moon = new THREE.DirectionalLight('#b8d4ff', 1.15);
    moon.position.set(8, 16, 10);
    this.scene.add(moon);

    const pierWarm = new THREE.PointLight('#ffbe66', 2.6, 16, 1.3);
    pierWarm.position.set(0, 4.2, 8.2);
    this.scene.add(pierWarm);

    // Dynamic Firework Flash Light that illuminates the entire Harbor Water, Bridge & Pier on every explosion!
    this.fireworkLight = new THREE.PointLight('#ffdf88', 0, 48, 1.2);
    this.fireworkLight.position.set(0, 8, -9);
    this.scene.add(this.fireworkLight);
  }

  _buildSkyBackdrop() {
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(76, 56), this.mats.sky);
    sky.position.set(0, 14, -36);
    this.scene.add(sky);

    // True Sculpted Glowing Crescent Moon + Soft Warm Halo (zero dark occluding disc!)
    const moonGrp = new THREE.Group();
    moonGrp.position.set(5.2, 15.6, -32);
    const moonMesh = new THREE.Mesh(
      createCrescentMoonGeometry(1.05),
      new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false })
    );
    moonMesh.rotation.z = 0.25;
    moonGrp.add(moonMesh);

    const moonHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({
        map: this.textures.glow,
        color: '#ffe4a8',
        transparent: true,
        opacity: 0.30,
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

    // Dynamic Firework Water Reflection Pool (subtle extra ripple shimmer right under bursts!)
    for (let i = 0; i < 12; i++) {
      const rm = new THREE.MeshBasicMaterial({
        map: this.textures.glow,
        color: '#ffe488',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.4), rm);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.set(0, 0.05 + i * 0.002, -8.8);
      rMesh.visible = false;
      this.scene.add(rMesh);
      this.waterReflections.push({ mesh: rMesh, mat: rm, life: 0 });
    }
  }

  _buildSuspensionBridgeAndSkyline() {
    // 1. Sculpted 3D Illuminated Harbor Suspension Bridge (z = -18.5)
    const bridgeZ = -18.5;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.28, 1.1), this.mats.steelBridge);
    deck.position.set(0, 2.05, bridgeZ);
    this.scene.add(deck);

    // Twin Art-Deco Steel Bridge Pylon Towers (x = ±5.6)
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

    // Sweeping Catenary Main Suspension Cable + Warm Amber Bridge Fairy Lights!
    const cablePts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = THREE.MathUtils.lerp(-5.6, 5.6, u);
      const sag = Math.pow((u - 0.5) * 2, 2);
      const y = 2.45 + sag * 3.55;
      cablePts.push(new THREE.Vector3(x, y, bridgeZ));
    }
    const cableCurve = new THREE.CatmullRomCurve3(cablePts);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 32, 0.06, 6, false), this.mats.steelBridge);
    this.scene.add(cable);

    // Side wing cables
    [-1, 1].forEach((s) => {
      const wing = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 5.6, 6.0, bridgeZ),
        new THREE.Vector3(s * 10.5, 3.4, bridgeZ),
        new THREE.Vector3(s * 16.5, 2.1, bridgeZ),
      ]);
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(wing, 16, 0.055, 6, false), this.mats.steelBridge));
    });

    // Illuminated Golden Necklace Lights along Bridge Cable & Deck
    const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
    for (let i = 1; i < 16; i++) {
      const pt = cableCurve.getPoint(i / 16);
      const b = new THREE.Mesh(bulbGeo, this.mats.goldBulb);
      b.position.copy(pt);
      b.position.z += 0.14;
      this.scene.add(b);
      this.bridgeBulbs.push(b);
    }

    // 2. Sculpted Multi-Layered 3D Harbor City Skyline (z = -24 .. -28)!
    const towers = [
      { x: -13.0, w: 2.6, h: 6.2, d: 2.2, z: -25.5, spire: false },
      { x: -10.2, w: 2.2, h: 8.6, d: 2.0, z: -26.0, spire: true },
      { x: -7.8,  w: 2.4, h: 5.8, d: 2.2, z: -24.8, spire: false },
      { x: -5.0,  w: 2.1, h: 7.4, d: 2.1, z: -26.4, spire: false },
      { x: -2.6,  w: 2.3, h: 9.8, d: 2.2, z: -26.8, spire: true },
      { x: 0.2,   w: 2.6, h: 11.4, d: 2.4, z: -27.4, spire: true }, // Iconic Harbor Observation Needle!
      { x: 3.0,   w: 2.2, h: 8.2, d: 2.1, z: -26.2, spire: false },
      { x: 5.5,   w: 2.4, h: 6.8, d: 2.2, z: -25.6, spire: false },
      { x: 8.2,   w: 2.3, h: 9.1, d: 2.1, z: -26.4, spire: true },
      { x: 11.0,  w: 2.5, h: 6.4, d: 2.2, z: -25.2, spire: false },
      { x: 13.6,  w: 2.4, h: 7.2, d: 2.0, z: -26.0, spire: false },
    ];
    towers.forEach((tw, idx) => {
      const m = this.skylineMats[idx % this.skylineMats.length];
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(tw.w, tw.h, tw.d), m);
      mesh.position.set(tw.x, tw.h * 0.5 - 0.1, tw.z);
      this.scene.add(mesh);

      if (tw.spire) {
        const crown = new THREE.Mesh(new THREE.BoxGeometry(tw.w * 0.62, 0.75, tw.d * 0.62), this.mats.steelBridge);
        crown.position.set(tw.x, tw.h + 0.25, tw.z);
        this.scene.add(crown);
        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.10, 1.8, 8), this.mats.brass);
        needle.position.set(tw.x, tw.h + 1.45, tw.z);
        this.scene.add(needle);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), idx === 5 ? this.mats.rubyBeacon : this.mats.goldBulb);
        tip.position.set(tw.x, tw.h + 2.38, tw.z);
        this.scene.add(tip);
      }
    });
  }

  _buildSightseeingFerries() {
    // 2 Cute Illuminated Harbor Celebration Ferries cruising calmly across the bay!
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
    // Floating Art-Deco 3D Harbor Barge carrying the Giant Illuminated "2026" -> "2027" Marquee!
    this.bargeGroup = new THREE.Group();
    this.bargeGroup.position.set(0, 0.04, -5.8);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.48, 1.85), this.mats.bargeHull);
    hull.position.y = 0.22;
    this.bargeGroup.add(hull);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(5.76, 0.08, 1.96), this.mats.brass);
    rim.position.y = 0.44;
    this.bargeGroup.add(rim);

    // Sculpted Brass Truss Pillars supporting the Marquee Billboard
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
    // Foreground Warm Weathered Cedar Pier Deck (z = 5.0 .. 11.4, y = 1.15)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.36, 6.2), this.mats.pierWood);
    pier.position.set(0, 1.02, 8.2);
    this.scene.add(pier);

    // Brass Safety Rail & Mooring Bollards along Pier Front Edge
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

    // Dainty Warm Golden Pier Festoon Fairy Lights draped neatly along the brass railing (zero upper-sky clutter!)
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

    // ALL 3 SCULPTED GLEAMING BRASS FESTIVAL MORTAR CANNONS proudly framed side-by-side in 9:16!
    [-1.16, 0, 1.16].forEach((mx) => {
      const base = new THREE.Group();
      base.position.set(mx, 1.24, 5.58);
      base.scale.setScalar(0.76);

      // Dark Walnut Naval Carriage Base + Brass Side Wheels
      const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.86), this.mats.walnut);
      carriage.position.y = 0.14;
      base.add(carriage);
      [-0.41, 0.41].forEach((wx) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 14), this.mats.brass);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.12, 0.12);
        base.add(wheel);
      });

      // Swiveling Brass Mortar Barrel Pivot!
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.34, 0);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 1.08, 18), this.mats.brass);
      barrel.position.y = 0.48;
      pivot.add(barrel);

      // Flared ornamental brass muzzle ring
      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.036, 8, 20), this.mats.brass);
      muzzleRing.rotation.x = Math.PI / 2;
      muzzleRing.position.y = 1.01;
      pivot.add(muzzleRing);

      // Decorative dark-navy naval band around barrel belly
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.238, 0.248, 0.16, 18), this.mats.bargeHull);
      band.position.y = 0.42;
      pivot.add(band);

      // Muzzle Flash Glow Disc
      const flashMat = new THREE.MeshBasicMaterial({
        map: this.textures.glow,
        color: '#ffe888',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const flash = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), flashMat);
      flash.position.set(0, 1.08, 0);
      pivot.add(flash);

      pivot.rotation.x = -0.42;
      base.add(pivot);
      this.scene.add(base);

      this.mortars.push({
        base,
        pivot,
        barrel,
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
    // 1. High-Capacity 3D Volumetric Firework Sparks Pool (950 sparkling particles!)
    this.spPos = new Float32Array(this.maxSparks * 3);
    this.spCol = new Float32Array(this.maxSparks * 3);
    for (let i = 0; i < this.maxSparks; i++) {
      this.spPos[i * 3 + 1] = -999;
      this.sparks.push({
        active: false,
        x: 0, y: -999, z: 0,
        vx: 0, vy: 0, vz: 0,
        drag: 0.96,
        grav: 2.2,
        life: 0, maxLife: 1,
        r: 1, g: 0.9, b: 0.5,
        twinkle: Math.random() * 6.28,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.spPos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.spCol, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.spark,
      size: 0.54,
      vertexColors: true,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sparkPoints = new THREE.Points(geo, mat);
    this.sparkPoints.frustumCulled = false;
    this.sparkPoints.renderOrder = 30;
    this.scene.add(this.sparkPoints);

    // 2. 3D Expanding Firework Shockwave Rings Pool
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
    // Frame entire harbor skyline, bridge, barge marquee, all 3 mortars & expansive midnight sky on 390x844 & 360x640!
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
    // Clamp gracefully inside the open scenic sky above the harbor bridge!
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

  // ---- SPAWNING TARGETABLE 3D SKY LANTERNS, STAR CLUSTERS & 2026 ORBS ----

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
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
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
      grp.add(halo);
      radius = 2.25;
      paletteIdx = 0;
    } else if (kind === 'digit2026') {
      // Giant Glowing Final-10-Second "2" "0" "2" "6" Medallion Target (clean Z separation — ZERO z-fighting!)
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
      maxAge: kind === 'digit2026' ? 14 : (9.5 + Math.random() * 3.5),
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

  // ---- LAUNCHING 3D BRASS MORTAR ROCKETS ----

  launchRocketTo(targetPos, paletteIdx = 0, mortarIndex = null, onDetonate = null, shellType = null) {
    // Pick nearest brass mortar cannon if unspecified
    let mIdx = mortarIndex;
    if (mIdx === null) {
      let bestDist = Infinity;
      this.mortars.forEach((m, i) => {
        const d = Math.abs(m.x - targetPos.x * 0.45);
        if (d < bestDist) { bestDist = d; mIdx = i; }
      });
    }
    const mortar = this.mortars[mIdx % this.mortars.length];
    mortar.recoil = 1.0;
    mortar.aimYaw = THREE.MathUtils.clamp((targetPos.x - mortar.x) * -0.055, -0.45, 0.45);
    mortar.aimPitch = THREE.MathUtils.clamp(-0.28 - (targetPos.y - 4.0) * 0.032, -0.68, -0.22);

    const startPos = new THREE.Vector3(mortar.x, 2.08, 5.45);
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), this.mats.rocketShell);
    shell.position.copy(startPos);
    this.scene.add(shell);

    // Muzzle spark burst right at the brass barrel tip!
    this._emitSparks(startPos, 10, pal.core, 2.2, 0.35, 1.8);

    const types = ['chrysanthemum', 'willow', 'ring', 'double'];
    this.rockets.push({
      mesh: shell,
      start: startPos,
      end: targetPos.clone(),
      t: 0,
      dur: 0.36 + Math.min(0.16, targetPos.y * 0.011),
      paletteIdx: paletteIdx % SHELL_PALETTES.length,
      shellType: shellType || types[Math.floor(Math.random() * types.length)],
      onDetonate,
      trail: [],
    });
  }

  // ---- VOLUMETRIC 3D FIREWORK SHELL EXPLOSIONS ----

  _allocSpark(x, y, z, vx, vy, vz, hex, maxLife, drag = 0.955, grav = 2.0) {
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
  }

  _emitSparks(pos, count, hex, spd = 4.5, maxLife = 0.85, grav = 2.2) {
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
        grav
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
    const count = Math.round((shellType === 'willow' ? 76 : 68) * scale);

    if (shellType === 'ring') {
      // Crisp 3D Tilted Halo Ring + Core Starburst!
      const tiltX = (Math.random() - 0.5) * 0.7;
      const tiltY = (Math.random() - 0.5) * 0.7;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, tiltY, 0));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const spd = (6.2 + (i % 2) * 0.6) * scale;
        const v = new THREE.Vector3(Math.cos(a) * spd, Math.sin(a) * spd, 0).applyQuaternion(q);
        this._allocSpark(pos.x, pos.y, pos.z, v.x, v.y, v.z, i % 3 === 0 ? pal.core : pal.outer, 1.15, 0.945, 1.6);
      }
      this._emitSparks(pos, 22, pal.accent, 3.2 * scale, 0.75, 1.4);
    } else if (shellType === 'willow') {
      // Lush Golden Weeping Willow Cascading Strands!
      for (let i = 0; i < count; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const spd = (4.6 + Math.random() * 2.8) * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.sin(ph) * Math.cos(th) * spd,
          Math.cos(ph) * spd + 1.2,
          Math.sin(ph) * Math.sin(th) * spd * 0.6,
          i % 4 === 0 ? '#fffbe0' : '#ffcf58',
          1.65 + Math.random() * 0.45,
          0.952,
          3.2
        );
      }
    } else if (shellType === 'double') {
      // Dual-Color Concentric Peony!
      for (let i = 0; i < count; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const isInner = i < count * 0.36;
        const spd = (isInner ? 3.8 : 7.0) * scale * (0.88 + Math.random() * 0.24);
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.sin(ph) * Math.cos(th) * spd,
          Math.cos(ph) * spd,
          Math.sin(ph) * Math.sin(th) * spd * 0.65,
          isInner ? pal.core : (i % 2 === 0 ? pal.outer : pal.accent),
          isInner ? 0.95 : 1.35,
          0.945,
          2.1
        );
      }
    } else {
      // Classic Spherical Chrysanthemum with Fibonacci Distribution!
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const th = golden * i;
        const spd = (6.4 + Math.random() * 1.6) * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.cos(th) * r * spd,
          y * spd,
          Math.sin(th) * r * spd * 0.6,
          i % 3 === 0 ? pal.core : (i % 3 === 1 ? pal.outer : pal.accent),
          1.20 + Math.random() * 0.35,
          0.945,
          2.2
        );
      }
    }

    // Dynamic Harbor Lighting Flash + Shockwave Ring + Shimmering Water Reflection!
    this.fireworkLight.position.set(pos.x, pos.y, pos.z + 2.5);
    this.fireworkLight.color.set(pal.outer);
    this.fireworkFlash = Math.min(1.6, this.fireworkFlash + 0.95 * scale);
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
    const charSpacing = 1.82;
    const startX = -((chars.length - 1) * charSpacing) * 0.5;
    const cell = 0.27;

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
                px + (Math.random() - 0.5) * 0.03,
                py + (Math.random() - 0.5) * 0.03,
                z,
                (Math.random() - 0.5) * 0.08,
                0.08 + (Math.random() - 0.5) * 0.06,
                (Math.random() - 0.5) * 0.04,
                k === 0 ? '#fffbe2' : (ci === 3 ? '#ff7648' : '#ffd258'),
                4.2 + Math.random() * 0.6,
                0.992,
                0.05
              );
            }
          }
        }
      }
    });

    // Flanking twin celebratory golden willows placed cleanly lower/wider so "2027" shines unobstructed!
    this.explodeShell(new THREE.Vector3(-4.4, 7.6, -9.5), 0, 'willow', 1.12);
    this.explodeShell(new THREE.Vector3(4.4, 7.6, -9.5), 1, 'double', 1.12);
    this.fireworkLight.position.set(0, 10, -7);
    this.fireworkLight.color.set('#ffe484');
    this.fireworkFlash = 1.6;
    this.fovPunch = 3.4;
    this.triggerShake(0.20, 0.36);
  }

  // ---- MAIN 3D SCENE UPDATE ----

  update(dt, time, hype = 0, isMidnight = false) {
    this.hype = THREE.MathUtils.lerp(this.hype, hype, Math.min(1, dt * 4));
    this.isMidnight = isMidnight;
    this.fovPunch = THREE.MathUtils.lerp(this.fovPunch, 0, Math.min(1, dt * 6));

    // 1. Animate shimmering midnight harbor water shader & pulse skyline lights with hype / firework flashes!
    this.fireworkFlash = Math.max(0, this.fireworkFlash - dt * 2.4);
    this.fireworkLight.intensity = this.fireworkFlash * 7.5;
    this.mats.water.uniforms.uTime.value = time;
    this.mats.water.uniforms.uFlash.value = Math.min(1.2, this.fireworkFlash);
    this.mats.water.uniforms.uFlashColor.value.copy(this.fireworkLight.color);
    this.mats.water.uniforms.uFlashX.value = THREE.MathUtils.clamp(this.fireworkLight.position.x / 14 + 0.5, 0.1, 0.9);
    this.mats.water.uniforms.uHype.value = this.hype + (isMidnight ? 0.55 : 0);

    const skylineGlow = (isMidnight ? 1.15 : 0.62) + this.hype * 0.42 + this.fireworkFlash * 0.25;
    for (let i = 0; i < this.skylineMats.length; i++) {
      this.skylineMats[i].emissiveIntensity = skylineGlow;
    }

    // 2. Gentle Harbor Barge Bobbing & Sightseeing Ferries Cruising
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

    // 3. Brass Mortar Cannons Swivel & Pneumatic Recoil!
    for (let i = 0; i < this.mortars.length; i++) {
      const m = this.mortars[i];
      m.recoil = Math.max(0, m.recoil - dt * 4.2);
      m.pivot.rotation.y = THREE.MathUtils.lerp(m.pivot.rotation.y, m.aimYaw, Math.min(1, dt * 12));
      m.pivot.rotation.x = THREE.MathUtils.lerp(m.pivot.rotation.x, m.aimPitch, Math.min(1, dt * 12));
      m.barrel.position.y = 0.48 - Math.sin(m.recoil * Math.PI) * 0.22;
      m.flashMat.opacity = Math.max(0, (m.recoil - 0.35) * 1.4);
      const fs = 1.0 + (1 - m.recoil) * 0.8;
      m.flash.scale.setScalar(fs);
    }

    // 4. Update Flying Mortar Rockets & Trigger Detonations!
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

      // Emit golden smoking comet tail particles along flight path!
      if (Math.random() < 0.85) {
        const pal = SHELL_PALETTES[rk.paletteIdx];
        this._allocSpark(
          pos.x + (Math.random() - 0.5) * 0.10,
          pos.y + (Math.random() - 0.5) * 0.10,
          pos.z,
          (Math.random() - 0.5) * 0.6,
          -0.8 - Math.random() * 0.6,
          (Math.random() - 0.5) * 0.4,
          pal.core,
          0.32,
          0.92,
          1.4
        );
      }
    }

    // 5. Update Drifting 3D Sky Lanterns, Star Clusters & 2026 Orbs!
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const tg = this.targets[i];
      if (!tg.alive) {
        this.scene.remove(tg.group);
        this.targets.splice(i, 1);
        continue;
      }
      tg.age += dt;
      if (tg.age >= tg.maxAge || tg.y > 15.2) {
        this.scene.remove(tg.group);
        this.targets.splice(i, 1);
        continue;
      }
      if (tg.kind === 'digit2026') {
        tg.group.position.set(tg.x, tg.y + Math.sin(time * 2.4 + tg.phase) * 0.20, tg.z);
        tg.group.rotation.y = Math.sin(time * 1.6 + tg.phase) * 0.24;
        const pulse = 1 + Math.sin(time * 5.2 + tg.phase) * 0.08;
        tg.group.scale.setScalar(pulse);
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
        // Smooth fade-in scale
        const sc = Math.min(1, tg.age * 3.5);
        tg.group.scale.setScalar(sc);
      }
    }

    // 6. Update Shockwave Rings & Shimmering Harbor Water Reflections
    for (let i = 0; i < this.shockRings.length; i++) {
      const r = this.shockRings[i];
      if (r.life <= 0) continue;
      r.life -= dt * 2.2;
      if (r.life <= 0) { r.mesh.visible = false; continue; }
      const u = 1 - r.life;
      r.mesh.scale.setScalar(0.4 + u * r.maxScale);
      r.mat.opacity = r.life * 0.40;
    }
    for (let i = 0; i < this.waterReflections.length; i++) {
      const r = this.waterReflections[i];
      if (r.life <= 0) continue;
      r.life -= dt * 1.15;
      if (r.life <= 0) { r.mesh.visible = false; continue; }
      const u = 1 - r.life;
      r.mesh.scale.set(1.0 + u * 1.4, 1.0 + u * 0.5, 1.0);
      r.mat.opacity = r.life * 0.58;
    }

    // 7. Update Volumetric 3D Firework Sparks Physics!
    let spDirty = false;
    for (let i = 0; i < this.maxSparks; i++) {
      const sp = this.sparks[i];
      if (!sp.active) continue;
      spDirty = true;
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.active = false;
        this.spPos[i * 3 + 1] = -999;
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
      const fade = Math.pow(1 - u, 1.35);
      const twinkle = u > 0.45 ? (0.72 + 0.28 * Math.sin(time * 32 + sp.twinkle)) : 1.0;
      const lum = fade * twinkle;
      this.spPos[i * 3] = sp.x;
      this.spPos[i * 3 + 1] = sp.y;
      this.spPos[i * 3 + 2] = sp.z;
      this.spCol[i * 3] = sp.r * lum;
      this.spCol[i * 3 + 1] = sp.g * lum;
      this.spCol[i * 3 + 2] = sp.b * lum;
    }
    if (spDirty) {
      this.sparkPoints.geometry.attributes.position.needsUpdate = true;
      this.sparkPoints.geometry.attributes.color.needsUpdate = true;
    }

    // 8. Camera Motion, Gentle Harbor Sway, Rumble Shake & Dynamic FOV Punch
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
