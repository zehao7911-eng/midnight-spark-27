import * as THREE from '../vendor/three.module.min.js';

// Jewel-tone New Year's Eve Champagne Gala Firework Palettes
export const SHELL_PALETTES = [
  { name: 'gold',     core: '#fff9dc', outer: '#ffc23c', accent: '#ff7d38' },
  { name: 'rose',     core: '#ffe6f0', outer: '#ff4e88', accent: '#ffd672' },
  { name: 'sapphire', core: '#e2faff', outer: '#3ecaff', accent: '#a88cff' },
  { name: 'emerald',  core: '#e4fff0', outer: '#3ce2a2', accent: '#ffe67a' },
  { name: 'coral',    core: '#fff2de', outer: '#ff6e48', accent: '#ffea7a' },
];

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

function createStarGeometry(outerR = 0.54, innerR = 0.24) {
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
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.075);
  return geo;
}

function createLightningBoltGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.04, 0.36);
  s.lineTo(0.20, 0.36);
  s.lineTo(0.04, 0.05);
  s.lineTo(0.22, 0.05);
  s.lineTo(-0.14, -0.42);
  s.lineTo(-0.02, -0.04);
  s.lineTo(-0.20, -0.04);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false });
  geo.translate(0, 0, -0.045);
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

// Soft Volumetric Gala Searchlight Beam Shader (sweeps gracefully across midnight sky!)
function createSearchlightMaterial(hexColor = '#ffe49c') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(hexColor) },
      uIntensity: { value: 0.24 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        // vUv.y = 1 at narrow origin (bottom), 0 at wide sky end (top)
        float lengthwise = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
        float edgeSoft = sin(vUv.x * 3.14159265);
        float beam = pow(max(0.0, edgeSoft), 1.6) * lengthwise;
        gl_FragColor = vec4(uColor, beam * uIntensity);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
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
        float wave1 = sin(wx * 2.2 + wz * 5.4 + uTime * 2.5) * 0.5 + 0.5;
        float wave2 = sin(wx * 5.2 - wz * 7.8 - uTime * 2.1) * 0.5 + 0.5;
        float wave3 = sin(wz * 13.5 + sin(wx * 2.0 + uTime) * 1.8 - uTime * 2.8) * 0.5 + 0.5;
        float ripple = wave1 * 0.45 + wave2 * 0.35 + wave3 * 0.20;
        float glint = smoothstep(0.56, 0.94, ripple);

        col += vec3(0.045, 0.095, 0.20) * glint * 0.88;

        float stormFade = 1.0 - clamp(uStormDim * 0.38, 0.0, 0.38);
        float cityBands = pow(sin(wx * 1.45 + sin(wz * 2.4 + uTime * 1.6) * 0.45) * 0.5 + 0.5, 5.0);
        float cityBands2 = pow(sin(wx * 2.85 - 0.9 + sin(wz * 3.1 - uTime * 1.9) * 0.42) * 0.5 + 0.5, 6.0);
        float horizonMask = smoothstep(0.72, 0.02, distNorm);
        col += vec3(1.0, 0.72, 0.32) * (cityBands * 0.52 + cityBands2 * 0.44) * horizonMask * (0.30 + glint * 1.38) * (0.88 + uHype * 0.50) * stormFade;

        float bargeDist = length(vec2(wx * 0.42, (wz + 3.6) * 0.50));
        float bargeRefl = exp(-bargeDist * bargeDist * 1.05) * (0.30 + glint * 0.95);
        col += vec3(1.0, 0.78, 0.36) * bargeRefl * 0.58;

        float fx = (uFlashX - 0.5) * 14.0;
        float fDist = length(vec2((wx - fx) * 0.25, (wz + 9.2) * 0.17));
        float fRefl = exp(-fDist * fDist * 0.95) * uFlash * (0.28 + glint * 1.28);
        col += uFlashColor * fRefl * 0.98;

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
    this.scene.fog = new THREE.FogExp2('#0e1838', 0.010);
    this.scene.environment = textures.envMap;

    this.baseFov = 48;
    this.camera = new THREE.PerspectiveCamera(this.baseFov, 390 / 844, 0.1, 120);
    this.baseCamPos = new THREE.Vector3(0, 3.60, 12.1);
    this.baseLookAt = new THREE.Vector3(0, 4.45, -10.0);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    // Dynamic Cinematography Offsets
    this.camOffset = new THREE.Vector3(0, 0, 0);
    this.camTargetOffset = new THREE.Vector3(0, 0, 0);
    this.camRoll = 0;
    this.camTargetRoll = 0;
    this.camKickZ = 0;
    this.camLiftY = 0;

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

    // Celebratory Barge Animations
    this.bargeFlipSpin = 0;
    this.bargeFountainTimer = 0;

    // Entities
    this.mortars = [];
    this.rockets = [];
    this.targets = [];
    this.dyingTargets = []; // Expressive puff-inflate / dizzy-spin animated exits!
    this.ferries = [];
    this.searchlights = [];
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

    // Volumetric 3D Firework Sparks + Velocity Motion-Streak Ribbons!
    this.maxSparks = 1400;
    this.sparks = [];
    this.sparkCursor = 0;

    // 3D Tumbling Metallic Foil Confetti Pool (180 fluttering 3D foil ribbons!)
    this.maxConfetti = 180;
    this.confetti = [];
    this.confettiCursor = 0;
    this._dummy = new THREE.Object3D();

    this._initMaterials();
    this._initLighting();
    this._buildSkyBackdrop();
    this._buildHarborWater();
    this._buildGalaSearchlights();
    this._buildSuspensionBridgeAndSkyline();
    this._buildCrystalBallDropTower();
    this._buildHarborFerrisWheel();
    this._buildSightseeingFerries();
    this._buildMarqueeBarge();
    this._buildWaterfrontPierAndMortars();
    this._buildParticleSystems();
    this._buildConfettiSystem();
  }

  _initMaterials() {
    const t = this.textures;
    this.mats = {
      sky: new THREE.MeshBasicMaterial({ map: t.skyBackdrop, depthWrite: false, fog: false }),
      water: createHarborWaterMaterial(),
      pierWood: new THREE.MeshStandardMaterial({ map: t.pierWood, roughness: 0.72, metalness: 0.04 }),
      walnut: new THREE.MeshStandardMaterial({ color: '#382014', roughness: 0.54, metalness: 0.08 }),
      brass: new THREE.MeshPhysicalMaterial({
        color: '#f5c962', roughness: 0.20, metalness: 0.95, clearcoat: 0.62,
      }),
      steelBridge: new THREE.MeshStandardMaterial({ color: '#223352', roughness: 0.42, metalness: 0.72 }),
      goldBulb: new THREE.MeshBasicMaterial({ color: '#ffec9c' }),
      rubyBeacon: new THREE.MeshBasicMaterial({ color: '#ff4852' }),
      bargeHull: new THREE.MeshStandardMaterial({ color: '#182840', roughness: 0.52, metalness: 0.30 }),
      marquee: new THREE.MeshStandardMaterial({
        map: t.marquee.tex, emissiveMap: t.marquee.tex, emissive: '#ffeed2', emissiveIntensity: 0.85, roughness: 0.30,
      }),
      wishGold: new THREE.MeshPhysicalMaterial({
        color: '#fff08e', emissive: '#ffba28', emissiveIntensity: 1.0, roughness: 0.14, metalness: 0.90, clearcoat: 0.9,
      }),
      wishRose: new THREE.MeshPhysicalMaterial({
        color: '#ffd4e6', emissive: '#ff4a86', emissiveIntensity: 1.0, roughness: 0.16, metalness: 0.82, clearcoat: 0.9,
      }),
      wishSky: new THREE.MeshPhysicalMaterial({
        color: '#d8faff', emissive: '#34c4ff', emissiveIntensity: 1.0, roughness: 0.16, metalness: 0.82, clearcoat: 0.9,
      }),
      wishLinked: new THREE.MeshBasicMaterial({ color: '#fffef0' }),

      // Expressive Grumpy 2026 Storm Cloud Materials!
      stormCloudBody: new THREE.MeshStandardMaterial({
        color: '#34265c', emissive: '#563096', emissiveIntensity: 0.68, roughness: 0.85, metalness: 0.06,
      }),
      stormCloudTrim: new THREE.MeshStandardMaterial({
        color: '#20163d', emissive: '#381e6a', emissiveIntensity: 0.58, roughness: 0.90,
      }),
      stormEyeGlow: new THREE.MeshBasicMaterial({ color: '#ffe44c' }),
      stormBrow: new THREE.MeshBasicMaterial({ color: '#140c26' }),
      stormBolt: new THREE.MeshBasicMaterial({ color: '#ffea54' }),
      stormRing: new THREE.MeshBasicMaterial({
        color: '#b474ff', transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false,
      }),

      crystalCore: new THREE.MeshPhysicalMaterial({
        color: '#fff6d0', emissive: '#ffb838', emissiveIntensity: 0.72, roughness: 0.08, metalness: 0.25, clearcoat: 1.0, flatShading: true,
      }),
      crystalCage: new THREE.MeshBasicMaterial({
        color: '#ffe89c', wireframe: true, transparent: true, opacity: 0.55,
      }),
      cometCore: new THREE.MeshBasicMaterial({ color: '#fffce2' }),
      digitOrb: new THREE.MeshPhysicalMaterial({
        color: '#ffe078', emissive: '#ff8a28', emissiveIntensity: 1.08, roughness: 0.16, metalness: 0.82, clearcoat: 1.0,
      }),
      rocketShell: new THREE.MeshBasicMaterial({ color: '#fff8d4' }),
      ferryHull: new THREE.MeshStandardMaterial({ color: '#f2eadc', roughness: 0.42 }),
      ferryStripe: new THREE.MeshStandardMaterial({ color: '#c82636', roughness: 0.48 }),
      ferryCabin: new THREE.MeshBasicMaterial({ color: '#ffdf88' }),
    };

    [t.buildingA, t.buildingB, t.buildingC].forEach((bTex) => {
      this.skylineMats.push(new THREE.MeshStandardMaterial({
        map: bTex, emissiveMap: bTex, emissive: '#ffdc9c', emissiveIntensity: 0.68, roughness: 0.72,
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

    // Sculpted Glowing Crescent Moon perched high upper-left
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
        map: this.textures.glow, color: '#ffe4a8', transparent: true, opacity: 0.28,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      })
    );
    moonHalo.position.z = -0.2;
    moonGrp.add(moonHalo);
    this.scene.add(moonGrp);
  }

  _buildGalaSearchlights() {
    // 4 SWEEPING VOLUMETRIC 3D GALA SPOTLIGHT BEAMS BEHIND THE HARBOR SKYLINE!
    const beamGeo = new THREE.PlaneGeometry(4.6, 26);
    beamGeo.translate(0, 13, 0); // Pivot cleanly at base!
    const configs = [
      { x: -7.5, y: 1.5, z: -29.0, col: '#ffe28e', phase: 0.0, spd: 0.72, amp: 0.48, baseRot: -0.22 },
      { x: -2.8, y: 2.2, z: -29.5, col: '#7ed8ff', phase: 1.9, spd: 0.85, amp: 0.44, baseRot: -0.08 },
      { x:  2.8, y: 2.2, z: -29.5, col: '#ff8cc2', phase: 3.4, spd: 0.80, amp: 0.44, baseRot:  0.08 },
      { x:  7.5, y: 1.5, z: -29.0, col: '#ffe28e', phase: 5.1, spd: 0.70, amp: 0.48, baseRot:  0.22 },
    ];
    configs.forEach((cfg) => {
      const mat = createSearchlightMaterial(cfg.col);
      const mesh = new THREE.Mesh(beamGeo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      this.scene.add(mesh);
      this.searchlights.push({ mesh, mat, ...cfg });
    });
  }

  _buildHarborWater() {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 44), this.mats.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0, -10);
    this.scene.add(water);

    for (let i = 0; i < 12; i++) {
      const rm = new THREE.MeshBasicMaterial({
        map: this.textures.glow, color: '#ffe488', transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false,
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

    const towers = [
      { x: -13.0, w: 2.6, h: 6.2, d: 2.2, z: -25.5, tier: false, spire: false },
      { x: -10.2, w: 2.2, h: 8.6, d: 2.0, z: -26.0, tier: true,  spire: true },
      { x: -7.8,  w: 2.4, h: 5.8, d: 2.2, z: -24.8, tier: false, spire: false },
      { x: -4.8,  w: 2.1, h: 7.4, d: 2.1, z: -26.4, tier: true,  spire: false },
      { x: -2.6,  w: 2.3, h: 9.2, d: 2.2, z: -26.8, tier: true,  spire: true },
      { x:  0.0,  w: 2.9, h: 7.8, d: 2.5, z: -25.2, tier: true,  spire: false },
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
    this.ballTowerZ = -24.0;
    this.ballTopY = 13.8;
    this.ballBotY = 8.4;

    const tower = new THREE.Group();
    tower.position.set(0, 0, this.ballTowerZ);
    this.scene.add(tower);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.05, 0.55, 12), this.mats.brass);
    pedestal.position.y = 7.85;
    tower.add(pedestal);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 6.8, 10), this.mats.brass);
    mast.position.y = 11.4;
    tower.add(mast);

    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), this.mats.goldBulb);
    finial.position.y = 14.95;
    tower.add(finial);

    for (let i = 0; i < 10; i++) {
      const ry = THREE.MathUtils.lerp(this.ballBotY, this.ballTopY, i / 9);
      const rm = new THREE.MeshBasicMaterial({ color: '#3b4e7c' });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 6, 18), rm);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      tower.add(ring);
      this.spireRings.push({ mesh: ring, mat: rm, y: ry });
    }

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
      map: this.textures.glow, color: '#ffd86b', transparent: true, opacity: 0.48,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.crystalHalo = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), this.crystalHaloMat);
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
    const podGeo = new THREE.SphereGeometry(0.15, 10, 8);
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
      { x: -6.2, z: -11.8, dir: 1, spd: 0.45 },
      { x: 6.6,  z: -14.2, dir: -1, spd: 0.36 },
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

    // Twin Brass Pyro-Fountain Nozzles mounted on left & right barge deck corners!
    [-2.55, 2.55].forEach((fx) => {
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.42, 10), this.mats.brass);
      jet.position.set(fx, 0.64, 0.18);
      this.bargeGroup.add(jet);
    });

    [-2.0, 2.0].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.35, 10), this.mats.brass);
      post.position.set(px, 0.92, 0);
      this.bargeGroup.add(post);
    });

    // Dedicated Pivot Group so the 2026 -> 2027 Marquee physically does a 360° 3D CELEBRATION FLIP at Midnight!
    this.bargeBoardPivot = new THREE.Group();
    this.bargeBoardPivot.position.set(0, 1.72, 0);
    this.bargeGroup.add(this.bargeBoardPivot);

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(4.95, 1.92, 0.26), this.mats.walnut);
    boardFrame.position.z = -0.05;
    this.bargeBoardPivot.add(boardFrame);

    const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(4.78, 1.78), this.mats.marquee);
    boardFace.position.z = 0.09;
    this.bargeBoardPivot.add(boardFace);

    this.scene.add(this.bargeGroup);
  }

  // Shoot dazzling golden champagne spark fountains from BOTH sides of the Harbor Barge!
  triggerBargeFountains(duration = 1.2) {
    this.bargeFountainTimer = Math.max(this.bargeFountainTimer, duration);
  }

  // Trigger dramatic 360° 3D Flip Animation on the 2026 -> 2027 Barge Marquee!
  triggerBargeFlip() {
    this.bargeFlipSpin = Math.PI * 2;
    this.triggerBargeFountains(4.5);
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
        map: this.textures.glow, color: '#ffe888', transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const flash = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), flashMat);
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

  // Live Finger-Tracking! All 3 Brass Mortars excitedly swivel to aim at your dragging sparkler!
  aimMortarsAt(worldPos) {
    if (!worldPos) return;
    for (let i = 0; i < this.mortars.length; i++) {
      const m = this.mortars[i];
      m.aimYaw = THREE.MathUtils.clamp((worldPos.x - m.x) * -0.065, -0.52, 0.52);
      m.aimPitch = THREE.MathUtils.clamp(-0.26 - (worldPos.y - 4.0) * 0.034, -0.72, -0.20);
    }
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
        active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0,
        drag: 0.95, grav: 2.2, streak: 0.14, life: 0, maxLife: 1,
        r: 1, g: 0.9, b: 0.5, twinkle: Math.random() * 6.28,
      });
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(this.spPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(this.spCol, 3));
    const pMat = new THREE.PointsMaterial({
      map: this.textures.spark, size: 0.54, vertexColors: true,
      transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.sparkPoints = new THREE.Points(pGeo, pMat);
    this.sparkPoints.frustumCulled = false;
    this.sparkPoints.renderOrder = 31;
    this.scene.add(this.sparkPoints);

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(this.lnPos, 3));
    lGeo.setAttribute('color', new THREE.BufferAttribute(this.lnCol, 3));
    const lMat = new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.90,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.sparkLines = new THREE.LineSegments(lGeo, lMat);
    this.sparkLines.frustumCulled = false;
    this.sparkLines.renderOrder = 30;
    this.scene.add(this.sparkLines);

    for (let i = 0; i < 16; i++) {
      const rm = new THREE.MeshBasicMaterial({
        color: '#ffe688', transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.50, 0.56, 36), rm);
      ring.visible = false;
      this.scene.add(ring);
      this.shockRings.push({ mesh: ring, mat: rm, life: 0, maxScale: 4.0 });
    }
  }

  // REAL 3D TUMBLING METALLIC FOIL CONFETTI ENGINE (180 shimmering ribbons fluttering in 3D!)
  _buildConfettiSystem() {
    const geo = new THREE.PlaneGeometry(0.22, 0.11);
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    this.confettiMesh = new THREE.InstancedMesh(geo, mat, this.maxConfetti);
    this.confettiMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.confettiMesh.frustumCulled = false;
    this.confettiMesh.renderOrder = 29;

    const palette = ['#ffe478', '#ff5894', '#48d6ff', '#48f0ae', '#fff8d4', '#ff9848'];
    const c = new THREE.Color();
    for (let i = 0; i < this.maxConfetti; i++) {
      c.set(palette[i % palette.length]);
      this.confettiMesh.setColorAt(i, c);
      this._dummy.position.set(0, -999, 0);
      this._dummy.scale.setScalar(0.001);
      this._dummy.updateMatrix();
      this.confettiMesh.setMatrixAt(i, this._dummy.matrix);
      this.confetti.push({
        active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0,
        life: 0, maxLife: 2.5, wobblePhase: Math.random() * 6.28,
      });
    }
    this.confettiMesh.instanceMatrix.needsUpdate = true;
    if (this.confettiMesh.instanceColor) this.confettiMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.confettiMesh);
  }

  spawnConfettiBurst(pos, count = 28, spread = 5.5) {
    for (let i = 0; i < count; i++) {
      const cf = this.confetti[this.confettiCursor];
      this.confettiCursor = (this.confettiCursor + 1) % this.maxConfetti;
      const a = Math.random() * Math.PI * 2;
      const spd = spread * (0.35 + Math.random() * 0.75);
      cf.active = true;
      cf.x = pos.x + (Math.random() - 0.5) * 0.4;
      cf.y = pos.y + (Math.random() - 0.5) * 0.4;
      cf.z = pos.z + (Math.random() - 0.5) * 2.5;
      cf.vx = Math.cos(a) * spd;
      cf.vy = Math.sin(a) * spd * 0.8 + 2.2 + Math.random() * 2.0;
      cf.vz = (Math.random() - 0.3) * 3.2;
      cf.rx = Math.random() * 6.28;
      cf.ry = Math.random() * 6.28;
      cf.rz = Math.random() * 6.28;
      cf.vrx = (Math.random() - 0.5) * 14;
      cf.vry = (Math.random() - 0.5) * 14;
      cf.vrz = (Math.random() - 0.5) * 10;
      cf.life = 0;
      cf.maxLife = 2.4 + Math.random() * 1.4;
    }
  }

  // ---- COORDINATE PROJECTION & CAMERA CINEMATOGRAPHY ----

  updateCameraAspect(aspect) {
    this.camera.aspect = aspect;
    const zoom = THREE.MathUtils.clamp(1.16 - (aspect - 0.46) * 0.72, 0.90, 1.18);
    this.baseCamPos.set(0, 3.60 * zoom, 12.1 * zoom);
    this.baseLookAt.set(0, 4.45, -10.0);
    this.camera.updateProjectionMatrix();
  }

  triggerCameraAccent({ roll = 0, kickZ = 0, liftY = 0, fov = 0 } = {}) {
    this.camTargetRoll = THREE.MathUtils.clamp(roll, -0.055, 0.055);
    this.camKickZ = Math.max(this.camKickZ, kickZ);
    this.camLiftY = Math.max(this.camLiftY, liftY);
    if (fov) this.fovPunch = Math.max(this.fovPunch, fov);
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

  // ---- SPAWNING EXPRESSIVE 3D WISH STARS, GRUMPY CLOUDS, COMETS & 2026 LOCKS ----

  spawnTarget(kind = 'wish', opts = {}) {
    const grp = new THREE.Group();
    const x = opts.x ?? (Math.random() - 0.5) * 8.4;
    const y = opts.y ?? (5.2 + Math.random() * 6.2);
    const z = -9.5;
    let radius = 1.65;
    let paletteIdx = opts.paletteIdx ?? Math.floor(Math.random() * 3);
    let starMesh = null;
    let orbitRing = null;
    let boltMesh = null;
    let eyesGroup = null;

    if (kind === 'wish') {
      const wMats = [this.mats.wishGold, this.mats.wishRose, this.mats.wishSky];
      const mat = wMats[paletteIdx % 3];
      starMesh = new THREE.Mesh(this.geoStar, mat);
      grp.add(starMesh);

      orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.045, 8, 28), this.mats.brass);
      orbitRing.rotation.x = 0.45;
      grp.add(orbitRing);

      // Orbiting tiny diamond satellite around every Wish Star for lively continuous motion!
      const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), this.mats.cometCore);
      sat.position.set(0.80, 0, 0);
      orbitRing.add(sat);

      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(3.0, 3.0),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow, color: SHELL_PALETTES[paletteIdx % 3].outer,
          transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      halo.position.z = -0.2;
      grp.add(halo);
      radius = 1.42;
    } else if (kind === 'cloud') {
      // HILARIOUS EXPRESSIVE 3D GRUMPY STORM CLOUD WITH GLOWING ANGRY EYES & CRACKLING LIGHTNING!
      const puffs = [
        { x: 0.00, y: 0.14, z: 0.00, s: 1.08, dark: false },
        { x: -0.48, y: -0.02, z: 0.05, s: 0.85, dark: false },
        { x: 0.48, y: -0.02, z: 0.04, s: 0.85, dark: false },
        { x: -0.24, y: 0.38, z: -0.06, s: 0.74, dark: true },
        { x: 0.25, y: 0.34, z: -0.05, s: 0.72, dark: true },
      ];
      puffs.forEach((pf) => {
        const m = new THREE.Mesh(this.geoCloudPuff, pf.dark ? this.mats.stormCloudTrim : this.mats.stormCloudBody);
        m.position.set(pf.x, pf.y, pf.z);
        m.scale.set(pf.s * 1.12, pf.s * 0.88, pf.s * 0.85);
        grp.add(m);
      });

      // Glowing Expressive Grumpy Eyes + Furrowed V-Eyebrows (Instant Visual Storytelling — Zero Text Needed!)
      eyesGroup = new THREE.Group();
      eyesGroup.position.set(0, 0.10, 0.44);
      [-0.22, 0.22].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), this.mats.stormEyeGlow);
        eye.position.set(ex, 0, 0);
        eye.scale.set(1.0, 1.15, 0.45);
        eyesGroup.add(eye);

        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.075, 0.08), this.mats.stormBrow);
        brow.position.set(ex, 0.12, 0.04);
        brow.rotation.z = ex < 0 ? -0.36 : 0.36; // Classic angry > < brow angle!
        eyesGroup.add(brow);
      });
      grp.add(eyesGroup);

      // Crackling Golden-Yellow 3D Lightning Bolt dangling underneath!
      boltMesh = new THREE.Mesh(this.geoBolt, this.mats.stormBolt);
      boltMesh.position.set(0.02, -0.56, 0.18);
      grp.add(boltMesh);

      const aura = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.5),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow, color: '#a864ff', transparent: true, opacity: 0.46,
          blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      aura.position.z = -0.28;
      grp.add(aura);

      const warnRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.03, 28), this.mats.stormRing);
      warnRing.position.z = -0.14;
      grp.add(warnRing);

      radius = 1.32;
      paletteIdx = 2;
    } else if (kind === 'comet') {
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 1), this.mats.cometCore);
      grp.add(core);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 8, 24), this.mats.wishGold);
      grp.add(ring);
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 3.4),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow, color: '#ffda66', transparent: true, opacity: 0.78,
          blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      halo.position.z = -0.2;
      grp.add(halo);
      radius = 1.58;
      paletteIdx = 0;
    } else if (kind === 'digit2026') {
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(3.1, 3.1),
        new THREE.MeshBasicMaterial({
          map: this.textures.glow, color: '#ffbe48', transparent: true, opacity: 0.62,
          blending: THREE.AdditiveBlending, depthWrite: false,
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

      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.088, 12, 32), this.mats.digitOrb);
      ringOuter.position.z = 0.04;
      grp.add(ringOuter);

      radius = 1.52;
      paletteIdx = 0;
    }

    grp.position.set(x, y, z);
    this.scene.add(grp);

    const target = {
      id: Math.random().toString(36).slice(2),
      kind,
      group: grp,
      starMesh,
      orbitRing,
      boltMesh,
      eyesGroup,
      baseStarMat: starMesh ? starMesh.material : null,
      x, y, z,
      vx: opts.vx ?? ((Math.random() - 0.5) * (kind === 'cloud' ? 0.58 : 0.44)),
      vy: opts.vy ?? (kind === 'digit2026' ? 0 : (kind === 'cloud' ? (Math.random() - 0.5) * 0.16 : 0.14 + Math.random() * 0.16)),
      radius,
      paletteIdx,
      digit: opts.digit || '',
      digitIdx: opts.digitIdx ?? 0,
      linked: false,
      targeted: false,
      age: 0,
      maxAge: kind === 'digit2026' ? 14 : (kind === 'comet' ? 5.8 : (kind === 'cloud' ? 15.0 : 13.5)),
      alive: true,
      phase: Math.random() * 6.28,
    };
    this.targets.push(target);
    return target;
  }

  // Trigger hilarious animated exit on a blasted or lasso-purified Storm Cloud (inflate-pop OR dizzy golden vortex spin!)
  playTargetExitAnimation(tg, mode = 'pop', onComplete = null) {
    if (!tg) return;
    tg.alive = false;
    // Remove from active targets list immediately so it can't be hit twice, keep group in scene for animated exit!
    const idx = this.targets.indexOf(tg);
    if (idx !== -1) this.targets.splice(idx, 1);

    this.dyingTargets.push({
      group: tg.group,
      mode, // 'pop' (pufferfish inflate!) | 'vortex' (dizzy spinning golden tornado!)
      t: 0,
      dur: mode === 'vortex' ? 0.34 : 0.16,
      onComplete,
    });
  }

  setTargetLinked(tg, linked) {
    if (!tg || !tg.alive) return;
    tg.linked = linked;
    if (tg.starMesh && tg.baseStarMat) {
      tg.starMesh.material = linked ? this.mats.wishLinked : tg.baseStarMat;
    }
  }

  clearAllTargets() {
    for (let i = 0; i < this.targets.length; i++) this.scene.remove(this.targets[i].group);
    this.targets.length = 0;
    for (let i = 0; i < this.dyingTargets.length; i++) this.scene.remove(this.dyingTargets[i].group);
    this.dyingTargets.length = 0;
  }

  // ---- LAUNCHING 3D BRASS MORTAR ROCKETS WITH SPIRAL HELIX MOTION! ----

  launchRocketTo(targetPos, paletteIdx = 0, mortarIndex = null, onDetonate = null, shellType = null, speedMul = 1.0) {
    const mIdx = mortarIndex !== null ? mortarIndex : this.getNearestMortarIndex(targetPos.x);
    const mortar = this.mortars[mIdx % this.mortars.length];
    mortar.recoil = 1.0;
    mortar.aimYaw = THREE.MathUtils.clamp((targetPos.x - mortar.x) * -0.055, -0.45, 0.45);
    mortar.aimPitch = THREE.MathUtils.clamp(-0.28 - (targetPos.y - 4.0) * 0.032, -0.68, -0.22);

    const startPos = new THREE.Vector3(mortar.x, 2.08, 5.45);
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), this.mats.rocketShell);
    shell.position.copy(startPos);
    this.scene.add(shell);

    this._emitSparks(startPos, 15, pal.core, 3.0, 0.40, 1.8, 0.12);

    const types = ['chrysanthemum', 'willow', 'ring', 'double', 'heart'];
    const baseDur = (0.34 + Math.min(0.16, targetPos.y * 0.011)) / Math.max(0.5, speedMul);
    const rk = {
      mesh: shell,
      start: startPos,
      end: targetPos.clone(),
      t: 0,
      dur: baseDur,
      helixSign: Math.random() < 0.5 ? 1 : -1,
      paletteIdx: paletteIdx % SHELL_PALETTES.length,
      shellType: shellType || types[Math.floor(Math.random() * types.length)],
      onDetonate,
      detonated: false,
    };
    this.rockets.push(rk);
    return rk;
  }

  emitSparklerPoint(worldPos, paletteIdx = 0) {
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.4;
      this._allocSpark(
        worldPos.x, worldPos.y, worldPos.z,
        Math.cos(a) * spd, Math.sin(a) * spd + 0.7, (Math.random() - 0.5) * 0.6,
        i === 0 ? '#ffffff' : pal.outer,
        0.38 + Math.random() * 0.20,
        0.92, 2.8, 0.11
      );
    }
  }

  // ---- VOLUMETRIC 3D FIREWORKS, MULTI-STAGE BLOOMS & SKY-ART RIBBONS ----

  _allocSpark(x, y, z, vx, vy, vz, hex, maxLife, drag = 0.955, grav = 2.0, streak = 0.15) {
    const sp = this.sparks[this.sparkCursor];
    this.sparkCursor = (this.sparkCursor + 1) % this.maxSparks;
    const c = new THREE.Color(hex);
    sp.active = true;
    sp.x = x; sp.y = y; sp.z = z;
    sp.vx = vx; sp.vy = vy; sp.vz = vz;
    sp.r = c.r; sp.g = c.g; sp.b = c.b;
    sp.life = 0; sp.maxLife = maxLife;
    sp.drag = drag; sp.grav = grav; sp.streak = streak;
  }

  _emitSparks(pos, count, hex, spd = 4.5, maxLife = 0.85, grav = 2.2, streak = 0.14) {
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const s = spd * (0.4 + Math.random() * 0.7);
      this._allocSpark(
        pos.x, pos.y, pos.z,
        Math.sin(ph) * Math.cos(th) * s, Math.cos(ph) * s, Math.sin(ph) * Math.sin(th) * s,
        hex, maxLife * (0.7 + Math.random() * 0.5), 0.94, grav, streak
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

  // Emit a dazzling local burst along one sampled node of a player's drawn Sky-Art path!
  emitPathNodeSpark(worldPos, paletteIdx = 0) {
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.4 + Math.random() * 2.2;
      this._allocSpark(
        worldPos.x, worldPos.y, worldPos.z,
        Math.cos(a) * spd, Math.sin(a) * spd + 0.35, (Math.random() - 0.5) * 0.6,
        k % 2 === 0 ? pal.core : (k % 3 === 0 ? pal.accent : pal.outer),
        1.55 + Math.random() * 0.45,
        0.955, 0.72, 0.16
      );
    }
    this.fireworkLight.position.set(worldPos.x, worldPos.y, -7.0);
    this.fireworkLight.color.set(pal.outer);
    this.fireworkFlash = Math.min(1.6, this.fireworkFlash + 0.26);
  }

  explodeDrawnPath(worldPoints, paletteIdx = 0, isConstellation = true) {
    if (!worldPoints || worldPoints.length < 2) return;
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const samples = isConstellation ? 60 : 80;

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
      sumX += px; sumY += py;

      for (let k = 0; k < 2; k++) {
        const ang = Math.random() * Math.PI * 2;
        const drift = k === 0 ? 0.32 : 1.25;
        this._allocSpark(
          px + (Math.random() - 0.5) * 0.08,
          py + (Math.random() - 0.5) * 0.08,
          -9.5,
          Math.cos(ang) * drift, Math.sin(ang) * drift + 0.25, (Math.random() - 0.5) * 0.4,
          k === 0 ? pal.core : (s % 2 === 0 ? pal.outer : pal.accent),
          (isConstellation ? 1.95 : 2.35) + Math.random() * 0.45,
          0.96, 0.38, 0.13
        );
      }
    }

    const cx = sumX / samples;
    const cy = sumY / samples;
    const center = new THREE.Vector3(cx, cy, -9.5);
    this.fireworkLight.position.set(cx, cy, -7.0);
    this.fireworkLight.color.set(pal.outer);
    this.fireworkFlash = Math.min(1.65, this.fireworkFlash + 0.95);
    this._spawnShockRing(center, pal.outer, 4.8);
    this._spawnWaterReflection(cx, pal.outer);
    this.spawnConfettiBurst(center, 18, 4.5);
    this.triggerShake(0.11, 0.20);
  }

  triggerCrystalPurifyWave() {
    const ballPos = new THREE.Vector3(0, 9.2, -9.5);
    this._spawnShockRing(ballPos, '#fff09c', 13.5);
    this._spawnShockRing(ballPos, '#ff78a8', 9.8);
    this._spawnShockRing(ballPos, '#54d8ff', 6.8);
    this._emitSparks(ballPos, 56, '#fff7c4', 9.2, 1.45, 1.1, 0.24);
    this.spawnConfettiBurst(ballPos, 48, 7.2);
    this.triggerBargeFountains(2.6);
    this.fireworkLight.position.set(0, 10, -7);
    this.fireworkLight.color.set('#ffe478');
    this.fireworkFlash = 1.85;
    this.triggerCameraAccent({ liftY: 0.45, kickZ: -0.75, fov: 4.2 });
    this.triggerShake(0.24, 0.38);
  }

  explodeShell(pos, paletteIdx = 0, shellType = 'chrysanthemum', scale = 1.0) {
    const pal = SHELL_PALETTES[paletteIdx % SHELL_PALETTES.length];
    const count = Math.round((shellType === 'willow' ? 92 : 80) * scale);

    if (shellType === 'heart') {
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const spd = 0.44 * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          hx * spd, hy * spd, (Math.random() - 0.5) * 1.2,
          i % 3 === 0 ? pal.core : pal.outer,
          1.45 + Math.random() * 0.3, 0.946, 1.45, 0.20
        );
      }
      this._emitSparks(pos, 20, pal.accent, 3.0 * scale, 0.90, 1.4, 0.15);
    } else if (shellType === 'ring') {
      const tiltX = (Math.random() - 0.5) * 0.65;
      const tiltY = (Math.random() - 0.5) * 0.65;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, tiltY, 0));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const spd = (6.8 + (i % 2) * 0.7) * scale;
        const v = new THREE.Vector3(Math.cos(a) * spd, Math.sin(a) * spd, 0).applyQuaternion(q);
        this._allocSpark(pos.x, pos.y, pos.z, v.x, v.y, v.z, i % 3 === 0 ? pal.core : pal.outer, 1.28, 0.945, 1.45, 0.22);
      }
      this._emitSparks(pos, 24, pal.accent, 3.4 * scale, 0.85, 1.4, 0.16);
    } else if (shellType === 'willow') {
      for (let i = 0; i < count; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const spd = (5.0 + Math.random() * 3.2) * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.sin(ph) * Math.cos(th) * spd,
          Math.cos(ph) * spd + 1.4,
          Math.sin(ph) * Math.sin(th) * spd * 0.55,
          i % 4 === 0 ? '#fffbe4' : '#ffcf54',
          1.88 + Math.random() * 0.45, 0.954, 3.0, 0.28
        );
      }
    } else if (shellType === 'double') {
      for (let i = 0; i < count; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const isInner = i < count * 0.36;
        const spd = (isInner ? 4.2 : 7.8) * scale * (0.88 + Math.random() * 0.24);
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.sin(ph) * Math.cos(th) * spd, Math.cos(ph) * spd, Math.sin(ph) * Math.sin(th) * spd * 0.60,
          isInner ? pal.core : (i % 2 === 0 ? pal.outer : pal.accent),
          isInner ? 1.05 : 1.50, 0.945, 2.0, isInner ? 0.15 : 0.24
        );
      }
    } else {
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const th = golden * i;
        const spd = (7.0 + Math.random() * 1.7) * scale;
        this._allocSpark(
          pos.x, pos.y, pos.z,
          Math.cos(th) * r * spd, y * spd, Math.sin(th) * r * spd * 0.55,
          i % 3 === 0 ? pal.core : (i % 3 === 1 ? pal.outer : pal.accent),
          1.34 + Math.random() * 0.35, 0.945, 2.0, 0.24
        );
      }
    }

    this.fireworkLight.position.set(pos.x, pos.y, pos.z + 2.5);
    this.fireworkLight.color.set(pal.outer);
    this.fireworkFlash = Math.min(1.75, this.fireworkFlash + 1.02 * scale);
    this._spawnShockRing(pos, pal.outer, 4.6 * scale);
    this._spawnWaterReflection(pos.x, pal.outer);
    this.triggerShake(0.11 * scale, 0.20);
    if (scale >= 1.2) {
      this.spawnConfettiBurst(pos, Math.round(18 * scale), 5.2);
      this.triggerCameraAccent({ roll: THREE.MathUtils.clamp(-pos.x * 0.006, -0.032, 0.032), fov: 2.8 });
    }
  }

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
                5.0 + Math.random() * 0.6,
                0.992, 0.04, 0.02
              );
            }
          }
        }
      }
    });

    this.explodeShell(new THREE.Vector3(-4.3, 7.6, -9.5), 0, 'willow', 1.18);
    this.explodeShell(new THREE.Vector3(4.3, 7.6, -9.5), 1, 'heart', 1.15);
    this.spawnConfettiBurst(new THREE.Vector3(0, 11.2, -7.0), 42, 6.8);
    this.fireworkLight.position.set(0, 10, -7);
    this.fireworkLight.color.set('#ffe484');
    this.fireworkFlash = 1.75;
    this.triggerCameraAccent({ liftY: 0.45, fov: 3.8 });
    this.triggerShake(0.22, 0.36);
  }

  // ---- MAIN 3D SCENE UPDATE (ALL LIVING ANIMATIONS!) ----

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
    this.fovPunch = THREE.MathUtils.lerp(this.fovPunch, 0, Math.min(1, dt * 5.5));

    // 1. Water shader & Skyline Glow
    this.fireworkFlash = Math.max(0, this.fireworkFlash - dt * 2.3);
    this.fireworkLight.intensity = this.fireworkFlash * 8.2;
    this.mats.water.uniforms.uTime.value = time;
    this.mats.water.uniforms.uFlash.value = Math.min(1.25, this.fireworkFlash);
    this.mats.water.uniforms.uFlashColor.value.copy(this.fireworkLight.color);
    this.mats.water.uniforms.uFlashX.value = THREE.MathUtils.clamp(this.fireworkLight.position.x / 14 + 0.5, 0.1, 0.9);
    this.mats.water.uniforms.uHype.value = this.hype + (isMidnight ? 0.58 : 0);
    this.mats.water.uniforms.uStormDim.value = this.stormDim;

    const skylineGlow = Math.max(0.30, ((isMidnight ? 1.28 : 0.72) + this.hype * 0.45 + this.fireworkFlash * 0.28) * (1 - this.stormDim * 0.42));
    for (let i = 0; i < this.skylineMats.length; i++) {
      this.skylineMats[i].emissiveIntensity = skylineGlow;
    }

    // 2. SWEEPING VOLUMETRIC 3D GALA SEARCHLIGHTS!
    const inDrop = this.ballDropProgress > 0.01 && !isMidnight;
    for (let i = 0; i < this.searchlights.length; i++) {
      const sl = this.searchlights[i];
      if (inDrop) {
        // Spotlight beams dramatically converge onto the descending 3D Crystal Ball!
        const aimAngle = Math.atan2(-sl.x, (this.crystalBallGroup.position.y - sl.y));
        sl.mesh.rotation.z = THREE.MathUtils.lerp(sl.mesh.rotation.z, -aimAngle + Math.sin(time * 4 + sl.phase) * 0.06, Math.min(1, dt * 4));
        sl.mat.uniforms.uIntensity.value = 0.34 + this.hype * 0.14;
      } else {
        const spdMul = isMidnight ? 2.1 : (1.0 + this.hype * 0.85);
        sl.mesh.rotation.z = sl.baseRot + Math.sin(time * sl.spd * spdMul + sl.phase) * sl.amp;
        sl.mat.uniforms.uIntensity.value = (isMidnight ? 0.36 : 0.20 + this.hype * 0.15) * (1 - this.stormDim * 0.35);
      }
    }

    // 3. 3D Faceted Crystal NYE Ball Drop & Spire Lighting!
    if (this.crystalBallGroup) {
      const targetBallY = THREE.MathUtils.lerp(this.ballTopY, this.ballBotY, this.ballDropProgress);
      this.crystalBallGroup.position.y = targetBallY;
      const spinSpd = isMidnight ? 3.2 : (0.65 + this.crystalCharge * 1.65 + (inDrop ? 1.1 : 0));
      this.crystalCoreMesh.rotation.y += dt * spinSpd;
      this.crystalCoreMesh.rotation.x = Math.sin(time * 0.9) * 0.28;
      this.crystalCageMesh.rotation.y -= dt * spinSpd * 0.72;

      const ballScale = 0.94 + this.crystalCharge * 0.18 + (isMidnight ? 0.16 : 0) + Math.sin(time * 7) * (surgeReady ? 0.08 : 0.025);
      this.crystalBallGroup.scale.setScalar(ballScale);

      this.mats.crystalCore.emissiveIntensity = 0.60 + this.crystalCharge * 1.0 + (isMidnight ? 0.65 : 0);
      this.crystalHaloMat.opacity = 0.36 + this.crystalCharge * 0.44 + (isMidnight ? 0.26 : 0);
      this.crystalHalo.scale.setScalar(0.88 + this.crystalCharge * 0.46 + (isMidnight ? 0.38 : 0));

      for (let i = 0; i < this.spireRings.length; i++) {
        const sr = this.spireRings[i];
        const frac = i / (this.spireRings.length - 1);
        const litByCharge = frac <= this.crystalCharge + 0.02;
        const litByDrop = inDrop && sr.y >= targetBallY - 0.1;
        if (isMidnight) {
          sr.mat.color.set((i + Math.floor(time * 10)) % 2 === 0 ? '#fff6b2' : '#ffaa38');
        } else if (litByDrop || litByCharge) {
          sr.mat.color.set('#ffe486');
        } else {
          sr.mat.color.set('#33446c');
        }
      }
    }

    // 4. Harbor Ferris Wheel Rainbow Light Chase!
    if (this.ferrisWheel) {
      const wheelSpd = isMidnight ? 0.82 : Math.max(0.10, (0.24 + this.hype * 0.30) * (1 - this.stormDim * 0.40));
      this.ferrisWheel.rotation.z -= dt * wheelSpd;
      const chaseCols = ['#fff6b2', '#ff6ca2', '#52dcff', '#58f2b2'];
      const chaseIdx = Math.floor(time * (isMidnight ? 9 : 4));
      for (let i = 0; i < this.ferrisLights.length; i++) {
        this.ferrisLights[i].color.set(chaseCols[(i + chaseIdx) % chaseCols.length]);
      }
    }

    // 5. Harbor Barge Bobbing, 360° Flip Animation & Twin Golden Fountain Geysers!
    this.bargeGroup.position.y = 0.04 + Math.sin(time * 1.5) * 0.055;
    this.bargeGroup.rotation.z = Math.sin(time * 1.15) * 0.016;
    if (this.bargeFlipSpin > 0.01) {
      const step = Math.min(this.bargeFlipSpin, dt * 9.5);
      this.bargeFlipSpin -= step;
      this.bargeBoardPivot.rotation.x = this.bargeFlipSpin;
    } else {
      this.bargeBoardPivot.rotation.x = 0;
    }

    if (this.bargeFountainTimer > 0) {
      this.bargeFountainTimer = Math.max(0, this.bargeFountainTimer - dt);
      if (Math.random() < 0.85) {
        [-2.55, 2.55].forEach((fx) => {
          this._allocSpark(
            fx + (Math.random() - 0.5) * 0.08,
            0.95,
            -5.6,
            (Math.random() - 0.5) * 1.1 + (fx < 0 ? -0.45 : 0.45),
            4.2 + Math.random() * 2.6,
            (Math.random() - 0.5) * 0.8,
            Math.random() < 0.45 ? '#fffce0' : '#ffca44',
            0.62 + Math.random() * 0.25,
            0.96, 6.5, 0.16
          );
        });
      }
    }

    // 6. Sightseeing Ferries Cruising with Sparkling Water Wakes!
    for (let i = 0; i < this.ferries.length; i++) {
      const f = this.ferries[i];
      f.group.position.x += f.dir * f.spd * dt;
      if (f.group.position.x > 13.5) f.group.position.x = -13.5;
      if (f.group.position.x < -13.5) f.group.position.x = 13.5;
      f.group.position.y = 0.02 + Math.sin(time * 2.2 + f.phase) * 0.04;
      f.group.rotation.z = Math.sin(time * 1.9 + f.phase) * 0.028;
      if (Math.random() < 0.22) {
        this._allocSpark(
          f.group.position.x - f.dir * 1.05, 0.08, f.group.position.z,
          -f.dir * 0.4, 0.25, (Math.random() - 0.5) * 0.3,
          '#b4e0ff', 0.45, 0.94, 0.6, 0.08
        );
      }
    }

    // 7. Ceremonial Brass Mortars Swivel, Recoil Jump & Charge Pulse
    const gaugePulse = 0.5 + 0.5 * Math.sin(time * 11);
    for (let i = 0; i < this.mortars.length; i++) {
      const m = this.mortars[i];
      m.recoil = Math.max(0, m.recoil - dt * 4.2);
      m.pivot.rotation.y = THREE.MathUtils.lerp(m.pivot.rotation.y, m.aimYaw, Math.min(1, dt * 13));
      m.pivot.rotation.x = THREE.MathUtils.lerp(m.pivot.rotation.x, m.aimPitch, Math.min(1, dt * 13));
      m.barrel.position.y = -Math.sin(m.recoil * Math.PI) * 0.24;
      m.base.position.y = 1.24 + Math.sin(m.recoil * Math.PI) * 0.06; // Snappy mortar hop on launch!
      m.flashMat.opacity = Math.max(0, (m.recoil - 0.32) * 1.55);
      m.flash.scale.setScalar(1.0 + (1 - m.recoil) * 0.95);
      m.gaugeMat.color.set(surgeReady ? (gaugePulse > 0.5 ? '#fff8b8' : '#ffaa28') : '#446ca8');
    }

    // 8. Flying Mortar Rockets with Dramatic Spiral Helix Spark Trails!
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
      const env = Math.sin(u * Math.PI);
      pos.y += env * 1.20;
      // Playful dynamic corkscrew spiral motion as the rocket rockets skyward!
      pos.x += Math.sin(u * Math.PI * 3.0) * env * 0.28 * rk.helixSign;
      rk.mesh.position.copy(pos);

      if (Math.random() < 0.95) {
        const pal = SHELL_PALETTES[rk.paletteIdx];
        this._allocSpark(
          pos.x + (Math.random() - 0.5) * 0.08, pos.y + (Math.random() - 0.5) * 0.08, pos.z,
          (Math.random() - 0.5) * 0.65, -1.4 - Math.random() * 0.9, (Math.random() - 0.5) * 0.4,
          Math.random() < 0.5 ? pal.core : pal.outer, 0.38, 0.92, 1.5, 0.20
        );
      }
    }

    // 9. Animated Target Exit FX (Pufferfish Inflate-Pop & Dizzy Golden Lasso Tornado!)
    for (let i = this.dyingTargets.length - 1; i >= 0; i--) {
      const d = this.dyingTargets[i];
      d.t += dt / d.dur;
      if (d.t >= 1) {
        this.scene.remove(d.group);
        this.dyingTargets.splice(i, 1);
        if (d.onComplete) d.onComplete();
        continue;
      }
      if (d.mode === 'vortex') {
        // Spins wildly like a top while shrinking & lifting into golden sparkles!
        d.group.rotation.y += dt * 28;
        d.group.rotation.z += dt * 16;
        d.group.position.y += dt * 2.2;
        const sc = 1.15 * (1 - d.t * 0.65);
        d.group.scale.setScalar(sc);
        if (Math.random() < 0.9) {
          this._allocSpark(
            d.group.position.x + (Math.random() - 0.5) * 0.9,
            d.group.position.y + (Math.random() - 0.5) * 0.9,
            d.group.position.z,
            (Math.random() - 0.5) * 3.2, 1.5 + Math.random() * 2.0, 0,
            '#fff29c', 0.45, 0.94, 0.8, 0.16
          );
        }
      } else {
        // Cartoon squash-inflate pop!
        const puff = 1 + Math.sin(d.t * Math.PI * 0.85) * 0.52;
        d.group.scale.set(puff * 1.1, puff * 0.92, puff);
        d.group.rotation.z = Math.sin(d.t * 32) * 0.22;
      }
    }

    // 10. Update Expressive 3D Targets (Wish Stars, Grumpy Storm Clouds, Comets & 2026 Locks)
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
        tg.group.position.set(tg.x, tg.y + Math.sin(time * 2.8 + tg.phase) * 0.22, tg.z);
        tg.group.rotation.y = Math.sin(time * 2.0 + tg.phase) * 0.28;
        const sc = (tg.linked ? 1.28 : 1.0) + Math.sin(time * 6.0 + tg.phase) * 0.09;
        tg.group.scale.setScalar(sc);
      } else if (tg.kind === 'comet') {
        tg.x += tg.vx * dt;
        tg.y += tg.vy * dt;
        tg.group.position.set(tg.x, tg.y, tg.z);
        tg.group.rotation.z = time * 6.5;
        tg.group.rotation.y = time * 4.5;
        if (Math.random() < 0.90) {
          this._allocSpark(
            tg.x, tg.y, tg.z,
            -tg.vx * 0.35 + (Math.random() - 0.5) * 0.6,
            -tg.vy * 0.35 + (Math.random() - 0.5) * 0.6,
            0, '#ffe884', 0.58, 0.94, 0.5, 0.24
          );
        }
      } else if (tg.kind === 'cloud') {
        tg.x += tg.vx * dt;
        if (tg.x < -4.8 || tg.x > 4.8) tg.vx *= -1;
        tg.group.position.set(tg.x, tg.y + Math.sin(time * 3.0 + tg.phase) * 0.16, tg.z);
        tg.group.rotation.z = Math.sin(time * 3.4 + tg.phase) * 0.09;
        // Lively grumpy squash-and-stretch breathing!
        const popIn = Math.min(1, tg.age * 4.2);
        const sq = Math.sin(time * 5.2 + tg.phase) * 0.06;
        tg.group.scale.set(popIn * (1 + sq), popIn * (1 - sq), popIn);

        if (tg.boltMesh) {
          const flick = Math.sin(time * 20 + tg.phase * 5) > -0.25;
          tg.boltMesh.visible = flick;
          tg.boltMesh.position.y = -0.56 - (flick ? Math.random() * 0.08 : 0);
        }
        // Real falling sparkling rain / storm drops underneath every cloud!
        if (Math.random() < 0.30) {
          this._allocSpark(
            tg.x + (Math.random() - 0.5) * 0.85,
            tg.y - 0.35,
            tg.z,
            0, -3.4 - Math.random() * 1.2, 0,
            '#a27cff', 0.36, 0.98, 2.2, 0.14
          );
        }
      } else {
        // 2027 Wish Star with orbiting diamond ring & shimmering dust!
        tg.x += tg.vx * dt;
        tg.y += tg.vy * dt;
        if (tg.x < -5.1 || tg.x > 5.1) tg.vx *= -1;
        if (tg.y > 12.2 || tg.y < 5.0) tg.vy *= -1;
        tg.group.position.set(tg.x, tg.y + Math.sin(time * 2.8 + tg.phase) * 0.12, tg.z);
        if (tg.starMesh) {
          tg.starMesh.rotation.y = time * (tg.linked ? 7.5 : 2.1) + tg.phase;
        }
        if (tg.orbitRing) {
          tg.orbitRing.rotation.z = time * (tg.linked ? 6.5 : 2.4) + tg.phase;
          tg.orbitRing.rotation.x = 0.45 + Math.sin(time * 2.0 + tg.phase) * 0.30;
        }
        const popIn = Math.min(1, tg.age * 4.2);
        const pulse = tg.linked ? 1.32 + Math.sin(time * 18) * 0.08 : 1.0 + Math.sin(time * 3.8 + tg.phase) * 0.05;
        tg.group.scale.setScalar(popIn * pulse);
      }
    }

    // 11. Shockwave Rings & Water Reflections
    for (let i = 0; i < this.shockRings.length; i++) {
      const r = this.shockRings[i];
      if (r.life <= 0) continue;
      r.life -= dt * 2.1;
      if (r.life <= 0) { r.mesh.visible = false; continue; }
      const u = 1 - r.life;
      r.mesh.scale.setScalar(0.4 + u * r.maxScale);
      r.mat.opacity = r.life * 0.44;
    }
    for (let i = 0; i < this.waterReflections.length; i++) {
      const r = this.waterReflections[i];
      if (r.life <= 0) continue;
      r.life -= dt * 1.15;
      if (r.life <= 0) { r.mesh.visible = false; continue; }
      const u = 1 - r.life;
      r.mesh.scale.set(1.0 + u * 1.4, 1.0 + u * 0.5, 1.0);
      r.mat.opacity = r.life * 0.46;
    }

    // 12. Update 180-piece Real 3D Tumbling Metallic Foil Confetti!
    let cfDirty = false;
    for (let i = 0; i < this.maxConfetti; i++) {
      const cf = this.confetti[i];
      if (!cf.active) continue;
      cfDirty = true;
      cf.life += dt;
      if (cf.life >= cf.maxLife || cf.y < 0.2) {
        cf.active = false;
        this._dummy.position.set(0, -999, 0);
        this._dummy.scale.setScalar(0.001);
        this._dummy.updateMatrix();
        this.confettiMesh.setMatrixAt(i, this._dummy.matrix);
        continue;
      }
      const drag = Math.pow(0.955, dt * 60);
      cf.vx *= drag;
      cf.vy = cf.vy * drag - 2.6 * dt;
      cf.vz *= drag;
      cf.x += (cf.vx + Math.sin(time * 4.5 + cf.wobblePhase) * 0.65) * dt;
      cf.y += cf.vy * dt;
      cf.z += cf.vz * dt;
      cf.rx += cf.vrx * dt;
      cf.ry += cf.vry * dt;
      cf.rz += cf.vrz * dt;

      const fade = cf.life > cf.maxLife * 0.72 ? (1 - (cf.life - cf.maxLife * 0.72) / (cf.maxLife * 0.28)) : 1.0;
      this._dummy.position.set(cf.x, cf.y, cf.z);
      this._dummy.rotation.set(cf.rx, cf.ry, cf.rz);
      this._dummy.scale.setScalar(Math.max(0.01, fade));
      this._dummy.updateMatrix();
      this.confettiMesh.setMatrixAt(i, this._dummy.matrix);
    }
    if (cfDirty) {
      this.confettiMesh.instanceMatrix.needsUpdate = true;
    }

    // 13. Update Volumetric 3D Firework Sparks + Velocity-Stretched Motion Streaks!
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
      const fade = Math.pow(1 - u, 1.30);
      const twinkle = u > 0.45 ? (0.60 + 0.40 * Math.sin(time * 38 + sp.twinkle)) : 1.0;
      const lum = fade * twinkle;

      const i3 = i * 3;
      this.spPos[i3] = sp.x; this.spPos[i3 + 1] = sp.y; this.spPos[i3 + 2] = sp.z;
      this.spCol[i3] = sp.r * lum; this.spCol[i3 + 1] = sp.g * lum; this.spCol[i3 + 2] = sp.b * lum;

      const i6 = i * 6;
      const sLen = sp.streak;
      this.lnPos[i6] = sp.x; this.lnPos[i6 + 1] = sp.y; this.lnPos[i6 + 2] = sp.z;
      this.lnPos[i6 + 3] = sp.x - sp.vx * sLen;
      this.lnPos[i6 + 4] = sp.y - sp.vy * sLen;
      this.lnPos[i6 + 5] = sp.z - sp.vz * sLen;

      this.lnCol[i6] = sp.r * lum; this.lnCol[i6 + 1] = sp.g * lum; this.lnCol[i6 + 2] = sp.b * lum;
      this.lnCol[i6 + 3] = sp.r * lum * 0.18; this.lnCol[i6 + 4] = sp.g * lum * 0.18; this.lnCol[i6 + 5] = sp.b * lum * 0.18;
    }
    if (spDirty) {
      this.sparkPoints.geometry.attributes.position.needsUpdate = true;
      this.sparkPoints.geometry.attributes.color.needsUpdate = true;
      this.sparkLines.geometry.attributes.position.needsUpdate = true;
      this.sparkLines.geometry.attributes.color.needsUpdate = true;
    }

    // 14. Dynamic Cinematic 3D Camera (Dolly Zoom, Dutch Roll, Ball-Drop Tension & Midnight Lift!)
    const targetFov = this.baseFov + this.fovPunch - (inDrop ? this.ballDropProgress * 3.2 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.04) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 8));
      this.camera.updateProjectionMatrix();
    }

    this.camTargetRoll = THREE.MathUtils.lerp(this.camTargetRoll, 0, Math.min(1, dt * 3.5));
    this.camRoll = THREE.MathUtils.lerp(this.camRoll, this.camTargetRoll, Math.min(1, dt * 8));
    this.camKickZ = THREE.MathUtils.lerp(this.camKickZ, 0, Math.min(1, dt * 4.5));
    this.camLiftY = THREE.MathUtils.lerp(this.camLiftY, 0, Math.min(1, dt * 4.0));

    let sx = 0; let sy = 0;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const f = this.shakeAmp * (this.shakeTime / 0.24);
      sx = (Math.random() - 0.5) * f;
      sy = (Math.random() - 0.5) * f;
    }

    const swayX = Math.sin(time * 0.52) * (isMidnight ? 0.42 : 0.24);
    const swayY = Math.cos(time * 0.40) * 0.12;
    const dropDollyZ = inDrop ? -this.ballDropProgress * 0.75 : 0;
    const lookY = this.baseLookAt.y + (isMidnight ? 0.72 : (inDrop ? this.ballDropProgress * 0.35 : 0)) + this.camLiftY;

    this.camera.position.lerp(
      new THREE.Vector3(
        this.baseCamPos.x + swayX + sx,
        this.baseCamPos.y + swayY + sy + this.camLiftY * 0.5,
        this.baseCamPos.z + this.camKickZ + dropDollyZ
      ),
      Math.min(1, dt * 6.5)
    );
    this.camera.lookAt(0, lookY, this.baseLookAt.z);
    this.camera.rotation.z += this.camRoll;
  }
}
