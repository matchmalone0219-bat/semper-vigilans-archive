import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createFasciaEdges } from '@/lib/gear-batmobile-panel-edges';
import { cabinEnvironment, prepareCabinFinishes } from '@/lib/gear-batmobile-finishes';
import { useI18n } from '@/lib/i18n';
import { BATMOBILE_COPY as COPY, BATMOBILE_MEDIA } from '@/lib/gear-batmobile-data';
import { advanceNeedle, sampleCockpitMotion, type CockpitMotion } from '@/lib/gear-batmobile-motion';
import { createHoodHeat } from '@/lib/gear-batmobile-heat';

// The seated eye is expressed in the exported Gambody cabin's glTF coordinates.
const DRIVER_EYE = new THREE.Vector3(.506, 1.408, -.705);
const PITCH_DEFAULT = -.25;
const PITCH_MIN = THREE.MathUtils.degToRad(-55), PITCH_MAX = THREE.MathUtils.degToRad(40);
// Frame the cabin by horizontal field of view so wide desktops and portrait phones feel alike.
const HFOV = THREE.MathUtils.degToRad(78), VFOV_MIN = 44, VFOV_MAX = 72;
const ZOOM_MIN = .8, ZOOM_MAX = 1.8;

export type CockpitEngine = { lit: number; rpm: number; motion: CockpitMotion };

// Centres and radii follow the native dashboard (#2) and passenger instruments (#66).
type DialRole = 'tach' | 'speed' | 'aux';
const DIALS: { centre: [number, number, number]; normal: [number, number, number]; radius: number; role: DialRole; ivory?: boolean; settle: number }[] = [
  { centre: [0.5951, 0.9506, 0.0646], normal: [0, 0, -1], radius: 0.0452, role: 'tach', settle: 0 },
  { centre: [0.403, 0.9506, 0.0646], normal: [0, 0, -1], radius: 0.0452, role: 'speed', settle: 0 },
  { centre: [0.5001, 0.977, 0.0646], normal: [0, 0, -1], radius: 0.0263, role: 'aux', settle: 0.55 },
  // Two small auxiliary dials on the sloped fascia, inboard of the steering column.
  { centre: [-.58652, .78408, -.03004], normal: [.20, 0, -.98], radius: .028, role: 'aux', ivory: true, settle: .51 },
  { centre: [-.45012, .77418, .0034], normal: [.20, 0, -.98], radius: .032, role: 'aux', ivory: true, settle: .59 },
  { centre: [-0.895, 0.53075, -0.7057], normal: [0, 0.37, -0.93], radius: 0.0682, role: 'aux', settle: 0.45 },
  { centre: [-0.6961, 0.53075, -0.7057], normal: [0, 0.37, -0.93], radius: 0.0682, role: 'aux', settle: 0.62 },
];
// Needle travel, clockwise from twelve o'clock as the driver sees it.
const NEEDLE_REST = THREE.MathUtils.degToRad(-130), NEEDLE_MAX = THREE.MathUtils.degToRad(130);

// Printed scales, as on the car: white ticks and numerals over the needle's travel, the rev counter red from 7.
const SCALES: Record<DialRole, { labels: string[]; minors: number; redFrom?: number }> = {
  tach: { labels: ['0', '1', '2', '3', '4', '5', '6', '7', '8'], minors: 4, redFrom: 7 / 8 },
  speed: { labels: ['0', '40', '80', '120', '160'], minors: 3 },
  aux: { labels: ['0', '', '', '', '1'], minors: 1 },
};

/** The dial's face print on a transparent disc, drawn once per dial. */
function dialFace(role: DialRole, ivory = false) {
  const size = 256, c = size / 2, canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const { labels, minors, redFrom } = SCALES[role];
  const steps = (labels.length - 1) * (minors + 1);
  // Angles run clockwise from twelve o'clock, the needle's own convention.
  const at = (t: number) => NEEDLE_REST + (NEEDLE_MAX - NEEDLE_REST) * t;
  const point = (angle: number, r: number) => [c + Math.sin(angle) * r, c - Math.cos(angle) * r] as const;
  const ink = ivory ? '#292721' : '#e9e6db';
  g.fillStyle = ivory ? '#d9d5bd' : '#222326';
  g.beginPath(); g.arc(c, c, c * .97, 0, Math.PI * 2); g.fill();
  g.strokeStyle = ivory ? '#958e77' : '#555651'; g.lineWidth = 2;
  g.beginPath(); g.arc(c, c, c * .94, 0, Math.PI * 2); g.stroke();
  if (role === 'tach') {
    g.fillStyle = ink; g.textAlign = 'center'; g.font = '15px Arial';
    g.fillText('RPM × 1000', c, c * 1.57);
  }
  if (redFrom !== undefined) {
    g.strokeStyle = '#c4161c'; g.lineWidth = 10; g.beginPath();
    g.arc(c, c, c * 0.84, at(redFrom) - Math.PI / 2, at(1) - Math.PI / 2); g.stroke();
  }
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, major = i % (minors + 1) === 0, angle = at(t);
    const [x0, y0] = point(angle, c * (major ? 0.72 : 0.79)), [x1, y1] = point(angle, c * 0.9);
    g.strokeStyle = redFrom !== undefined && t >= redFrom ? '#e0262b' : ink;
    g.lineWidth = major ? 7 : 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${role === 'tach' ? 34 : 28}px "Helvetica Neue", Arial, sans-serif`;
  labels.forEach((label, i) => {
    if (!label) return;
    const [x, y] = point(at(i / (labels.length - 1)), c * 0.53);
    g.fillText(label, x, y);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
  // Lit by the cabin like paint; on ignition the backlight warms it through the emissive map.
  return new THREE.MeshStandardMaterial({
    map: texture, emissiveMap: texture, emissive: 0xffb27a, emissiveIntensity: 0,
    transparent: true, depthWrite: false, roughness: 0.55, metalness: 0, side: THREE.DoubleSide,
  });
}

// The passenger display recess on part 2 is 7.86 × 4.39 model mm, with clipped top corners.
function createDiagnosticDisplay() {
  const group = new THREE.Group();
  group.name = 'Passenger diagnostic display';
  const normal = new THREE.Vector3(.347427, .000148, -.937707).normalize();
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), normal).normalize();
  const up = normal.clone().cross(right);
  group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal));
  group.position.set(-1.007377, .824868, .023655)
    .addScaledVector(normal, .0005).addScaledVector(right, .006).addScaledVector(up, -.005);
  // Inset the active area beneath the upper and side lips as seen from the driver’s seat.
  group.scale.set(.140, .073, 1);
  const corners = [[0, 0], [1, 0], [1, .90], [.945, 1], [.055, 1], [0, .90]];
  const face = new THREE.BufferGeometry();
  face.setAttribute('position', new THREE.Float32BufferAttribute(corners.flatMap(([x, y]) => [x - .5, y - .5, 0]), 3));
  face.setAttribute('uv', new THREE.Float32BufferAttribute(corners.flat(), 2));
  face.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]);
  face.computeVertexNormals();
  const glass = new THREE.Mesh(face,
    new THREE.MeshStandardMaterial({ color: 0x161714, roughness: .2, metalness: .16 }));
  const canvas = document.createElement('canvas');
  canvas.width = 384; canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.strokeStyle = '#79451c'; ctx.lineWidth = 2;
  ctx.strokeRect(10, 12, 364, 168);
  for (const y of [48, 114]) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(374, y); ctx.stroke(); }
  ctx.fillStyle = '#ffb44e'; ctx.font = 'bold 22px monospace';
  ctx.fillText('SYSTEM MONITOR', 22, 37);
  ctx.font = '18px monospace'; ctx.fillText('ENGINE', 22, 78); ctx.fillText('ONLINE', 276, 78);
  ctx.fillText('RPM', 22, 153);
  for (let i = 0; i <= 20; i++) ctx.fillRect(95 + i * 13, 157, 2, i % 5 === 0 ? 10 : 5);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const print = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const text = new THREE.Mesh(glass.geometry, print); text.position.z = .0002;
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(.64, .060), new THREE.MeshBasicMaterial({ color: 0xffa333 }));
  bar.geometry.translate(.32, 0, 0); bar.position.set(-.25, -.29, .0004);
  group.add(glass, text, bar);
  function update(lit: number, rpm: number) {
    print.opacity = lit;
    bar.visible = lit > .1;
    bar.scale.x = .06 + THREE.MathUtils.clamp(rpm, 0, 1) * .94;
  }
  return { group, update };
}

/** Powered needles twitch during cranking, then settle with weight as the revs change. */
function createNeedles(reduceMotion: boolean) {
  const group = new THREE.Group();
  // A thin convex cover reflects the windows while the dark face and needle remain readable.
  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x030303, roughness: .105, metalness: 0, ior: 1.51,
    transparent: true, opacity: .64, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const lensGeometry = new THREE.SphereGeometry(1, 48, 12, 0, 2 * Math.PI, 0, Math.PI / 2);
  lensGeometry.rotateX(Math.PI / 2);
  const needles = DIALS.map((dial) => {
    const n = new THREE.Vector3(...dial.normal).normalize();
    // Twelve o'clock is world up projected onto the dial; "right" follows for a viewer looking along -n.
    const up = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize();
    const right = new THREE.Vector3().crossVectors(up, n);
    const pivot = new THREE.Group();
    pivot.matrix.makeBasis(right, up, n).setPosition(new THREE.Vector3(...dial.centre).addScaledVector(n, 0.003));
    pivot.matrixAutoUpdate = false;
    const length = dial.radius * 0.88, width = Math.max(0.0016, dial.radius * 0.075);
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute([0, -length * 0.22, 0, width, 0, 0, 0, length, 0, -width, 0, 0], 3));
    shape.setIndex([0, 1, 2, 0, 2, 3]);
    const material = new THREE.MeshBasicMaterial({ color: 0xa3141a, side: THREE.DoubleSide });
    const needle = new THREE.Mesh(shape, material);
    needle.rotation.z = -NEEDLE_REST;
    const faceMaterial = dialFace(dial.role, dial.ivory);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(dial.radius * 2, dial.radius * 2), faceMaterial);
    face.position.z = -0.0015;   // between the model's dial and the needle
    face.renderOrder = 1;
    const cap = new THREE.Mesh(new THREE.CircleGeometry(dial.radius * 0.12, 20), new THREE.MeshBasicMaterial({ color: 0x1c1f22, side: THREE.DoubleSide }));
    cap.position.z = 0.0005;
    if (dial.role === 'tach' || dial.role === 'speed') {
      const lens = new THREE.Mesh(lensGeometry, lensMaterial);
      lens.scale.set(dial.radius * .985, dial.radius * .985, dial.radius * .065);
      lens.position.z = .001; lens.renderOrder = 2;
      pivot.add(lens);
    }
    pivot.add(face, needle, cap); group.add(pivot);
    return { dial, needle, material, faceMaterial, angle: NEEDLE_REST, velocity: 0, settleProgress: 0 };
  });
  let clock = 0;
  // Needles are painted red like the car's; powered ones glow (MeshBasicMaterial ignores lighting).
  const dim = new THREE.Color(0xa3141a), bright = new THREE.Color(0xff4a32);
  /** Advances the needles; returns whether any is still moving. */
  function update(dt: number, { lit, rpm, motion }: CockpitEngine, now: number) {
    clock += dt;
    const age = Math.max(0, (now - motion.since) / 1000), running = lit > 0 && motion.phase !== 'cranking';
    let moving = false;
    for (const item of needles) {
      const span = NEEDLE_MAX - NEEDLE_REST;
      let goal = NEEDLE_REST;
      if (running) {
        item.settleProgress = Math.min(1, item.settleProgress + dt / 2.2);
        if (item.dial.role === 'tach') {
          const catchLift = !reduceMotion && motion.phase === 'catching' ? .12 * Math.sin(age * 15) * Math.exp(-age * 5) : 0;
          const tremble = !reduceMotion && rpm < .2 ? Math.sin(clock * 23) * .012 : 0;
          goal += span * (.06 + rpm * .9 + catchLift) + tremble;
        } else if (item.dial.role === 'aux') goal += span * item.dial.settle * (reduceMotion ? 1 : item.settleProgress);
      } else {
        item.settleProgress = 0;
        if (lit > 0 && item.dial.role !== 'speed') goal += span * (reduceMotion ? .02 : .018 + Math.sin(age * 28) * .009);
      }
      goal = THREE.MathUtils.clamp(goal, NEEDLE_REST, NEEDLE_MAX);
      const next = reduceMotion ? { position: goal, velocity: 0 }
        : advanceNeedle(item.angle, item.velocity, goal, dt, goal < item.angle);
      item.angle = THREE.MathUtils.clamp(next.position, NEEDLE_REST, NEEDLE_MAX);
      item.velocity = item.angle === next.position ? next.velocity : 0;
      if (Math.abs(goal - item.angle) > 1e-4 || Math.abs(item.velocity) > 1e-3) moving = true;
      item.needle.rotation.z = -item.angle;
      item.material.color.copy(dim).lerp(bright, lit);
      item.faceMaterial.emissiveIntensity = lit * .55;
    }
    return moving || (lit > 0 && !reduceMotion);
  }
  return { group, update };
}
export default function GearBatmobileCockpit({ active, engine }: { active: boolean; engine: CockpitEngine }) {
  const { locale } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const current = useRef({ active, locale, engine });
  current.current = { active, locale, engine };
  const wakeRef = useRef<() => void>(() => {});
  const actions = useRef<{ reset: () => void; resize: () => void } | null>(null);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<'light' | 'loading' | 'ultra'>('light');
  const upgradeRef = useRef<() => void>(() => {});
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
    catch { setFailed(true); setLoading(false); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x11171c);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    element.append(renderer.domElement);
    const scene = new THREE.Scene();
    const environment = cabinEnvironment(renderer);
    scene.environment = environment.texture;
    scene.add(new THREE.HemisphereLight(0xe6edf5, 0x4a4540, 1.04));
    const key = new THREE.DirectionalLight(0xfff2df, 2.0);
    key.position.set(-2.6, 3.8, 2.7); key.target.position.set(0, .7, -.55);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: .5, far: 9 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = .003; key.shadow.bias = -.00035;
    key.shadow.autoUpdate = false;
    scene.add(key, key.target);
    const fill = new THREE.DirectionalLight(0xd5e3ef, .38);
    fill.position.set(2, 2, -3); scene.add(fill);
    const camera = new THREE.PerspectiveCamera(60, 1, .01, 40);
    camera.position.copy(DRIVER_EYE);
    camera.rotation.order = 'YXZ';
    // Seated eye position; the engine's vibration is added on top of it each frame.
    const eye = camera.position.clone();
    // Current view eases towards the target; drag release keeps a decaying velocity.
    const view = { yaw: 0, pitch: PITCH_DEFAULT, zoom: 1 };
    const target = { ...view };
    const velocity = { yaw: 0, pitch: 0 };
    const held = new Set<string>();
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch: { distance: number; zoom: number } | null = null;
    let baseFov = 60;
    let lastMove = 0, frame = 0, lastTime = 0, ready = false, disposed = false, sector = '';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const objects: THREE.Object3D[] = [];
    const needles = createNeedles(reduceMotion);
    const diagnostic = createDiagnosticDisplay();
    const fasciaEdges = createFasciaEdges();
    scene.add(needles.group, diagnostic.group, fasciaEdges); objects.push(needles.group, diagnostic.group, fasciaEdges);
    const hoodHeat = createHoodHeat(renderer, reduceMotion); scene.add(hoodHeat.group);
    let needlesMoving = false, heatMoving = false;
    // Instrument materials, found by name once the model loads.
    const readouts: THREE.MeshStandardMaterial[] = [], gauges: THREE.MeshStandardMaterial[] = [];
    function release(object: THREE.Object3D) {
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      object.traverse(child => {
        if (!(child instanceof THREE.Mesh)) return;
        geometries.add(child.geometry);
        for (const material of Array.isArray(child.material) ? child.material : [child.material]) {
          materials.add(material);
          for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
        }
      });
      geometries.forEach(value => value.dispose()); materials.forEach(value => value.dispose()); textures.forEach(value => value.dispose());
    }
    function announce() {
      if (!status.current || !ready) return;
      const degrees = ((THREE.MathUtils.radToDeg(-view.yaw) % 360) + 540) % 360 - 180;
      const zh = current.current.locale === 'zh';
      const next = Math.abs(degrees) <= 30 ? (zh ? '正前方' : 'Forward') : Math.abs(degrees) >= 150 ? (zh ? '后方' : 'Behind')
        : degrees < 0 ? (zh ? '左侧' : 'Left') : (zh ? '右侧' : 'Right');
      if (next !== sector) { sector = next; status.current.textContent = next; }
    }
    function draw(now = performance.now()) {
      // The car faces +Z while a three.js camera looks down -Z, so yaw 0 is offset by half a turn.
      const { lit, rpm, motion } = current.current.engine;
      diagnostic.update(lit, rpm);
      const movement = sampleCockpitMotion(motion, rpm, now, reduceMotion);
      heatMoving = hoodHeat.update(current.current.engine, now);
      camera.position.copy(eye);
      camera.position.x += movement.x; camera.position.y += movement.y; camera.position.z += movement.z;
      camera.rotation.set(view.pitch + movement.pitch, view.yaw + Math.PI, movement.roll);
      for (const material of readouts) material.emissiveIntensity = lit * (1.2 + rpm * 1.6);
      // Gauge faces only warm up faintly; the readouts carry the light.
      for (const material of gauges) material.emissiveIntensity = lit * (.04 + rpm * .12);
      const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov) / 2) / view.zoom));
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      if (ready && !disposed && current.current.active && element!.clientWidth && element!.clientHeight) {
        renderer.render(scene, camera); hoodHeat.render(camera);
      }
      announce();
    }
    function tick(time: number) {
      frame = 0;
      // Controls and the exact damped spring use elapsed time, including sparse rendered frames.
      const dt = Math.max(0, lastTime ? (time - lastTime) / 1000 : 1 / 60); lastTime = time;
      if (held.size) {
        const turn = 1.6 * dt, tilt = 1.1 * dt;
        if (held.has('ArrowLeft')) target.yaw += turn;
        if (held.has('ArrowRight')) target.yaw -= turn;
        if (held.has('ArrowUp')) target.pitch += tilt;
        if (held.has('ArrowDown')) target.pitch -= tilt;
      }
      if (!pointers.size && (velocity.yaw || velocity.pitch)) {
        // Preserve the drag's bounded step after a stalled frame; held keys still use elapsed time above.
        const inertiaDt = Math.min(.05, dt);
        target.yaw += velocity.yaw * inertiaDt; target.pitch += velocity.pitch * inertiaDt;
        const decay = Math.exp(-inertiaDt * 4.5);
        velocity.yaw *= decay; velocity.pitch *= decay;
        if (Math.hypot(velocity.yaw, velocity.pitch) < .01) velocity.yaw = velocity.pitch = 0;
      }
      target.pitch = THREE.MathUtils.clamp(target.pitch, PITCH_MIN, PITCH_MAX);
      const ease = reduceMotion ? 1 : 1 - Math.exp(-dt * 14);
      view.yaw += (target.yaw - view.yaw) * ease;
      view.pitch += (target.pitch - view.pitch) * ease;
      view.zoom += (target.zoom - view.zoom) * ease;
      const settled = Math.abs(target.yaw - view.yaw) < 1e-4 && Math.abs(target.pitch - view.pitch) < 1e-4 && Math.abs(target.zoom - view.zoom) < 1e-4;
      if (settled) { view.yaw = target.yaw; view.pitch = target.pitch; view.zoom = target.zoom; }
      needlesMoving = needles.update(dt, current.current.engine, time);
      draw(time);
      const engineOn = current.current.engine.lit > 0;
      if (current.current.active && (!settled || held.size || velocity.yaw || velocity.pitch || needlesMoving || heatMoving || (engineOn && !reduceMotion))) frame = requestAnimationFrame(tick);
      else lastTime = 0;
    }
    function wake() { if (!frame && !disposed) frame = requestAnimationFrame(tick); }
    wakeRef.current = wake;
    function reset() {
      // Return along the shortest turn instead of unwinding full revolutions.
      target.yaw = view.yaw - (((view.yaw % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      target.pitch = PITCH_DEFAULT; target.zoom = 1; velocity.yaw = velocity.pitch = 0; sector = '';
      wake();
    }
    function resize() {
      if (!element!.clientWidth || !element!.clientHeight || disposed) return;
      renderer.setSize(element!.clientWidth, element!.clientHeight);
      camera.aspect = element!.clientWidth / element!.clientHeight;
      baseFov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(HFOV / 2) / camera.aspect)), VFOV_MIN, VFOV_MAX);
      camera.fov = 0; // draw() below recomputes the projection for the new aspect
      draw();
    }
    const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(element);
    function zoom(value: number) { target.zoom = THREE.MathUtils.clamp(value, ZOOM_MIN, ZOOM_MAX); wake(); }
    function down(event: PointerEvent) {
      if (!ready || !current.current.active || (event.pointerType === 'mouse' && event.button !== 0)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      element!.setPointerCapture(event.pointerId);
      element!.focus({ preventScroll: true });
      velocity.yaw = velocity.pitch = 0; lastMove = performance.now();
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: target.zoom };
      }
    }
    function move(event: PointerEvent) {
      const previous = pointers.get(event.pointerId);
      if (!previous || !current.current.active) return;
      const next = { x: event.clientX, y: event.clientY };
      pointers.set(event.pointerId, next);
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        zoom(pinch.zoom * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, pinch.distance));
        return;
      }
      // Drag the scene: one stage height of travel turns roughly one field of view.
      const scale = THREE.MathUtils.degToRad(camera.fov) / element!.clientHeight;
      const dx = (next.x - previous.x) * scale, dy = (next.y - previous.y) * scale;
      target.yaw += dx; target.pitch += dy;
      const now = performance.now(), elapsed = Math.max(8, now - lastMove) / 1000; lastMove = now;
      velocity.yaw = velocity.yaw * .6 + dx / elapsed * .4; velocity.pitch = velocity.pitch * .6 + dy / elapsed * .4;
      wake();
    }
    function up(event: PointerEvent) {
      if (!pointers.delete(event.pointerId)) return;
      if (pointers.size < 2) pinch = null;
      // A pause before release means the viewer meant to stop there.
      if (performance.now() - lastMove > 90 || reduceMotion) velocity.yaw = velocity.pitch = 0;
      wake();
    }
    function wheel(event: WheelEvent) {
      if (!ready || !current.current.active) return;
      event.preventDefault();
      zoom(target.zoom * Math.exp(-event.deltaY * .0012));
    }
    function keydown(event: KeyboardEvent) {
      if (!ready || !current.current.active) return;
      if (event.key === 'Home') { event.preventDefault(); reset(); return; }
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault(); held.add(event.key); wake();
    }
    function keyup(event: KeyboardEvent) { held.delete(event.key); }
    function blur() { held.clear(); }
    function lost() { if (!disposed) { setFailed(true); setLoading(false); } }
    element.addEventListener('pointerdown', down); element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up); element.addEventListener('pointercancel', up); element.addEventListener('lostpointercapture', up);
    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('keydown', keydown); element.addEventListener('keyup', keyup); element.addEventListener('blur', blur);
    renderer.domElement.addEventListener('webglcontextlost', lost);
    actions.current = { reset, resize }; resize();
    let model: THREE.Object3D | null = null;
    function prepare(root: THREE.Object3D) {
      prepareCabinFinishes(root);
      key.shadow.needsUpdate = true;
      readouts.length = 0; gauges.length = 0;
      root.traverse(object => {
        // Matte body panels and the black steel floor should stay dark rather than mirror the room light.
        if (object instanceof THREE.Mesh && ['body', 'frame'].includes(object.userData.surface))
          for (const material of Array.isArray(object.material) ? object.material : [object.material])
            if (material instanceof THREE.MeshStandardMaterial) material.envMapIntensity = .12;
        if (object instanceof THREE.Mesh)
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
            if (!(material instanceof THREE.MeshStandardMaterial)) continue;
            if ((material.name === 'Lit readout' || material.name === 'Amber pilot lens') && !readouts.includes(material)) {
              material.emissive.set(0xffa126); material.emissiveIntensity = 0; readouts.push(material);
            }
            if (material.name === 'Gauge face' && !gauges.includes(material)) { material.emissive.set(0xff8a3d); material.emissiveIntensity = 0; gauges.push(material); }
          }
        if (!(object instanceof THREE.Mesh) || object.userData.surface !== 'glass') return;
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
          if (!(material instanceof THREE.MeshPhysicalMaterial)) continue;
          material.transmission = 0; material.transparent = true; material.opacity = .16;
          material.depthWrite = false; material.side = THREE.DoubleSide;
          material.metalness = 0; material.roughness = .18; material.color.set(0x8995a0);
        }
      });
    }
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${BATMOBILE_MEDIA}/cockpit.glb`).then(gltf => {
      if (disposed) { release(gltf.scene); return; }
      prepare(gltf.scene);
      model = gltf.scene; objects.push(gltf.scene); scene.add(gltf.scene); ready = true;
      setLoading(false); resize();
    }).catch(() => { if (!disposed) { setFailed(true); setLoading(false); } });
    // High-detail upgrade: decoded in workers and compiled before the swap, so the cabin never blanks or stalls.
    let upgrading = false;
    upgradeRef.current = () => {
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (upgrading || saveData || !ready || disposed) return;
      upgrading = true; setDetail('loading');
      // eslint-disable-next-line react-hooks/rules-of-hooks -- Meshopt worker setup is not a React Hook.
      MeshoptDecoder.useWorkers?.(2);
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${BATMOBILE_MEDIA}/cockpit-ultra.glb`).then(async gltf => {
        if (disposed) { release(gltf.scene); return; }
        const previous = model;
        const previousReadouts = [...readouts], previousGauges = [...gauges];
        prepare(gltf.scene);
        // Readouts and gauges keep their current glow through the swap.
        for (const m of readouts) m.emissiveIntensity = previousReadouts[0]?.emissiveIntensity ?? 0;
        for (const m of gauges) m.emissiveIntensity = previousGauges[0]?.emissiveIntensity ?? 0;
        gltf.scene.visible = false; scene.add(gltf.scene);
        await renderer.compileAsync?.(scene, camera);
        if (disposed) return;
        gltf.scene.visible = true;
        if (previous) { scene.remove(previous); objects.splice(objects.indexOf(previous), 1); release(previous); }
        model = gltf.scene; objects.push(gltf.scene); key.shadow.needsUpdate = true;
        setDetail('ultra'); wake();
      }).catch(() => { if (!disposed) { setDetail('light'); upgrading = false; } });
    };
    return () => {
      disposed = true; actions.current = null; pointers.clear(); held.clear(); cancelAnimationFrame(frame); resizeObserver.disconnect();
      element.removeEventListener('pointerdown', down); element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up); element.removeEventListener('pointercancel', up); element.removeEventListener('lostpointercapture', up);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('keydown', keydown); element.removeEventListener('keyup', keyup); element.removeEventListener('blur', blur);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      hoodHeat.dispose(); objects.forEach(release); key.shadow.dispose(); environment.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, []);
  useEffect(() => { if (active && !loading && !failed) { actions.current?.resize(); actions.current?.reset(); } }, [active, loading, failed]);
  useEffect(() => { wakeRef.current(); }, [engine.lit, engine.rpm, engine.motion, active]);
  useEffect(() => { if (active && !loading && !failed) upgradeRef.current(); }, [active, loading, failed]);
  return <div data-detail={detail}>
    {detail === 'loading' ? <p className="gear-batmobile-cockpit-detail" aria-hidden="true">{COPY.detail[locale]}</p> : null}
    <div ref={host} className="gear-batmobile-cockpit-stage" tabIndex={0} role="group" aria-label={`${COPY.enter[locale]} · ${COPY.head[locale]}`} />
    <p ref={status} className="gear-batmobile-cockpit-status" role="status">{failed ? COPY.unavailable[locale] : loading ? COPY.loading[locale] : ''}</p>
    <div className="gear-batmobile-cockpit-controls">
      <button type="button" disabled={loading || failed} onClick={() => actions.current?.reset()}>{COPY.reset[locale]}</button>
    </div>
  </div>;
}
