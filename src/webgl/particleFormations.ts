import * as THREE from 'three';

export const PARTICLE_COUNT = 10000;

export interface ParticleFormation {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  alphas: Float32Array;
}

export interface FormationSet {
  rocket: ParticleFormation;
  nebula: ParticleFormation;
  satellite: ParticleFormation;
  globe: ParticleFormation;
  astronaut: ParticleFormation;
  saturnHalo: ParticleFormation;
}

// Brand particle palette
const C_GOLD = new THREE.Color('#FFB703');
const C_AMBER = new THREE.Color('#FB8500');
const C_CYAN = new THREE.Color('#38BDF8');
const C_BLUE = new THREE.Color('#2563EB');
const C_WHITE = new THREE.Color('#F8FAFC');

const _tmpColor = new THREE.Color();
const _tmpVec = new THREE.Vector3();
const _euler = new THREE.Euler();

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class FormationBuilder {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  alphas: Float32Array;
  index = 0;

  constructor(count: number) {
    this.positions = new Float32Array(count * 3);
    this.colors = new Float32Array(count * 3);
    this.sizes = new Float32Array(count);
    this.alphas = new Float32Array(count);
  }

  add(x: number, y: number, z: number, color: THREE.Color, size = 1.0, alpha = 1.0) {
    if (this.index >= PARTICLE_COUNT) return;
    const i3 = this.index * 3;
    this.positions[i3] = x;
    this.positions[i3 + 1] = y;
    this.positions[i3 + 2] = z;
    this.colors[i3] = color.r;
    this.colors[i3 + 1] = color.g;
    this.colors[i3 + 2] = color.b;
    this.sizes[this.index] = size;
    this.alphas[this.index] = alpha;
    this.index++;
  }

  addMixed(
    x: number,
    y: number,
    z: number,
    cA: THREE.Color,
    cB: THREE.Color,
    t: number,
    size = 1.0,
    alpha = 1.0,
  ) {
    _tmpColor.copy(cA).lerp(cB, Math.max(0, Math.min(1, t)));
    this.add(x, y, z, _tmpColor, size, alpha);
  }

  rotateAll(rx: number, ry: number, rz: number) {
    _euler.set(rx, ry, rz, 'XYZ');
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      _tmpVec.set(this.positions[i3], this.positions[i3 + 1], this.positions[i3 + 2]);
      _tmpVec.applyEuler(_euler);
      this.positions[i3] = _tmpVec.x;
      this.positions[i3 + 1] = _tmpVec.y;
      this.positions[i3 + 2] = _tmpVec.z;
    }
  }

  // Deterministic Fisher-Yates shuffle so morphing particles sweep organically across space
  shuffle(seed: number) {
    const rand = createSeededRandom(seed);
    for (let i = PARTICLE_COUNT - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      if (i === j) continue;
      const i3 = i * 3;
      const j3 = j * 3;

      for (let k = 0; k < 3; k++) {
        const tp = this.positions[i3 + k];
        this.positions[i3 + k] = this.positions[j3 + k];
        this.positions[j3 + k] = tp;

        const tc = this.colors[i3 + k];
        this.colors[i3 + k] = this.colors[j3 + k];
        this.colors[j3 + k] = tc;
      }

      const ts = this.sizes[i];
      this.sizes[i] = this.sizes[j];
      this.sizes[j] = ts;

      const ta = this.alphas[i];
      this.alphas[i] = this.alphas[j];
      this.alphas[j] = ta;
    }
  }

  finalize(seed: number): ParticleFormation {
    const rand = createSeededRandom(seed + 777);
    while (this.index < PARTICLE_COUNT) {
      const theta = rand() * Math.PI * 2;
      const r = 1.6 + rand() * 2.2;
      const y = (rand() - 0.5) * 3.0;
      this.addMixed(
        Math.cos(theta) * r,
        y,
        Math.sin(theta) * r,
        C_CYAN,
        C_GOLD,
        rand(),
        0.72,
        0.38,
      );
    }

    // Allocate ~15% of the object's particle budget as loose outer-rim / orbital dust derived
    // directly from the shape's own silhouette (softer 0.25–0.55 opacity, gentle radial aura)
    const dustRand = createSeededRandom(seed + 4242);
    const outerDustRatio = 0.15;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (dustRand() >= outerDustRatio) continue;

      const i3 = i * 3;
      const px = this.positions[i3];
      const py = this.positions[i3 + 1];
      const pz = this.positions[i3 + 2];

      const len = Math.hypot(px, py, pz) || 0.001;
      const nx = px / len;
      const ny = py / len;
      const nz = pz / len;

      // Denser near object rim, tapering organically into sparse orbital specks around the shape
      const spread = 0.38 + Math.pow(dustRand(), 1.45) * 2.45;
      const jitterX = (dustRand() - 0.5) * 0.75;
      const jitterY = (dustRand() - 0.5) * 0.75;
      const jitterZ = (dustRand() - 0.5) * 0.75;

      // Subtle tangential swirl so outer rim specks feel orbital rather than static
      const swirlAngle = (dustRand() - 0.5) * 0.55;
      const cs = Math.cos(swirlAngle);
      const sn = Math.sin(swirlAngle);
      const rx = px + nx * spread + jitterX;
      const rz = pz + nz * spread + jitterZ;

      this.positions[i3] = rx * cs - rz * sn;
      this.positions[i3 + 1] = py + ny * spread * 0.85 + jitterY;
      this.positions[i3 + 2] = rx * sn + rz * cs;

      // Softer opacity (0.25–0.55) and delicate outer speck sizing
      this.alphas[i] = 0.25 + dustRand() * 0.3;
      this.sizes[i] = 0.52 + dustRand() * 0.48;
    }

    this.shuffle(seed);
    return {
      positions: this.positions,
      colors: this.colors,
      sizes: this.sizes,
      alphas: this.alphas,
    };
  }
}

// Helper: sample points on a 3D capsule segment between p0 and p1
function sampleTubeSegment(
  b: FormationBuilder,
  rand: () => number,
  count: number,
  p0: [number, number, number],
  p1: [number, number, number],
  r0: number,
  r1: number,
  colorFn: (t: number, angle: number, x: number, y: number, z: number) => THREE.Color,
  sizeMin = 0.8,
  sizeMax = 1.35,
  ribRings = 0,
) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const dir = new THREE.Vector3(dx / len, dy / len, dz / len);
  const up = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const right = new THREE.Vector3().crossVectors(dir, up).normalize();
  const fwd = new THREE.Vector3().crossVectors(right, dir).normalize();

  for (let i = 0; i < count; i++) {
    let t = rand();
    if (ribRings > 0 && rand() < 0.22) {
      t = Math.round(t * ribRings) / ribRings;
    }
    const angle = rand() * Math.PI * 2;
    const baseR = r0 + (r1 - r0) * t;
    const rad = baseR * (0.9 + rand() * 0.14);

    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;

    const ca = Math.cos(angle) * rad;
    const sa = Math.sin(angle) * rad;

    const x = cx + right.x * ca + fwd.x * sa;
    const y = cy + right.y * ca + fwd.y * sa;
    const z = cz + right.z * ca + fwd.z * sa;

    const col = colorFn(t, angle, x, y, z);
    b.add(x, y, z, col, sizeMin + rand() * (sizeMax - sizeMin));
  }
}

/**
 * STAGE 0: USTA-Style Retro Space Capsule Rocket (Hero Right, angled upward-left ~38°)
 * Stout rounded-nose capsule hull, prominent circular porthole window ring,
 * curved retro side/tail fins, and compact thruster collar (no long flame tail).
 */
function createRocketFormation(): ParticleFormation {
  const b = new FormationBuilder(PARTICLE_COUNT);
  const rand = createSeededRandom(101);

  // Smooth stout retro-capsule radius profile r(y) for y in [-1.38, 1.92]
  const capsuleRadius = (y: number): number => {
    if (y >= 0.25) {
      // Stout rounded dome nose tapering smoothly to soft tip at y = 1.92
      const t = Math.min(1, Math.max(0, (y - 0.25) / 1.67));
      return 0.94 * Math.pow(Math.max(0, 1 - t * t), 0.56);
    }
    // Plump belly curving smoothly down to tail collar at y = -1.38
    const t = Math.min(1, Math.max(0, (0.25 - y) / 1.63));
    return 0.94 * (1 - 0.36 * t * t);
  };

  // Prominent circular porthole coordinates on front (+Z) upper-middle hull
  const portY = 0.42;
  const portR = 0.4;

  // 1. Main Stout Rounded-Nose Capsule Hull (5,200 pts)
  let hullAdded = 0;
  let guard = 0;
  while (hullAdded < 5200 && guard < 18000) {
    guard++;
    const isContourRing = rand() < 0.14;
    const u = isContourRing ? Math.floor(rand() * 18) / 18 : rand();
    const y = -1.36 + u * 3.26; // -1.36 .. +1.90
    const rBase = capsuleRadius(y);
    if (rBase < 0.02) continue;

    const theta = rand() * Math.PI * 2;
    const shell = 0.94 + rand() * 0.08;
    const x = Math.cos(theta) * rBase * shell;
    const z = Math.sin(theta) * rBase * shell;

    // Carve clean circular opening on front (+Z) face for the prominent porthole window
    if (z > 0.25) {
      const dPort = Math.hypot(x, y - portY);
      if (dPort < portR * 0.94) continue;
    }

    // Rich contour shading: warm gold/white sunlit upper-left & nose, cool cyan/blue shaded lower-right
    const litFactor = -Math.cos(theta) * 0.55 + (y / 2.2) * 0.45 + Math.sin(theta) * 0.25;
    if (y > 1.24) {
      // Golden-amber + white nose cone cap
      const nt = (y - 1.24) / 0.66;
      b.addMixed(
        x,
        y,
        z,
        C_GOLD,
        nt > 0.45 ? C_WHITE : C_AMBER,
        0.25 + rand() * 0.55,
        0.95 + rand() * 0.55,
      );
    } else if (litFactor > 0.32) {
      b.addMixed(x, y, z, C_WHITE, C_GOLD, 0.32 + rand() * 0.45, 0.9 + rand() * 0.52);
    } else if (litFactor > -0.1) {
      b.addMixed(x, y, z, C_WHITE, C_CYAN, 0.45 + rand() * 0.42, 0.85 + rand() * 0.48);
    } else {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, 0.38 + rand() * 0.52, 0.8 + rand() * 0.46);
    }
    hullAdded++;
  }

  // 2. Crisp Nose-Cap Seam & Lower Structural Collar Rings (720 pts)
  const seamYs = [1.22, -0.78, -1.32];
  for (let i = 0; i < 720; i++) {
    const sy = seamYs[i % seamYs.length];
    const r = capsuleRadius(sy) + 0.03;
    const theta = rand() * Math.PI * 2;
    const jitterY = (rand() - 0.5) * 0.045;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    if (sy > 0) {
      b.addMixed(x, sy + jitterY, z, C_WHITE, C_GOLD, 0.3 + rand() * 0.5, 1.05 + rand() * 0.5);
    } else {
      b.addMixed(x, sy + jitterY, z, C_GOLD, C_CYAN, rand() * 0.6, 0.95 + rand() * 0.45);
    }
  }

  // 3. Prominent Circular Porthole / Window Ring + Recessed Glass (1,280 pts)
  // Thick luminous circular bezel ring (960 pts)
  for (let i = 0; i < 960; i++) {
    const angle = rand() * Math.PI * 2;
    const ringBand = rand();
    const rad = portR * (0.86 + ringBand * 0.28);
    const x = Math.cos(angle) * rad;
    const y = portY + Math.sin(angle) * rad;
    const hullRAtY = capsuleRadius(y);
    const surfaceZ = Math.sqrt(Math.max(0.05, hullRAtY * hullRAtY - x * x));
    const depthOffset = 0.06 + Math.sin(ringBand * Math.PI) * 0.09;
    const z = surfaceZ + depthOffset;

    if (ringBand < 0.35 || ringBand > 0.72) {
      b.addMixed(x, y, z, C_WHITE, C_GOLD, 0.35 + rand() * 0.45, 1.15 + rand() * 0.55);
    } else {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, rand() * 0.65, 1.1 + rand() * 0.5);
    }
  }
  // Subtle recessed cool-cyan porthole glass shimmer (320 pts)
  for (let i = 0; i < 320; i++) {
    const angle = rand() * Math.PI * 2;
    const rad = Math.sqrt(rand()) * (portR * 0.76);
    const x = Math.cos(angle) * rad;
    const y = portY + Math.sin(angle) * rad;
    const hullRAtY = capsuleRadius(y);
    const surfaceZ = Math.sqrt(Math.max(0.04, hullRAtY * hullRAtY - x * x));
    const z = surfaceZ - 0.06 + (rand() - 0.5) * 0.04;
    const glint = x < 0 && y > portY ? 0.25 : 0.72;
    b.addMixed(x, y, z, C_WHITE, C_CYAN, glint + rand() * 0.25, 0.8 + rand() * 0.4);
  }

  // 4. Curved Retro Side & Tail Fins (2,150 pts across 3 sleek swept curved fins)
  const finAngles = [0.0, Math.PI, Math.PI * 1.5]; // Left, right, and rear-stabilizer fin
  for (let i = 0; i < 2150; i++) {
    const finAngle = finAngles[i % finAngles.length];
    const spanT = Math.pow(rand(), 0.85); // 0 at hull root -> 1 at curved fin tip
    const isContourEdge = rand() < 0.28;

    // Sweeping retro curved arc profile (curves outward & downward cleanly)
    const rootYTop = -0.18;
    const rootYBot = -1.24;
    const arcDrop = Math.pow(spanT, 1.35) * 0.92;
    const leadY = rootYTop - arcDrop;
    const trailY = rootYBot - Math.pow(spanT, 1.6) * 0.56;

    const chordT = isContourEdge
      ? rand() < 0.65
        ? rand() * 0.1
        : 0.9 + rand() * 0.1
      : rand();
    const y = leadY - chordT * Math.max(0.08, leadY - trailY);

    const rootR = capsuleRadius(Math.max(-1.34, Math.min(0.2, y))) - 0.04;
    const finSpan = 0.72 * Math.sin(spanT * Math.PI * 0.5 + 0.18) * (0.85 + 0.25 * (1 - chordT * 0.3));
    const radialDist = rootR + spanT * finSpan;
    const thickness = (1 - spanT * 0.6) * 0.13;
    const sideOffset = (rand() - 0.5) * thickness;

    const ca = Math.cos(finAngle);
    const sa = Math.sin(finAngle);
    const x = ca * radialDist - sa * sideOffset;
    const z = sa * radialDist + ca * sideOffset;

    if (isContourEdge || spanT > 0.84) {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, rand() * 0.65, 1.0 + rand() * 0.55);
    } else {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, 0.3 + spanT * 0.5 + rand() * 0.2, 0.82 + rand() * 0.45);
    }
  }

  // 5. Compact Retro Thruster Nozzle Bell (650 pts — clean engine rim, no long flame tail)
  for (let i = 0; i < 650; i++) {
    const u = rand();
    const y = -1.34 - u * 0.36; // compact collar -1.34 .. -1.70
    const r = 0.44 + Math.sin(u * Math.PI * 0.7) * 0.14;
    const theta = rand() * Math.PI * 2;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;

    if (u > 0.72) {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, rand() * 0.7, 1.0 + rand() * 0.45);
    } else {
      b.addMixed(x, y, z, C_WHITE, C_CYAN, 0.4 + rand() * 0.45, 0.85 + rand() * 0.4);
    }
  }

  // Angle retro-capsule rocket upward-left (~38°) with porthole cleanly facing viewer
  b.rotateAll(0.16, -0.22, 0.66);
  return b.finalize(101);
}

/**
 * STAGE 1: Dispersed Star / Nebula Swirl (Statement Center)
 */
function createNebulaFormation(): ParticleFormation {
  const b = new FormationBuilder(PARTICLE_COUNT);
  const rand = createSeededRandom(202);

  // 1. 4 sweeping 3D logarithmic spiral arms (5,800 pts)
  const arms = 4;
  for (let i = 0; i < 5800; i++) {
    const arm = i % arms;
    const r = 1.15 + Math.pow(rand(), 0.72) * 6.4;
    const spin = r * 0.62;
    const baseAngle = (arm / arms) * Math.PI * 2 + spin;
    const scatter = (rand() - 0.5) * (0.35 + r * 0.12);
    const angle = baseAngle + scatter;

    const x = Math.cos(angle) * r * 1.18;
    const y = Math.sin(angle) * r * 0.78 + (rand() - 0.5) * (0.6 + r * 0.14);
    const z = (rand() - 0.5) * (2.6 - r * 0.22) + Math.sin(angle * 2) * 0.55;

    const radialT = (r - 1.15) / 6.4;
    if (radialT < 0.38) {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, radialT / 0.38, 0.9 + rand() * 0.75);
    } else if (radialT < 0.75) {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, (radialT - 0.38) / 0.37, 0.8 + rand() * 0.65);
    } else {
      b.addMixed(x, y, z, C_BLUE, C_WHITE, rand() * 0.65, 0.7 + rand() * 0.55);
    }
  }

  // 2. Luminous orbital vortex filaments (1,700 pts)
  for (let i = 0; i < 1700; i++) {
    const angle = rand() * Math.PI * 2;
    const ring = i % 2 === 0 ? 2.4 : 4.2;
    const r = ring + (rand() - 0.5) * 0.65;
    const x = Math.cos(angle) * r * 1.25;
    const y = Math.sin(angle) * r * 0.62;
    const z = Math.cos(angle * 3) * 0.75 + (rand() - 0.5) * 0.5;
    b.addMixed(x, y, z, C_WHITE, i % 2 === 0 ? C_GOLD : C_CYAN, 0.45 + rand() * 0.5, 0.85 + rand() * 0.6);
  }

  // 3. Full-viewport deep stardust dispersion (2,500 pts)
  for (let i = 0; i < 2500; i++) {
    const x = (rand() - 0.5) * 14.5;
    const y = (rand() - 0.5) * 8.8;
    const z = (rand() - 0.5) * 5.0;
    const pick = rand();
    if (pick < 0.45) {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, rand(), 0.55 + rand() * 0.65);
    } else if (pick < 0.78) {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, rand(), 0.6 + rand() * 0.65);
    } else {
      b.add(x, y, z, C_WHITE, 0.7 + rand() * 0.75);
    }
  }

  return b.finalize(202);
}

/**
 * STAGE 2: 3D Particle Satellite (Agency Left)
 */
function createSatelliteFormation(): ParticleFormation {
  const b = new FormationBuilder(PARTICLE_COUNT);
  const rand = createSeededRandom(303);

  // 1. Central octagonal bus chassis (2,200 pts)
  for (let i = 0; i < 2200; i++) {
    const side = Math.floor(rand() * 8);
    const a0 = (side / 8) * Math.PI * 2;
    const a1 = ((side + 1) / 8) * Math.PI * 2;
    const edgeT = rand();
    const isCap = rand() < 0.18;
    const r = 0.68;

    let x: number;
    let y: number;
    let z: number;

    if (isCap) {
      const capR = Math.sqrt(rand()) * r;
      const capA = rand() * Math.PI * 2;
      x = Math.cos(capA) * capR;
      z = Math.sin(capA) * capR;
      y = rand() < 0.5 ? 0.72 : -0.72;
    } else {
      const x0 = Math.cos(a0) * r;
      const z0 = Math.sin(a0) * r;
      const x1 = Math.cos(a1) * r;
      const z1 = Math.sin(a1) * r;
      x = x0 + (x1 - x0) * edgeT;
      z = z0 + (z1 - z0) * edgeT;
      y = (rand() - 0.5) * 1.44;
    }

    const isFrame = edgeT < 0.08 || edgeT > 0.92 || Math.abs(y) > 0.66;
    if (isFrame) {
      b.addMixed(x, y, z, C_WHITE, C_CYAN, 0.35, 1.0 + rand() * 0.45);
    } else if (side % 2 === 0) {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, rand() * 0.65, 0.95 + rand() * 0.5);
    } else {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, 0.3 + rand() * 0.5, 0.85 + rand() * 0.45);
    }
  }

  // 2. Twin Solar Array Wings with warm gold & cool blue cell bands (4,800 pts)
  for (let i = 0; i < 4800; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    // 3 panels per wing separated by crisp hinge gaps
    const panelIdx = Math.floor(rand() * 3);
    const panelStart = 1.02 + panelIdx * 0.88;
    const panelW = 0.78;
    const panelH = 1.18;

    const u = rand(); // along wing span
    const v = rand(); // height
    const isGridLine =
      u < 0.06 ||
      u > 0.94 ||
      v < 0.06 ||
      v > 0.94 ||
      Math.abs((u * 4) % 1) < 0.06 ||
      Math.abs((v * 5) % 1) < 0.06;

    const x = side * (panelStart + u * panelW);
    const y = (v - 0.5) * panelH;
    const z = (rand() - 0.5) * 0.05;

    if (isGridLine) {
      b.addMixed(x, y, z, C_GOLD, C_WHITE, 0.35 + rand() * 0.35, 1.05 + rand() * 0.4);
    } else {
      // Iconic alternating warm gold & cool cyan-blue photovoltaic bands
      const band = Math.floor(v * 5);
      if (band === 2 || (panelIdx === 1 && band === 0)) {
        b.addMixed(x, y, z, C_GOLD, C_AMBER, rand() * 0.55, 0.9 + rand() * 0.45);
      } else {
        b.addMixed(x, y, z, C_CYAN, C_BLUE, 0.25 + rand() * 0.65, 0.85 + rand() * 0.45);
      }
    }
  }

  // 3. Wing Truss Booms (420 pts)
  for (let side = -1; side <= 1; side += 2) {
    sampleTubeSegment(
      b,
      rand,
      210,
      [side * 0.65, 0, 0],
      [side * 3.56, 0, 0],
      0.065,
      0.045,
      () => _tmpColor.copy(C_WHITE).lerp(C_CYAN, 0.4),
      0.85,
      1.2,
    );
  }

  // 4. Parabolic High-Gain Dish Antenna & Feed Horn (1,680 pts)
  for (let i = 0; i < 1450; i++) {
    const isRim = rand() < 0.2;
    const rad = isRim ? 0.94 + (rand() - 0.5) * 0.04 : Math.sqrt(rand()) * 0.94;
    const angle = rand() * Math.PI * 2;
    const depth = rad * rad * 0.36;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad + 0.16;
    const y = 0.86 + depth;

    if (isRim) {
      b.addMixed(x, y, z, C_GOLD, C_WHITE, rand() * 0.5, 1.15 + rand() * 0.45);
    } else {
      b.addMixed(x, y, z, C_WHITE, C_CYAN, rad / 0.95, 0.8 + rand() * 0.45);
    }
  }
  // Feed horn & tripod struts
  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * Math.PI * 2;
    sampleTubeSegment(
      b,
      rand,
      55,
      [Math.cos(a) * 0.72, 1.05, Math.sin(a) * 0.72 + 0.16],
      [0, 1.64, 0.16],
      0.025,
      0.02,
      () => C_GOLD,
      0.9,
      1.25,
    );
  }
  for (let i = 0; i < 65; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 0.11;
    b.add(Math.cos(a) * r, 1.66 + (rand() - 0.5) * 0.12, 0.16 + Math.sin(a) * r, C_WHITE, 1.35);
  }

  // 5. Lower Telemetry Boom, Whip Antennae & Orbital Dust (900 pts)
  sampleTubeSegment(
    b,
    rand,
    240,
    [0, -0.72, 0],
    [0, -1.92, -0.15],
    0.07,
    0.03,
    (t) => _tmpColor.copy(C_CYAN).lerp(C_GOLD, t),
    0.85,
    1.25,
  );
  // Subtle telemetry wave arcs radiating from dish
  for (let i = 0; i < 660; i++) {
    const ring = 1 + Math.floor(rand() * 3);
    const rad = 0.35 * ring + (rand() - 0.5) * 0.08;
    const a = rand() * Math.PI * 2;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad + 0.16;
    const y = 1.85 + ring * 0.34 + (rand() - 0.5) * 0.06;
    b.addMixed(x, y, z, C_CYAN, C_GOLD, ring / 3, 0.75 + rand() * 0.5);
  }

  b.rotateAll(0.32, 0.48, -0.26);
  return b.finalize(303);
}

// Smooth procedural continental elevation for 3D particle Earth
function continentSignal(nx: number, ny: number, nz: number): number {
  const n1 = Math.sin(nx * 2.7 + 0.4) * Math.cos(ny * 2.4 - 0.3) * Math.sin(nz * 2.9 + 0.8);
  const n2 = Math.cos(nx * 5.1 - nz * 4.2 + 1.1) * Math.sin(ny * 4.6 + 0.5) * 0.55;
  const n3 = Math.sin(nx * 8.4 + ny * 7.2 - nz * 6.5) * 0.25;
  const polarCap = Math.abs(ny) > 0.84 ? 0.35 : 0;
  return n1 + n2 + n3 + polarCap;
}

/**
 * STAGE 3: 3D Particle Globe / Earth (Solutions & Expertise Right)
 */
function createGlobeFormation(): ParticleFormation {
  const b = new FormationBuilder(PARTICLE_COUNT);
  const rand = createSeededRandom(404);
  const R = 2.38;

  // 1. Continental Landmasses & Golden City Clusters (4,600 pts)
  let landPlaced = 0;
  let attempts = 0;
  while (landPlaced < 4600 && attempts < 45000) {
    attempts++;
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const nx = s * Math.cos(phi);
    const ny = u;
    const nz = s * Math.sin(phi);

    const elev = continentSignal(nx, ny, nz);
    if (elev > 0.12) {
      const r = R + (elev - 0.12) * 0.09;
      const isCoast = elev < 0.22;
      const isCityNode = elev > 0.48 && rand() < 0.32;
      if (isCityNode) {
        b.add(nx * r, ny * r, nz * r, C_WHITE, 1.35 + rand() * 0.45);
      } else if (isCoast) {
        b.addMixed(nx * r, ny * r, nz * r, C_GOLD, C_CYAN, 0.35, 0.95 + rand() * 0.45);
      } else {
        b.addMixed(nx * r, ny * r, nz * r, C_GOLD, C_AMBER, rand() * 0.72, 0.95 + rand() * 0.55);
      }
      landPlaced++;
    }
  }

  // 2. Oceanic Latitude/Longitude Coordinate Wireframe + Ocean Depth (3,400 pts)
  for (let i = 0; i < 2000; i++) {
    const isLat = i % 2 === 0;
    let lat: number;
    let lon: number;
    if (isLat) {
      const latIdx = Math.floor(rand() * 11) - 5; // -5..5
      lat = (latIdx / 6) * (Math.PI * 0.5);
      lon = rand() * Math.PI * 2;
    } else {
      const lonIdx = Math.floor(rand() * 18);
      lon = (lonIdx / 18) * Math.PI * 2;
      lat = (rand() - 0.5) * Math.PI * 0.94;
    }
    const r = R * 0.992;
    const x = r * Math.cos(lat) * Math.cos(lon);
    const y = r * Math.sin(lat);
    const z = r * Math.cos(lat) * Math.sin(lon);
    b.addMixed(x, y, z, C_CYAN, C_BLUE, 0.35 + rand() * 0.55, 0.75 + rand() * 0.35);
  }
  for (let i = 0; i < 1400; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = R * 0.985;
    b.addMixed(
      s * Math.cos(phi) * r,
      u * r,
      s * Math.sin(phi) * r,
      C_BLUE,
      C_CYAN,
      rand() * 0.5,
      0.65 + rand() * 0.35,
    );
  }

  // 3. Tilted Equatorial Orbital Ring & High-Altitude Data Arcs (1,200 pts)
  for (let i = 0; i < 820; i++) {
    const a = rand() * Math.PI * 2;
    const rad = R + 0.58 + (rand() - 0.5) * 0.24;
    const rx = Math.cos(a) * rad;
    const rz = Math.sin(a) * rad;
    const ry = (rand() - 0.5) * 0.05;
    // Tilt ring 24 deg
    const ty = ry * Math.cos(0.42) - rz * Math.sin(0.42);
    const tz = ry * Math.sin(0.42) + rz * Math.cos(0.42);
    b.addMixed(rx, ty, tz, C_GOLD, C_CYAN, (Math.sin(a * 2) + 1) * 0.5, 0.85 + rand() * 0.5);
  }
  for (let i = 0; i < 380; i++) {
    const a = rand() * Math.PI * 2;
    const rad = R + 0.32;
    const x = Math.cos(a) * rad * Math.cos(0.95);
    const y = Math.sin(a) * rad;
    const z = Math.cos(a) * rad * Math.sin(0.95);
    b.addMixed(x, y, z, C_WHITE, C_GOLD, rand() * 0.6, 0.9 + rand() * 0.45);
  }

  // 4. Atmospheric Outer Rim Halo (800 pts)
  for (let i = 0; i < 800; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = R + 0.15 + rand() * 0.16;
    b.addMixed(
      s * Math.cos(phi) * r,
      u * r,
      s * Math.sin(phi) * r,
      C_CYAN,
      C_WHITE,
      rand() * 0.35,
      0.6 + rand() * 0.4,
    );
  }

  b.rotateAll(0.18, 0.0, -0.34);
  return b.finalize(404);
}

/**
 * STAGE 4: 3D Particle Astronaut / Spaceman (Founder & Contact Closing)
 */
function createAstronautFormation(): ParticleFormation {
  const b = new FormationBuilder(PARTICLE_COUNT);
  const rand = createSeededRandom(505);

  // 1. Space Helmet Shell & Neck Collar Ring (1,650 pts)
  for (let i = 0; i < 1450; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const nx = s * Math.cos(phi);
    const ny = u;
    const nz = s * Math.sin(phi);

    // Leave front visor cavity slightly cleaner so visor pops
    const isVisorZone = nz > 0.45 && ny > -0.38 && ny < 0.44 && Math.abs(nx) < 0.78;
    if (isVisorZone && rand() < 0.85) continue;

    const r = 0.62 * (0.96 + rand() * 0.06);
    const x = nx * r;
    const y = 1.62 + ny * r * 1.04;
    const z = 0.05 + nz * r;
    b.addMixed(x, y, z, C_WHITE, C_CYAN, Math.max(0, -nz * 0.5 + 0.35), 0.9 + rand() * 0.45);
  }
  // Golden Neck Collar Ring
  for (let i = 0; i < 200; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.48 + (rand() - 0.5) * 0.06;
    b.addMixed(
      Math.cos(a) * r,
      1.0 + (rand() - 0.5) * 0.08,
      0.04 + Math.sin(a) * r,
      C_GOLD,
      C_AMBER,
      rand() * 0.5,
      1.1 + rand() * 0.4,
    );
  }

  // 2. Reflective Golden Curved Visor (950 pts)
  for (let i = 0; i < 950; i++) {
    const azimuth = (rand() - 0.5) * 1.62; // front arc
    const elev = (rand() - 0.5) * 0.96;
    const r = 0.645;
    const x = Math.sin(azimuth) * Math.cos(elev) * r;
    const y = 1.62 + Math.sin(elev) * r * 0.96;
    const z = 0.06 + Math.cos(azimuth) * Math.cos(elev) * r;

    // Diagonal specular glint across visor
    const glint = Math.abs(x - (y - 1.62) * 0.7 - 0.14) < 0.085;
    if (glint) {
      b.add(x, y, z, C_WHITE, 1.35 + rand() * 0.45);
    } else {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, (y - 1.25) / 0.75, 1.1 + rand() * 0.5);
    }
  }

  // 3. Sculpted Spacesuit Torso & Chest Control Module (2,100 pts)
  for (let i = 0; i < 1650; i++) {
    const t = rand(); // 0 waist -> 1 shoulders
    const y = -0.35 + t * 1.35;
    const rx = 0.48 + Math.sin(t * Math.PI * 0.82) * 0.22;
    const rz = 0.34 + Math.sin(t * Math.PI * 0.85) * 0.14;
    const a = rand() * Math.PI * 2;
    const x = Math.cos(a) * rx * (0.94 + rand() * 0.08);
    const z = Math.sin(a) * rz * (0.94 + rand() * 0.08);
    const isBelt = t < 0.12 || Math.abs(t - 0.52) < 0.03;

    if (isBelt) {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, rand() * 0.5, 1.05 + rand() * 0.4);
    } else {
      b.addMixed(x, y, z, C_WHITE, C_CYAN, 0.25 + (1 - Math.max(0, Math.sin(a))) * 0.5, 0.85 + rand() * 0.45);
    }
  }
  // Chest Display & Control Module (DCM)
  for (let i = 0; i < 450; i++) {
    const x = (rand() - 0.5) * 0.52;
    const y = 0.18 + rand() * 0.54;
    const z = 0.44 + rand() * 0.14;
    const isIndicator = y > 0.52 && Math.abs(x) < 0.18;
    if (isIndicator) {
      b.addMixed(x, y, z, C_GOLD, C_WHITE, rand() * 0.45, 1.2 + rand() * 0.4);
    } else {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, rand() * 0.7, 0.9 + rand() * 0.4);
    }
  }

  // 4. PLSS Life-Support Backpack + Comm Rods (1,250 pts)
  for (let i = 0; i < 1100; i++) {
    const face = Math.floor(rand() * 6);
    let x = (rand() - 0.5) * 0.96;
    let y = -0.15 + rand() * 1.48;
    let z = -0.44 - rand() * 0.52;
    if (face === 0) z = -0.96;
    else if (face === 1) z = -0.44;
    else if (face === 2) x = -0.48;
    else if (face === 3) x = 0.48;
    else if (face === 4) y = 1.33;
    else y = -0.15;

    b.addMixed(x, y, z, C_BLUE, C_CYAN, (y + 0.15) / 1.48, 0.82 + rand() * 0.45);
  }
  // Backpack golden comm antenna
  sampleTubeSegment(
    b,
    rand,
    150,
    [0.36, 1.32, -0.72],
    [0.44, 2.25, -0.78],
    0.03,
    0.015,
    (t) => _tmpColor.copy(C_GOLD).lerp(C_WHITE, t),
    0.95,
    1.3,
  );

  // 5. Floating Zero-G Arms & Gloves (1,750 pts)
  const suitColor = (t: number, _a: number, _x: number, _y: number, z: number) => {
    if (t > 0.82) return _tmpColor.copy(C_GOLD).lerp(C_AMBER, 0.4);
    return _tmpColor.copy(C_WHITE).lerp(C_CYAN, z < 0 ? 0.65 : 0.25);
  };
  // Right arm reaching up & forward
  sampleTubeSegment(b, rand, 460, [0.68, 0.82, 0.04], [1.28, 1.24, 0.24], 0.24, 0.2, suitColor, 0.85, 1.3, 5);
  sampleTubeSegment(b, rand, 440, [1.28, 1.24, 0.24], [1.66, 1.86, 0.52], 0.19, 0.15, suitColor, 0.85, 1.35, 4);
  // Left arm floating relaxed out to side
  sampleTubeSegment(b, rand, 450, [-0.68, 0.8, 0.04], [-1.22, 0.26, 0.18], 0.24, 0.2, suitColor, 0.85, 1.3, 5);
  sampleTubeSegment(b, rand, 400, [-1.22, 0.26, 0.18], [-1.42, -0.34, 0.46], 0.19, 0.15, suitColor, 0.85, 1.3, 4);

  // 6. Floating Zero-G Legs & Lunar Boots (1,800 pts)
  // Pelvis junction
  for (let i = 0; i < 240; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.46 * (0.85 + rand() * 0.18);
    b.addMixed(Math.cos(a) * r, -0.45 + (rand() - 0.5) * 0.26, Math.sin(a) * r * 0.72, C_WHITE, C_CYAN, 0.45, 0.9);
  }
  // Right leg (slightly raised knee in floating spacewalk pose)
  sampleTubeSegment(b, rand, 410, [0.28, -0.48, 0.02], [0.56, -1.32, 0.34], 0.26, 0.21, suitColor, 0.85, 1.3, 5);
  sampleTubeSegment(b, rand, 370, [0.56, -1.32, 0.34], [0.42, -2.18, 0.06], 0.2, 0.18, suitColor, 0.85, 1.3, 4);
  // Left leg (extended back slightly)
  sampleTubeSegment(b, rand, 410, [-0.28, -0.48, 0.0], [-0.52, -1.4, -0.14], 0.26, 0.21, suitColor, 0.85, 1.3, 5);
  sampleTubeSegment(b, rand, 370, [-0.52, -1.4, -0.14], [-0.72, -2.28, -0.42], 0.2, 0.18, suitColor, 0.85, 1.3, 4);

  // 7. Zero-G Floating Tether Ribbon & Ambient Stardust (500 pts)
  for (let i = 0; i < 500; i++) {
    const t = rand();
    if (i < 240) {
      const x = -0.52 - t * 2.1 + Math.sin(t * 7.5) * 0.22;
      const y = -0.22 - t * 0.85 + Math.cos(t * 5.2) * 0.32;
      const z = -0.15 + Math.sin(t * 6.0) * 0.35;
      b.addMixed(x, y, z, C_GOLD, C_CYAN, t, 0.85 + rand() * 0.45);
    } else {
      const a = rand() * Math.PI * 2;
      const rad = 1.8 + rand() * 1.4;
      const y = (rand() - 0.5) * 4.6;
      b.addMixed(Math.cos(a) * rad, y, Math.sin(a) * rad, C_CYAN, C_GOLD, rand(), 0.6 + rand() * 0.55);
    }
  }

  b.rotateAll(0.03, 0.0, -0.03);
  return b.finalize(505);
}

/**
 * STAGE 5: 3D Orbital Ring / Saturn Halo & Converging Starfield Core (Contact Us Center)
 */
function createSaturnHaloFormation(): ParticleFormation {
  const b = new FormationBuilder(PARTICLE_COUNT);
  const rand = createSeededRandom(606);

  // 1. Multi-Band Cassini-Divided Orbital Rings (4,900 pts)
  for (let i = 0; i < 4900; i++) {
    const a = rand() * Math.PI * 2;
    const bandPick = rand();
    let rad: number;
    let thickness = 0.04;

    if (bandPick < 0.34) {
      // Inner warm golden-amber ring
      rad = 1.88 + rand() * 0.72;
      thickness = 0.035;
    } else if (bandPick < 0.78) {
      // Wide luminous outer ring beyond crisp Cassini division
      rad = 2.86 + rand() * 1.18;
      thickness = 0.048;
    } else {
      // Delicate sweeping outer halo ring
      rad = 4.18 + rand() * 0.78;
      thickness = 0.09;
    }

    // Subtle harmonic ripple along ring plane
    const ripple = Math.sin(a * 3.0 + rad * 1.5) * 0.045;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    const y = (rand() - 0.5) * thickness + ripple;

    if (rad < 2.65) {
      b.addMixed(x, y, z, C_GOLD, C_AMBER, (rad - 1.88) / 0.74, 0.95 + rand() * 0.5);
    } else if (rad < 3.45) {
      b.addMixed(x, y, z, C_WHITE, C_CYAN, (rad - 2.86) / 0.6, 0.9 + rand() * 0.5);
    } else if (rad < 4.1) {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, (rad - 3.45) / 0.65, 0.8 + rand() * 0.45);
    } else {
      b.addMixed(x, y, z, C_BLUE, C_GOLD, rand() * 0.55, 0.65 + rand() * 0.45);
    }
  }

  // 2. Converging Starfield Core / Banded Planetary Nucleus (2,600 pts)
  const coreR = 1.32;
  for (let i = 0; i < 2600; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    // Slight oblate planetary flattening + subtle hollow breathing interior
    const shell = rand() < 0.78 ? 0.95 + rand() * 0.07 : 0.45 + rand() * 0.5;
    const x = s * Math.cos(phi) * coreR * shell;
    const y = u * coreR * 0.9 * shell;
    const z = s * Math.sin(phi) * coreR * shell;

    const absLat = Math.abs(u);
    if (absLat < 0.24) {
      b.addMixed(x, y, z, C_GOLD, C_WHITE, rand() * 0.5, 0.95 + rand() * 0.5);
    } else if (absLat < 0.62) {
      b.addMixed(x, y, z, C_AMBER, C_CYAN, (absLat - 0.24) / 0.38, 0.85 + rand() * 0.45);
    } else {
      b.addMixed(x, y, z, C_CYAN, C_BLUE, (absLat - 0.62) / 0.38, 0.8 + rand() * 0.4);
    }
  }

  // 3. Converging Spiral Energy Arcs & Meridian Constellation Ribbons (1,600 pts)
  for (let i = 0; i < 1600; i++) {
    const stream = i % 3;
    const t = rand();
    const angle = t * Math.PI * 3.2 + (stream * Math.PI * 2) / 3;
    const rad = 1.55 + (1 - t) * 3.45;
    const elev = Math.sin(angle * 1.5) * (0.45 + (1 - t) * 0.85);
    const x = Math.cos(angle) * rad + (rand() - 0.5) * 0.12;
    const z = Math.sin(angle) * rad + (rand() - 0.5) * 0.12;
    const y = elev + (rand() - 0.5) * 0.12;

    if (stream === 0) {
      b.addMixed(x, y, z, C_GOLD, C_WHITE, t * 0.6, 0.95 + rand() * 0.55);
    } else if (stream === 1) {
      b.addMixed(x, y, z, C_CYAN, C_WHITE, t * 0.5, 0.85 + rand() * 0.5);
    } else {
      b.addMixed(x, y, z, C_BLUE, C_CYAN, t, 0.8 + rand() * 0.45);
    }
  }

  // 4. Outer Shepherd Moonlets & Constellation Stardust Aura (900 pts)
  const moonlets: [number, number, number][] = [
    [3.65, 0.12, 1.4],
    [-3.9, -0.08, -1.2],
    [1.8, 0.18, -3.7],
  ];
  for (let i = 0; i < 900; i++) {
    if (i < 210) {
      const m = moonlets[i % moonlets.length];
      const a = rand() * Math.PI * 2;
      const u = rand() * 2 - 1;
      const r = 0.14 * Math.cbrt(rand());
      const s = Math.sqrt(1 - u * u);
      b.add(
        m[0] + s * Math.cos(a) * r,
        m[1] + u * r,
        m[2] + s * Math.sin(a) * r,
        C_WHITE,
        1.2 + rand() * 0.45,
      );
    } else {
      const a = rand() * Math.PI * 2;
      const rad = 4.3 + rand() * 2.1;
      const y = (rand() - 0.5) * 2.8;
      b.addMixed(
        Math.cos(a) * rad,
        y,
        Math.sin(a) * rad,
        C_CYAN,
        C_GOLD,
        rand(),
        0.6 + rand() * 0.5,
      );
    }
  }

  // Iconic cinematic Saturn tilt framing the centered CONTACT US layout
  b.rotateAll(0.44, 0.15, -0.2);
  return b.finalize(606);
}

export function buildAllFormations(): FormationSet {
  return {
    rocket: createRocketFormation(),
    nebula: createNebulaFormation(),
    satellite: createSatelliteFormation(),
    globe: createGlobeFormation(),
    astronaut: createAstronautFormation(),
    saturnHalo: createSaturnHaloFormation(),
  };
}
