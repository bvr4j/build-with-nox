import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  buildAllFormations,
  PARTICLE_COUNT,
  type ParticleFormation,
} from './particleFormations';
interface NoxParticleCanvasProps {
  startEntrance?: boolean;
  onReady?: () => void;
}

const VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aAlpha;
  attribute vec3 aScatter;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uDriftAmp;
  uniform float uSwirlAmount;
  uniform float uVelocityScatter;
  uniform float uScrollDir;
  uniform float uEntranceScatter;
  uniform vec3 uHoverLocal;
  uniform float uHoverStrength;
  uniform float uHoverRadius;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDepthShade;
  varying float vHoverGlow;

  void main() {
    vColor = color;
    vHoverGlow = 0.0;

    vec3 pos = position;

    // Initial scatter-to-merge entrance: widely dispersed in 3D space -> smoothly converge into hero rocket
    if (uEntranceScatter > 0.0005) {
      float stagger = clamp(uEntranceScatter * (0.78 + aPhase * 0.42), 0.0, 1.0);
      float easeScatter = stagger * stagger * (3.0 - 2.0 * stagger);
      float swirlAng = easeScatter * (1.35 + aPhase * 1.1);
      float cs = cos(swirlAng);
      float sn = sin(swirlAng);
      vec3 scattered = aScatter;
      vec2 rotXZ = mat2(cs, -sn, sn, cs) * scattered.xz;
      scattered.x = rotXZ.x;
      scattered.z = rotXZ.y;
      pos = mix(pos, scattered, easeScatter);
    }

    // Gentle organic floating drift (softer outer-rim dust particles drift more loosely around the core shape)
    float outerDustWeight = 1.0 - smoothstep(0.55, 0.92, aAlpha);
    float driftAmp = uDriftAmp * (1.0 + outerDustWeight * 4.5);
    float t = uTime * (0.7 - outerDustWeight * 0.25) + aPhase * 6.2831;
    pos.x += sin(t * 1.13 + pos.y * 0.65) * driftAmp;
    pos.y += cos(t * 0.89 + pos.x * 0.55) * driftAmp;
    pos.z += sin(t * 0.77 + pos.x * 0.45) * driftAmp;

    // Combined morph transition swirl + scroll-velocity kinetic momentum swirl
    float totalSwirl = uSwirlAmount + uVelocityScatter * 0.52;
    if (totalSwirl > 0.001) {
      float angle = totalSwirl * (1.25 + 0.55 * sin(aPhase * 6.2831)) * (uScrollDir >= 0.0 ? 1.0 : -1.0);
      float s = sin(angle);
      float c = cos(angle);
      vec2 rotated = mat2(c, -s, s, c) * pos.xz;
      pos.x = mix(pos.x, rotated.x * (1.0 + totalSwirl * 0.28), min(1.0, totalSwirl));
      pos.z = mix(pos.z, rotated.y * (1.0 + totalSwirl * 0.28), min(1.0, totalSwirl));
      pos.y += sin(aPhase * 5.0 + uTime * 1.4) * totalSwirl * 0.36;
    }

    // Controlled kinetic scatter & slipstream when scrolling quickly
    if (uVelocityScatter > 0.001) {
      vec3 outward = normalize(pos + vec3(0.001, 0.002, 0.001));
      float burst = uVelocityScatter * (0.22 + aPhase * 0.72);
      pos += outward * burst * 0.52;
      pos.y += uScrollDir * uVelocityScatter * (0.18 + aPhase * 0.5);
    }

    // Interactive cursor-ray 3D hover ripple & outward/forward particle pop
    if (uHoverStrength > 0.001) {
      vec3 fromCursor = pos - uHoverLocal;
      float hDist = length(fromCursor);
      float falloff = smoothstep(uHoverRadius, 0.0, hDist);
      if (falloff > 0.001) {
        float popCurve = falloff * falloff * uHoverStrength;
        float ripple = 0.82 + 0.22 * sin(hDist * 5.4 - uTime * 7.2 + aPhase * 3.14159);
        vec3 pushDir = normalize(fromCursor + vec3(0.001, 0.002, 0.42));
        pos += pushDir * popCurve * 0.52 * ripple;
        pos.z += popCurve * 0.42;
        vHoverGlow = clamp(popCurve, 0.0, 1.0);
      }
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.5, -mvPosition.z);

    // Subtle depth shading so nearer points pop crisply while farther points recede naturally
    vDepthShade = clamp(1.22 - (dist - 5.2) * 0.075, 0.48, 1.15);

    float twinkle = 0.86 + 0.14 * sin(uTime * 1.9 + aPhase * 6.2831);
    vAlpha = twinkle * aAlpha;

    float kineticBoost = 1.0 + uVelocityScatter * 0.14 + vHoverGlow * 0.38;
    gl_PointSize = clamp(aSize * uSizeScale * kineticBoost * uPixelRatio * (18.5 / dist), 1.35, 15.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Crisp circular point sprites with subtle depth shading & hover glint (zero foggy aura/bloom)
const FRAGMENT_SHADER = `
  uniform float uModeBlend;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDepthShade;
  varying float vHoverGlow;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp anti-aliased circular disc + delicate pinpoint center highlight
    float disc = smoothstep(0.5, 0.24, d);
    float core = exp(-d * d * 32.0) * (0.32 + vHoverGlow * 0.35);

    vec3 tinted = mix(vColor, vColor * vec3(0.92, 1.03, 1.12), uModeBlend * 0.4);
    vec3 hoverTint = mix(tinted, tinted * 1.24 + vec3(0.14, 0.12, 0.08), vHoverGlow * 0.65);
    vec3 finalColor = hoverTint * vDepthShade + vec3(0.2) * core;

    gl_FragColor = vec4(finalColor, disc * vAlpha * 0.95);
  }
`;

interface StageTransform {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotYSpeed: number;
  baseRotY: number;
}

const DESKTOP_STAGES: StageTransform[] = [
  { x: 2.55, y: 0.08, z: 0.0, scale: 1.02, rotYSpeed: 0.14, baseRotY: 0.0 }, // 0: Rocket (Hero Right)
  { x: 0.0, y: 0.0, z: -0.65, scale: 1.05, rotYSpeed: 0.06, baseRotY: 0.0 }, // 1: Nebula Swirl (Statement Center)
  { x: -2.65, y: 0.05, z: 0.0, scale: 0.96, rotYSpeed: 0.16, baseRotY: 0.2 }, // 2: Satellite (Agency Left)
  { x: 2.6, y: -0.05, z: 0.0, scale: 1.04, rotYSpeed: 0.22, baseRotY: 0.0 }, // 3: Globe (Solutions & Expertise Right)
  { x: -2.45, y: -0.08, z: 0.15, scale: 1.0, rotYSpeed: 0.12, baseRotY: 0.0 }, // 4: Astronaut (Founder Left)
  { x: 0.0, y: 0.05, z: -0.55, scale: 1.06, rotYSpeed: 0.18, baseRotY: 0.0 }, // 5: Saturn Orbital Halo (Contact Us Center)
];

const MOBILE_STAGES: StageTransform[] = [
  { x: 0.25, y: -1.55, z: -2.2, scale: 0.56, rotYSpeed: 0.14, baseRotY: 0.0 },
  { x: 0.0, y: 0.0, z: -2.6, scale: 0.58, rotYSpeed: 0.06, baseRotY: 0.0 },
  { x: 0.0, y: 1.55, z: -2.4, scale: 0.54, rotYSpeed: 0.16, baseRotY: 0.2 },
  { x: 0.15, y: 1.45, z: -2.35, scale: 0.56, rotYSpeed: 0.22, baseRotY: 0.0 },
  { x: 0.0, y: 1.55, z: -2.3, scale: 0.54, rotYSpeed: 0.12, baseRotY: 0.0 },
  { x: 0.0, y: 0.2, z: -2.65, scale: 0.56, rotYSpeed: 0.18, baseRotY: 0.0 },
];

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function lerpStageTransform(
  stages: StageTransform[],
  progress: number,
  out: StageTransform,
) {
  const clamped = Math.max(0, Math.min(stages.length - 1, progress));
  const idx = Math.min(stages.length - 2, Math.floor(clamped));
  const frac = clamped - idx;
  const smooth = frac * frac * (3 - 2 * frac);
  const a = stages[idx];
  const b = stages[idx + 1];

  out.x = a.x + (b.x - a.x) * smooth;
  out.y = a.y + (b.y - a.y) * smooth;
  out.z = a.z + (b.z - a.z) * smooth;
  out.scale = a.scale + (b.scale - a.scale) * smooth;
  out.rotYSpeed = a.rotYSpeed + (b.rotYSpeed - a.rotYSpeed) * smooth;
  out.baseRotY = a.baseRotY + (b.baseRotY - a.baseRotY) * smooth;
}

export function NoxParticleCanvas({
  startEntrance = false,
  onReady,
}: NoxParticleCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const startEntranceRef = useRef(startEntrance);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    startEntranceRef.current = startEntrance;
  }, [startEntrance]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onReadyRef.current?.();
      return;
    }

    const getPixelRatio = () => {
      if (isSoftwareGl) return 1;
      const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
      return Math.min(window.devicePixelRatio || 1, maxDpr);
    };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(getPixelRatio());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0, 9.2);

    // 1. Primary Morphing 3D Particle Formation (10,000 crisp points across 6 stages)
    const formations = buildAllFormations();
    const stageList: ParticleFormation[] = [
      formations.rocket,
      formations.nebula,
      formations.satellite,
      formations.globe,
      formations.astronaut,
      formations.saturnHalo,
    ];

    const livePositions = new Float32Array(formations.rocket.positions);
    const liveColors = new Float32Array(formations.rocket.colors);
    const liveSizes = new Float32Array(formations.rocket.sizes);
    const liveAlphas = new Float32Array(formations.rocket.alphas);
    const phases = new Float32Array(PARTICLE_COUNT);
    const scatterPositions = new Float32Array(PARTICLE_COUNT * 3);

    // Seeded PRNG for scatter entrance cloud
    let seed = 909;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      phases[i] = ((i * 2654435761) >>> 0) / 4294967296;
      // Widely scattered 3D cosmic cloud for the post-preloader merge entrance
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u));
      const radius = 3.8 + Math.pow(rand(), 0.65) * 6.8;
      scatterPositions[i * 3] = Math.cos(theta) * sqrtOneMinusU2 * radius * 1.25;
      scatterPositions[i * 3 + 1] = u * radius * 0.95;
      scatterPositions[i * 3 + 2] = Math.sin(theta) * sqrtOneMinusU2 * radius * 0.9;
    }

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(livePositions, 3);
    const colAttr = new THREE.BufferAttribute(liveColors, 3);
    const sizeAttr = new THREE.BufferAttribute(liveSizes, 1);
    const alphaAttr = new THREE.BufferAttribute(liveAlphas, 1);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    colAttr.setUsage(THREE.DynamicDrawUsage);
    sizeAttr.setUsage(THREE.DynamicDrawUsage);
    alphaAttr.setUsage(THREE.DynamicDrawUsage);

    geometry.setAttribute('position', posAttr);
    geometry.setAttribute('color', colAttr);
    geometry.setAttribute('aSize', sizeAttr);
    geometry.setAttribute('aAlpha', alphaAttr);
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatterPositions, 3));

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: getPixelRatio() },
        uSizeScale: { value: window.innerWidth < 768 ? 1.05 : 1.24 },
        uDriftAmp: { value: prefersReducedMotion ? 0.008 : 0.03 },
        uSwirlAmount: { value: 0 },
        uVelocityScatter: { value: 0 },
        uScrollDir: { value: 1 },
        uModeBlend: { value: 0 },
        uEntranceScatter: { value: prefersReducedMotion ? 0 : 1.0 },
        uHoverLocal: { value: new THREE.Vector3(999, 999, 999) },
        uHoverStrength: { value: 0 },
        uHoverRadius: { value: 1.65 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const particleGroup = new THREE.Group();
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    particleGroup.add(points);
    scene.add(particleGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Measure scroll stage progress accurately across all 6 major section bands
    const sectionIds = ['hero', 'statement', 'agency', 'expertise', 'founder', 'contact'];
    const computeTargetStage = (): number => {
      const vh = window.innerHeight || 1;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - vh,
      );
      const anchorY = vh * 0.48;
      const scrollTargets: number[] = [];

      for (let i = 0; i < sectionIds.length; i++) {
        const id = sectionIds[i];
        const el = document.getElementById(id);
        if (!el) {
          scrollTargets.push((i / (sectionIds.length - 1)) * maxScroll);
          continue;
        }
        const rect = el.getBoundingClientRect();
        const docTop = rect.top + scrollY;

        if (id === 'hero') {
          scrollTargets.push(0);
        } else if (id === 'expertise') {
          const solEl = document.getElementById('solutions');
          if (solEl) {
            const sRect = solEl.getBoundingClientRect();
            const sDocTop = sRect.top + scrollY;
            scrollTargets.push(
              Math.max(0, (sDocTop + docTop) * 0.5 + sRect.height * 0.25 - anchorY),
            );
            continue;
          }
          scrollTargets.push(Math.max(0, docTop + rect.height * 0.34 - anchorY));
        } else if (id === 'contact') {
          const contactTarget = Math.min(
            maxScroll,
            Math.max(0, docTop + rect.height * 0.28 - vh * 0.52),
          );
          scrollTargets.push(Math.max(contactTarget, maxScroll * 0.94));
        } else {
          scrollTargets.push(Math.max(0, docTop + rect.height * 0.34 - anchorY));
        }
      }

      for (let i = 1; i < scrollTargets.length; i++) {
        if (scrollTargets[i] <= scrollTargets[i - 1] + 40) {
          scrollTargets[i] = scrollTargets[i - 1] + 40;
        }
      }

      if (scrollY <= scrollTargets[0]) return 0;
      const lastIdx = scrollTargets.length - 1;
      if (scrollY >= scrollTargets[lastIdx]) return lastIdx;

      for (let i = 0; i < lastIdx; i++) {
        const s0 = scrollTargets[i];
        const s1 = scrollTargets[i + 1];
        if (scrollY >= s0 && scrollY <= s1) {
          const span = Math.max(1, s1 - s0);
          return i + (scrollY - s0) / span;
        }
      }
      return 0;
    };

    let targetStage = computeTargetStage();
    let currentStage = targetStage;
    let lastBakedStage = -1;

    const computeScrollNorm = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    let targetScrollNorm = computeScrollNorm();
    let smoothScrollNorm = targetScrollNorm;
    let prevFrameScrollY = window.scrollY;
    let wheelImpulse = 0;
    let wheelDir = 1;
    let scrollHoldTimer = 0;
    let kineticEnergy = 0;
    let scrollPopEnergy = 0;
    let smoothScaleMultiplier = 1.0;
    let smoothZPop = 0.0;
    let smoothScrollDir = 1;

    const pointer = {
      x: 0,
      y: 0,
      smoothX: 0,
      smoothY: 0,
      inside: false,
      lastClientX: -1,
      lastClientY: -1,
      pendingMove: 0,
    };
    let smoothPointerSpeed = 0;
    let smoothHoverPop = 0;
    let smoothHoverRipple = 0;

    // Pre-allocated math helpers for zero-GC per-frame cursor ray-to-local projection
    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2();
    const cameraDir = new THREE.Vector3();
    const hoverPlane = new THREE.Plane();
    const hoverWorldPoint = new THREE.Vector3();
    const stageCenter = new THREE.Vector3();
    const invGroupMatrix = new THREE.Matrix4();
    const hoverLocalPoint = new THREE.Vector3(999, 999, 999);

    const stageTransform: StageTransform = {
      x: 2.55,
      y: 0.08,
      z: 0,
      scale: 1,
      rotYSpeed: 0.14,
      baseRotY: 0,
    };

    const onScroll = () => {
      targetStage = computeTargetStage();
      targetScrollNorm = computeScrollNorm();
    };

    const onWheel = (e: WheelEvent) => {
      const mag = Math.abs(e.deltaY);
      if (mag > 0.5) {
        wheelImpulse = Math.min(320, wheelImpulse + mag);
        wheelDir = e.deltaY >= 0 ? 1 : -1;
      }
    };

    const handleCursorCoords = (clientX: number, clientY: number) => {
      if (prefersReducedMotion) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      if (pointer.lastClientX >= 0) {
        const dx = (clientX - pointer.lastClientX) / w;
        const dy = (clientY - pointer.lastClientY) / h;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.0001) {
          pointer.pendingMove = Math.min(0.6, pointer.pendingMove + dist * 2.0);
        }
      }
      pointer.lastClientX = clientX;
      pointer.lastClientY = clientY;
      pointer.x = (clientX / w - 0.5) * 2;
      pointer.y = -(clientY / h - 0.5) * 2;
      pointer.inside = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      handleCursorCoords(e.clientX, e.clientY);
    };

    const onMouseMove = (e: MouseEvent) => {
      handleCursorCoords(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.lastClientX = -1;
      pointer.lastClientY = -1;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      const pr = getPixelRatio();
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h);
      material.uniforms.uPixelRatio.value = pr;
      material.uniforms.uSizeScale.value = w < 768 ? 1.05 : 1.24;
      targetStage = computeTargetStage();
      targetScrollNorm = computeScrollNorm();
    };

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let prevTime = performance.now();
    let elapsed = 0;
    let spinAngle = 0;
    let smoothRotY = 0;
    let entranceElapsed = prefersReducedMotion ? 1.45 : 0;
    const ENTRANCE_DURATION = 1.45; // ~1.45s smooth scatter-to-merge convergence

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      elapsed += dt;

      if (!contextLost) {
        // Post-preloader scatter-to-merge entrance progression (0 = scattered -> 1 = merged rocket)
        if (!prefersReducedMotion) {
          if (startEntranceRef.current && entranceElapsed < ENTRANCE_DURATION) {
            entranceElapsed = Math.min(ENTRANCE_DURATION, entranceElapsed + dt);
          }
          const rawEntrance = Math.min(1, entranceElapsed / ENTRANCE_DURATION);
          // Smooth cubic-plus ease-out convergence from scattered space into retro rocket
          const mergedProgress = 1 - Math.pow(1 - rawEntrance, 3.2);
          material.uniforms.uEntranceScatter.value = 1 - mergedProgress;
        } else {
          material.uniforms.uEntranceScatter.value = 0;
        }

        // Measure real scroll delta directly in the rAF loop so zero scroll frames are ever dropped
        const currentScrollY = window.scrollY;
        const deltaScroll = currentScrollY - prevFrameScrollY;
        prevFrameScrollY = currentScrollY;

        if (Math.abs(deltaScroll) > 0.25) {
          targetStage = computeTargetStage();
          targetScrollNorm = computeScrollNorm();
        }

        const effectiveDelta = Math.abs(deltaScroll) + wheelImpulse * 0.45;
        const activeDir =
          Math.abs(deltaScroll) > 0.5
            ? deltaScroll >= 0
              ? 1
              : -1
            : wheelImpulse > 0.5
              ? wheelDir
              : smoothScrollDir;
        wheelImpulse = 0;

        const scrollSpeed = effectiveDelta / dt;
        const normalizedVel = Math.min(1.0, scrollSpeed / 2000);

        if (!prefersReducedMotion) {
          if (effectiveDelta > 0.5) {
            // Hold briefly across discrete mouse-wheel / trackpad ticks so pop-in builds smoothly without stuttering
            scrollHoldTimer = 0.13;
            smoothScrollDir = THREE.MathUtils.damp(
              smoothScrollDir,
              activeDir,
              10.0,
              dt,
            );
            kineticEnergy = THREE.MathUtils.damp(
              kineticEnergy,
              Math.max(0.18, normalizedVel),
              11.5,
              dt,
            );

            // Responsive pop-in energy (0.55 on gentle scroll up to 1.0 on brisk scroll)
            const popTarget = THREE.MathUtils.clamp(
              0.52 + scrollSpeed / 1200,
              0.52,
              1.0,
            );
            scrollPopEnergy = THREE.MathUtils.damp(
              scrollPopEnergy,
              Math.max(scrollPopEnergy, popTarget),
              12.0,
              dt,
            );
          } else if (scrollHoldTimer > 0) {
            scrollHoldTimer = Math.max(0, scrollHoldTimer - dt);
            kineticEnergy = THREE.MathUtils.damp(kineticEnergy, 0, 2.2, dt);
          } else {
            kineticEnergy = THREE.MathUtils.damp(kineticEnergy, 0, 3.6, dt);
            scrollPopEnergy = THREE.MathUtils.damp(scrollPopEnergy, 0, 3.4, dt);
          }
        } else {
          kineticEnergy = 0;
          scrollPopEnergy = 0;
        }

        const dampLambda = prefersReducedMotion ? 16 : 5.2;
        currentStage = THREE.MathUtils.damp(currentStage, targetStage, dampLambda, dt);
        smoothScrollNorm = THREE.MathUtils.damp(
          smoothScrollNorm,
          targetScrollNorm,
          5.0,
          dt,
        );

        pointer.smoothX = THREE.MathUtils.damp(pointer.smoothX, pointer.x, 10.5, dt);
        pointer.smoothY = THREE.MathUtils.damp(pointer.smoothY, pointer.y, 10.5, dt);
        const instantCursorSpeed = Math.min(4.0, pointer.pendingMove / dt);
        pointer.pendingMove = 0;
        smoothPointerSpeed = THREE.MathUtils.damp(
          smoothPointerSpeed,
          instantCursorSpeed,
          instantCursorSpeed > smoothPointerSpeed ? 12.0 : 3.6,
          dt,
        );

        material.uniforms.uModeBlend.value = 0.0;

        const clampedStage = Math.max(0, Math.min(stageList.length - 1, currentStage));
        const stageIdx = Math.min(stageList.length - 2, Math.floor(clampedStage));
        const rawFrac = clampedStage - stageIdx;
        const smoothFrac = rawFrac * rawFrac * (3 - 2 * rawFrac);

        if (Math.abs(clampedStage - lastBakedStage) > 0.00025) {
          lastBakedStage = clampedStage;
          const from = stageList[stageIdx];
          const to = stageList[stageIdx + 1];
          const fPos = from.positions;
          const tPos = to.positions;
          const fCol = from.colors;
          const tCol = to.colors;
          const fSize = from.sizes;
          const tSize = to.sizes;
          const fAlpha = from.alphas;
          const tAlpha = to.alphas;

          const inv = 1 - smoothFrac;
          const len3 = PARTICLE_COUNT * 3;
          for (let i = 0; i < len3; i++) {
            livePositions[i] = fPos[i] * inv + tPos[i] * smoothFrac;
            liveColors[i] = fCol[i] * inv + tCol[i] * smoothFrac;
          }
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            liveSizes[i] = fSize[i] * inv + tSize[i] * smoothFrac;
            liveAlphas[i] = fAlpha[i] * inv + tAlpha[i] * smoothFrac;
          }

          posAttr.needsUpdate = true;
          colAttr.needsUpdate = true;
          sizeAttr.needsUpdate = true;
          alphaAttr.needsUpdate = true;
        }

        const transitionPulse = Math.sin(rawFrac * Math.PI);
        material.uniforms.uSwirlAmount.value = prefersReducedMotion
          ? 0
          : transitionPulse * 0.4;
        material.uniforms.uVelocityScatter.value = kineticEnergy;
        material.uniforms.uScrollDir.value = smoothScrollDir;

        const isMobile = window.innerWidth < 1024;
        lerpStageTransform(
          isMobile ? MOBILE_STAGES : DESKTOP_STAGES,
          clampedStage,
          stageTransform,
        );

        // Project cursor NDC ray onto camera-facing plane at the active sculpture depth
        stageCenter.set(stageTransform.x, stageTransform.y, stageTransform.z);
        let hoverProx = 0;
        let hasHoverHit = false;
        if (!prefersReducedMotion && pointer.inside) {
          ndcPointer.set(pointer.smoothX, pointer.smoothY);
          camera.getWorldDirection(cameraDir);
          hoverPlane.setFromNormalAndCoplanarPoint(cameraDir, stageCenter);
          raycaster.setFromCamera(ndcPointer, camera);
          if (raycaster.ray.intersectPlane(hoverPlane, hoverWorldPoint)) {
            hasHoverHit = true;
            const distToCenter = hoverWorldPoint.distanceTo(stageCenter);
            const rawProx = THREE.MathUtils.clamp(
              1.0 - distToCenter / (isMobile ? 2.8 : 3.9),
              0.0,
              1.0,
            );
            hoverProx = rawProx * rawProx * (3 - 2 * rawProx);
          }
        }

        smoothHoverPop = THREE.MathUtils.damp(
          smoothHoverPop,
          hoverProx,
          hoverProx > smoothHoverPop ? 8.5 : 3.6,
          dt,
        );

        const targetHoverRipple =
          hoverProx * (0.42 + Math.min(0.9, smoothPointerSpeed * 0.55));
        smoothHoverRipple = THREE.MathUtils.damp(
          smoothHoverRipple,
          targetHoverRipple,
          targetHoverRipple > smoothHoverRipple ? 11.5 : 3.2,
          dt,
        );

        // Combined interactive hover pop (1.0 -> ~1.14–1.18) + scroll zoom pop-in (1.0 -> ~1.18–1.25)
        const hoverScaleBoost =
          smoothHoverPop * 0.14 + Math.min(0.04, smoothHoverRipple * 0.035);
        const targetScaleMultiplier = prefersReducedMotion
          ? 1.0
          : THREE.MathUtils.clamp(
              1.0 +
                scrollPopEnergy * 0.22 +
                transitionPulse * 0.055 +
                hoverScaleBoost,
              1.0,
              1.28,
            );
        const targetZPop = prefersReducedMotion
          ? 0.0
          : THREE.MathUtils.clamp(
              scrollPopEnergy * 1.2 +
                transitionPulse * 0.34 +
                smoothHoverPop * 0.56,
              0.0,
              1.55,
            );

        const scaleLambda =
          targetScaleMultiplier > smoothScaleMultiplier ? 9.5 : 3.6;
        const zLambda = targetZPop > smoothZPop ? 9.5 : 3.6;
        smoothScaleMultiplier = THREE.MathUtils.damp(
          smoothScaleMultiplier,
          targetScaleMultiplier,
          scaleLambda,
          dt,
        );
        smoothZPop = THREE.MathUtils.damp(smoothZPop, targetZPop, zLambda, dt);

        const hoverShiftX = hasHoverHit
          ? (hoverWorldPoint.x - stageTransform.x) * smoothHoverPop * 0.09
          : 0;
        const hoverShiftY = hasHoverHit
          ? (hoverWorldPoint.y - stageTransform.y) * smoothHoverPop * 0.09
          : 0;

        const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.12;
        const scrollVerticalDrift = prefersReducedMotion
          ? 0
          : Math.sin(smoothScrollNorm * Math.PI * 4.0) * 0.14;
        particleGroup.position.set(
          stageTransform.x + pointer.smoothX * 0.24 + hoverShiftX,
          stageTransform.y +
            floatY +
            scrollVerticalDrift +
            pointer.smoothY * 0.18 +
            hoverShiftY,
          stageTransform.z + smoothZPop,
        );
        particleGroup.scale.setScalar(
          stageTransform.scale * smoothScaleMultiplier,
        );

        const smoothstep01 = (edge0: number, edge1: number, x: number) => {
          const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
          return t * t * (3 - 2 * t);
        };
        const wrapAngle = (angle: number) =>
          Math.atan2(Math.sin(angle), Math.cos(angle));

        const heroFocus = smoothstep01(0.85, 0.2, Math.abs(clampedStage - 0));
        const astronautFocus = smoothstep01(
          0.85,
          0.25,
          Math.abs(clampedStage - 4),
        );
        const freeSpinWeight = 1 - Math.max(heroFocus, astronautFocus);

        if (!prefersReducedMotion) {
          spinAngle +=
            dt * (stageTransform.rotYSpeed + kineticEnergy * 0.8) * freeSpinWeight;
        }

        const freeYaw =
          stageTransform.baseRotY +
          spinAngle +
          pointer.smoothX * (0.18 + smoothHoverPop * 0.1);
        const heroYaw =
          stageTransform.baseRotY +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.18) +
          pointer.smoothX * (0.18 + smoothHoverPop * 0.1);
        const astronautYaw =
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.52) * 0.07) +
          pointer.smoothX * (0.12 + smoothHoverPop * 0.06);

        let targetRotY = freeYaw;
        if (heroFocus > 0.0001) {
          targetRotY += wrapAngle(heroYaw - targetRotY) * heroFocus;
        }
        if (astronautFocus > 0.0001) {
          targetRotY += wrapAngle(astronautYaw - targetRotY) * astronautFocus;
        }

        const rotDamp = 1 - Math.exp(-8.5 * dt);
        smoothRotY += wrapAngle(targetRotY - smoothRotY) * rotDamp;
        particleGroup.rotation.y = smoothRotY;
        particleGroup.rotation.x =
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.42) * 0.05) -
          pointer.smoothY * (0.12 + smoothHoverPop * 0.08) +
          kineticEnergy * smoothScrollDir * 0.12;
        particleGroup.rotation.z = prefersReducedMotion
          ? 0
          : -kineticEnergy * smoothScrollDir * 0.07;

        // Transform cursor world hit into particleGroup local space for exact GPU per-particle ripple/pop
        if (hasHoverHit && smoothHoverRipple > 0.002) {
          particleGroup.updateMatrixWorld();
          invGroupMatrix.copy(particleGroup.matrixWorld).invert();
          hoverLocalPoint.copy(hoverWorldPoint).applyMatrix4(invGroupMatrix);
          material.uniforms.uHoverLocal.value.copy(hoverLocalPoint);
          material.uniforms.uHoverStrength.value = smoothHoverRipple;
        } else {
          material.uniforms.uHoverStrength.value = 0;
        }

        // Synchronized subtle camera Z pull-in amplifying scroll + hover pop-in
        camera.position.z =
          9.2 -
          (prefersReducedMotion
            ? 0
            : smoothZPop * 0.38 + Math.sin(smoothScrollNorm * Math.PI) * 0.14);
        camera.position.y = prefersReducedMotion ? 0 : -smoothScrollNorm * 0.26;

        material.uniforms.uTime.value = elapsed;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    onReadyRef.current?.();
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
    />
  );
}
