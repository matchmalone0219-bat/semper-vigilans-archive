// The rear engine taken apart: the car's own engine housing (from the model) lifts away from a V8 built from code to
// the GM LS3's dimensions (src/lib/gear-batmobile-v8.ts). The crank angle is the one input; pistons, rods, crank,
// cam, pushrods and valves are all posed from it, and the stroke readout comes from the same function.
// Renders on demand: while running, while the camera or housing moves, and on resize.
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Pause, Play } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { BATMOBILE_MEDIA } from '@/lib/gear-batmobile-data';
import {
  BANK_AXIS, COMPRESSION_HEIGHT, CRANK_RADIUS, FIRING_ORDER, LS3, PIN_PHASE, PISTON_TRAVEL, VALVE_EVENTS,
  bankOf, cyclePhase, cylinderZ, piston, pushrodRise, sparkGlow, strokeOf, valveLift, type Cylinder, type Stroke,
} from '@/lib/gear-batmobile-v8';
import './gear-batmobile-v8.css';

// A light Gambody housing shows first; the full source surface replaces it once it has loaded.
const SHELL = `${BATMOBILE_MEDIA}/engine-shell.glb`;
const SHELL_DETAIL = `${BATMOBILE_MEDIA}/engine-shell-detail.glb`;
// The Gambody casting is bored to the same LS3 mechanism: its deck is 0.224 units up the bank axis, with 0.148
// between cylinders. Only placement and spacing fit the prop; bore, stroke, rod and every angle retain their ratios.
// The source assembly and matching bore cuts are recorded in output/batmobile-gambody-rebuild-20261116/stage/.
const ENGINE_AT = new THREE.Vector3(0, 0.72, -1.602);
const ENGINE_SCALE = 0.224 / LS3.deck;
const SPACING = 0.148 / ENGINE_SCALE;
// The accessory belt, in housing units: the plane it runs in (distance towards the tail) and the three wheels it goes
// round. All three centres follow the new casting, including its lower drive wheel. The drive follows the crank;
// each accessory turns drive radius / its own radius times per crank turn.
const BELT_PLANE = 1.93;
const BELT_WIDTH = 0.06;
const BELT_THICKNESS = 0.016;
const BELT_TOOTH_DEPTH = 0.003;
const BELT_GAP = 0.001;
const CRANK_PULLEY: Wheel = { x: 0.26, y: 0.6370794, r: 0.068 };
const BELT_PULLEYS: Record<'large' | 'small', Wheel> = {
  large: { x: 0.34, y: 0.91712, r: 0.068 }, small: { x: 0.2208, y: 0.8489852, r: 0.047 },
};
// Timing sprockets in millimetres: 2:1, so the cam turns once for two turns of the crank.
const TIMING = { crank: 24, cam: 48 };
const cylinderAt = (c: Cylinder) => cylinderZ(c) * (SPACING / LS3.boreSpacing);
const OPEN_LIFT = 1.1;
// The rebuilt core comes apart in layers as the housing lifts: valve covers go highest, then the heads, and the
// block stays where it is as a ghost around the crank and pistons. Factors are lift relative to the housing's own
// (-1 = stays put), so the covers stop about 0.33 above the engine and the heads about 0.18, still in frame.
/** Part id of a housing node: the loader appends _1 when a node and its mesh share a name. */
const partId = (name: string) => name.replace(/_\d+$/, '');
const LAYER_LIFT: Record<string, number> = {
  valve_cover_L: -0.7, valve_cover_R: -0.7, cover_gasket_L: -0.84, cover_gasket_R: -0.84,
  coil_rail_L: -0.7, coil_rail_R: -0.7, connector_block_L: -0.7, connector_block_R: -0.7,
  connector_tabs_L: -0.7, connector_tabs_R: -0.7,
  coil_fasteners_L: -0.7, coil_fasteners_R: -0.7,
  head_L: -0.84, head_R: -0.84, head_gasket_L: -1, head_gasket_R: -1, block: -1,
}; // how far the housing rises when fully open, in housing units
// Demonstration speed: slow enough to follow one cylinder through its cycle.
const DEMO_DEG_PER_S = 120;
// Power: the slowed engine reads smoothly at 30 frames a second, so while it only runs (nobody turning the camera,
// nothing else easing) frames are capped there and drawn at a lower resolution; a pause redraws at full sharpness.
// A 120 Hz laptop screen would otherwise redraw the whole scene 120 times a second.
const RUN_FPS = 30;
const SHARP_RATIO = 1.5, RUNNING_RATIO = 1;
const ACCENT = new THREE.Color('#ff8a3d');

type ViewId = 'quarter' | 'front' | 'side';
const VIEWS: Record<ViewId, { position: [number, number, number]; target: [number, number, number] }> = {
  quarter: { position: [1.65, 1.4, -3.15], target: [0, 0.68, -1.48] },
  front: { position: [0, 0.82, -3.5], target: [0, 0.68, -1.48] },
  side: { position: [2.5, 0.9, -1.5], target: [0, 0.68, -1.5] },
};

const COPY = {
  loading: { zh: '正在载入引擎…', en: 'Loading the engine…' },
  failed: { zh: '引擎三维模型暂时无法显示，可返回车外继续查看。', en: 'The engine model is unavailable. Return to the car to continue.' },
  basis: {
    zh: '电影把这台后置 V8 直接露在后轮上方——布鲁斯在韦恩塔地下亲手改装时没有为它加装罩壳，点火时的嘶鸣与尾焰成了冰山俱乐部后巷那场追逐的开场。片方未公开引擎的具体型号，内部八缸联动按经典美式 V8（GM LS3，发火顺序 1-8-7-2-6-5-4-3）比例还原。',
    en: 'The film leaves this rear V8 exposed over the rear axle—Bruce built it beneath Wayne Tower without a cover, and its ignition scream and tailpipe flame open the chase behind the Iceberg Lounge. No factory engine model is published; the internal eight-cylinder motion is modeled on a classic American V8 (GM LS3, firing order 1-8-7-2-6-5-4-3).',
  },
  run: { zh: '运转', en: 'Run' },
  pause: { zh: '暂停', en: 'Pause' },
  slow: { zh: '放慢演示', en: 'Slowed down' },
  crank: { zh: '曲轴转角', en: 'Crank angle' },
  housing: { zh: '外壳', en: 'Housing' },
  closed: { zh: '合上', en: 'Closed' },
  glass: { zh: '透视', en: 'See-through' },
  opened: { zh: '移开', en: 'Lifted off' },
  order: { zh: '发火顺序 · 点选气缸', en: 'Firing order · pick a cylinder' },
  cylinder: { zh: '气缸', en: 'Cylinder' },
  views: { zh: '视角', en: 'View' },
  quarter: { zh: '斜前方', en: 'Three-quarter' },
  front: { zh: '曲轴端', en: 'Crank end' },
  side: { zh: '侧面', en: 'Side' },
  links: {
    zh: `皮带与正时：外露端面的三只皮带轮由同一条皮带联动（大轮每圈曲轴转 ${(CRANK_PULLEY.r / BELT_PULLEYS.large.r).toFixed(2)} 圈，小轮转 ${(CRANK_PULLEY.r / BELT_PULLEYS.small.r).toFixed(2)} 圈），这正是后方俯拍或尾随镜头里最先进入画面的机械运转；壳体内部则靠正时链条带动凸轮轴，以曲轴一半的转速控制气门开合。`,
    en: `Belt & timing: the three exposed front pulleys share one drive belt (the large wheel turns ${(CRANK_PULLEY.r / BELT_PULLEYS.large.r).toFixed(2)} times and the small wheel ${(CRANK_PULLEY.r / BELT_PULLEYS.small.r).toFixed(2)} times per crank turn)—the first moving detail seen in rear tracking shots. Inside the block, the timing chain drives the cam at half crank speed to open and close the valves.`,
  },
  tour: { zh: '自动导览中 · 任意操作即可接管', en: 'Touring · any input takes over' },
} as const;
const STROKE_NAME: Record<Stroke, { zh: string; en: string }> = {
  intake: { zh: '进气', en: 'Intake' },
  compression: { zh: '压缩', en: 'Compression' },
  power: { zh: '做功', en: 'Power' },
  exhaust: { zh: '排气', en: 'Exhaust' },
};
const STROKE_NOTE: Record<Stroke, { zh: string; en: string }> = {
  intake: { zh: '活塞下行，进气门打开，为这轮点火吸入油气混合气。', en: 'The piston drops and the intake valve opens, drawing in the air-fuel charge.' },
  compression: { zh: '进排气门同时闭合，活塞上行将混合气压紧，等待点火。', en: 'Both valves shut; the rising piston compresses the charge ahead of ignition.' },
  power: { zh: '火花塞点火，燃烧把活塞推下去驱动曲轴——车尾轰鸣与爆发力就来自这一刻。', en: 'The plug fires and drives the piston down to turn the crank—the source of the rear-engine roar.' },
  exhaust: { zh: '排气门打开，活塞上行将废气推入后置直排管路与尾喷口。', en: 'The exhaust valve opens and the rising piston pushes burnt gas out toward the rear pipes and tail nozzle.' },
};
// Tour: what the page does on its own, a step every few seconds, until any input hands control over.
const TOUR: { view: ViewId; open: number; cylinder: Cylinder }[] = [
  { view: 'quarter', open: 0, cylinder: 1 },
  { view: 'quarter', open: 0.5, cylinder: 1 },
  { view: 'quarter', open: 1, cylinder: 1 },
  { view: 'front', open: 1, cylinder: 1 },
  { view: 'front', open: 1, cylinder: 8 },
  { view: 'side', open: 1, cylinder: 7 },
  { view: 'quarter', open: 1, cylinder: 2 },
];
const TOUR_STEP_MS = 5200, TOUR_IDLE_MS = 25000;

const rad = THREE.MathUtils.degToRad;
/** Unit vector in the crank plane at an angle from straight up, positive towards the left bank (+x). */
const dir2 = (deg: number) => new THREE.Vector3(Math.sin(rad(deg)), Math.cos(rad(deg)), 0);
const UP = new THREE.Vector3(0, 1, 0);
function alongY(object: THREE.Object3D, direction: THREE.Vector3) { object.quaternion.setFromUnitVectors(UP, direction.clone().normalize()); }

type Wheel = { x: number; y: number; r: number };
/** A closed belt or chain around wheels listed counter-clockwise: evenly sampled, with a lookup by distance along it. */
function loopPath(wheels: Wheel[], step: number) {
  const n = wheels.length;
  const runs = wheels.map((a, i) => {
    const b = wheels[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), k = (a.r - b.r) / L;
    const ux = dx / L, uy = dy / L, s = Math.sqrt(1 - k * k), nx = k * ux + s * uy, ny = k * uy - s * ux; // outward tangent normal
    return { from: [a.x + a.r * nx, a.y + a.r * ny], to: [b.x + b.r * nx, b.y + b.r * ny], angle: Math.atan2(ny, nx) };
  });
  const points: [number, number][] = [];
  runs.forEach((run, i) => {
    const length = Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]), count = Math.max(1, Math.round(length / step));
    for (let j = 0; j < count; j++) points.push([run.from[0] + (run.to[0] - run.from[0]) * j / count, run.from[1] + (run.to[1] - run.from[1]) * j / count]);
    const wheel = wheels[(i + 1) % n], next = runs[(i + 1) % n];
    let sweep = next.angle - run.angle; while (sweep < 0) sweep += Math.PI * 2;
    const arcCount = Math.max(1, Math.round(sweep * wheel.r / step));
    for (let j = 0; j < arcCount; j++) { const a = run.angle + sweep * j / arcCount; points.push([wheel.x + wheel.r * Math.cos(a), wheel.y + wheel.r * Math.sin(a)]); }
  });
  const lengths = [0];
  for (let i = 1; i <= points.length; i++) { const a = points[i - 1], b = points[i % points.length]; lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = lengths[points.length];
  /** Position and unit tangent at a distance along the loop (wraps). */
  function at(distance: number) {
    const d = ((distance % total) + total) % total;
    let lo = 0, hi = points.length;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (lengths[mid] <= d) lo = mid; else hi = mid; }
    const a = points[lo], b = points[(lo + 1) % points.length], span = lengths[lo + 1] - lengths[lo] || 1, t = (d - lengths[lo]) / span;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / span, ty: (b[1] - a[1]) / span };
  }
  return { points, total, at };
}
/** Links or cogs riding a loop in the xy plane at a fixed z: one instanced box each, moved by a distance offset. */
function makeRunner(path: ReturnType<typeof loopPath>, pitch: number, size: [number, number, number], outset: number, z: number, material: THREE.Material) {
  const count = Math.max(1, Math.round(path.total / pitch)), spacing = path.total / count;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material, count);
  const matrix = new THREE.Matrix4();
  function update(offset: number) {
    for (let i = 0; i < count; i++) {
      const p = path.at(i * spacing + offset);
      // local x along the run, local y outward; -z keeps this basis right-handed without moving the symmetric boxes
      matrix.set(p.tx, p.ty, 0, p.x + p.ty * outset, p.ty, -p.tx, 0, p.y - p.tx * outset, 0, 0, -1, z, 0, 0, 0, 1);
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { mesh, update };
}

type Built = {
  group: THREE.Group;
  crank: THREE.Group;
  cylinders: {
    c: Cylinder; axis: THREE.Vector3; z: number;
    piston: THREE.Mesh; rod: THREE.Mesh; flash: THREE.Mesh;
    valves: { kind: 'intake' | 'exhaust'; mesh: THREE.Group; rest: THREE.Vector3; pushrod: THREE.Mesh; pushrodRest: THREE.Vector3; pushrodAxis: THREE.Vector3; pushrodLength: number; rocker: THREE.Mesh; spring: THREE.Mesh; lobe: THREE.Mesh; centre: number }[];
  }[];
  cam: THREE.Group;
  camSprocket: THREE.Group;
  chain: { update: (offset: number) => void };
  materials: { piston: THREE.MeshStandardMaterial; pistonPicked: THREE.MeshStandardMaterial; flash: THREE.MeshBasicMaterial[] };
};

/** The LS3's moving parts and their housings, in millimetres, crank axis on z with cylinder 1 at z = 0. */
function buildEngine(): Built {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x8e959b, metalness: 0.85, roughness: 0.42, envMapIntensity: 0.6 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3c4247, metalness: 0.7, roughness: 0.5 });
  const alloy = new THREE.MeshStandardMaterial({ color: 0xb9bdbf, metalness: 0.6, roughness: 0.45 });
  const pistonPicked = new THREE.MeshStandardMaterial({ color: 0xf1ece0, metalness: 0.3, roughness: 0.4, emissive: 0x2a2620 });
  const liner = new THREE.MeshStandardMaterial({ color: 0x9fb4c2, metalness: 0, roughness: 0.15, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const lastZ = cylinderAt(8), firstZ = cylinderAt(1);

  // Crankshaft: five main journals, four pins on the cross-plane phases, a web either side of each pin.
  const crank = new THREE.Group();
  const journal = new THREE.CylinderGeometry(32, 32, 26, 40); journal.rotateX(Math.PI / 2);
  const pinGeometry = new THREE.CylinderGeometry(27, 27, 50, 36); pinGeometry.rotateX(Math.PI / 2);
  const web = new THREE.BoxGeometry(78, CRANK_RADIUS + 70, 14);
  for (let i = 0; i <= 4; i++) {
    const m = new THREE.Mesh(journal, steel); m.position.z = 0.5 * SPACING - i * SPACING; crank.add(m);
  }
  PIN_PHASE.forEach((phase, p) => {
    const at = dir2(phase).multiplyScalar(CRANK_RADIUS);
    const z = -p * SPACING;
    const pin = new THREE.Mesh(pinGeometry, steel); pin.position.set(at.x, at.y, z); crank.add(pin);
    for (const side of [-1, 1]) {
      // Each web reaches from the axis past the pin, with the counterweight end opposite.
      const w = new THREE.Mesh(web, steel);
      w.position.copy(dir2(phase).multiplyScalar(CRANK_RADIUS / 2 - 18)).setZ(z + side * 32);
      w.rotation.z = -rad(phase); crank.add(w);
    }
  });
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 90, 20).rotateX(Math.PI / 2), steel);
  nose.position.z = firstZ + 0.5 * SPACING + 50; crank.add(nose);
  // The crank pulley itself is drawn with the accessory belt (beltGroup), so it shows with the housing shut too.
  // Timing set behind it: the crank sprocket drives the cam sprocket, twice its size, through a chain.
  const timingZ = firstZ + 0.5 * SPACING + 24;
  const crankSprocket = new THREE.Mesh(new THREE.CylinderGeometry(TIMING.crank, TIMING.crank, 12, 24).rotateX(Math.PI / 2), steel);
  crankSprocket.position.z = timingZ; crank.add(crankSprocket);
  const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(150, 150, 22, 72).rotateX(Math.PI / 2), darkSteel);
  flywheel.position.z = lastZ - 0.5 * SPACING - 40; crank.add(flywheel);
  group.add(crank);

  // Cam in the block, in the valley above the crank, turning at half crank speed.
  const CAM_Y = 150;
  const cam = new THREE.Group(); cam.position.y = CAM_Y;
  const camShaft = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, (firstZ - lastZ) + 0.9 * SPACING, 16).rotateX(Math.PI / 2), steel);
  camShaft.position.z = (firstZ + lastZ) / 2; cam.add(camShaft);
  group.add(cam);
  const camSprocket = new THREE.Group(); camSprocket.position.set(0, CAM_Y, timingZ);
  camSprocket.add(new THREE.Mesh(new THREE.CylinderGeometry(TIMING.cam, TIMING.cam, 10, 40).rotateX(Math.PI / 2), steel));
  for (let i = 0; i < 4; i++) {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 14, 12).rotateX(Math.PI / 2), darkSteel);
    boss.position.set(30 * Math.cos(i * Math.PI / 2), 30 * Math.sin(i * Math.PI / 2), 0); camSprocket.add(boss);
  }
  group.add(camSprocket);
  const chainRun = makeRunner(loopPath([{ x: 0, y: 0, r: TIMING.crank + 2 }, { x: 0, y: CAM_Y, r: TIMING.cam + 2 }], 3), 11, [8, 5, 9], 0, timingZ, darkSteel);
  group.add(chainRun.mesh);
  const lobeGeometry = new THREE.CylinderGeometry(19, 19, 14, 32).rotateX(Math.PI / 2);
  lobeGeometry.translate(0, 7, 0); // eccentric: the lobe's nose points along its local +y

  // Valve gear shared shapes: a rocker of unit length, and a spring wound as a helix of unit height (both stretched
  // to fit each frame), plus the lifter that rides the cam at the foot of every pushrod.
  const rockerGeometry = new THREE.BoxGeometry(9, 1, 13).translate(0, 0.5, 0);
  const springGeometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 73 }, (_, i) => {
    const a = i / 72 * Math.PI * 2 * 6; return new THREE.Vector3(11 * Math.cos(a), i / 72, 11 * Math.sin(a));
  })), 96, 1.7, 5);
  const lifterGeometry = new THREE.CylinderGeometry(10, 10, 26, 14).translate(0, -9, 0);
  // Ring lands are cut into the original piston envelope; the pin origin and crown height stay unchanged.
  const pistonRadius = LS3.bore / 2 - 1;
  const ringBands = [{ top: 22, bottom: 18 }, { top: 13.8, bottom: 12 }, { top: 8.6, bottom: 7 }]
    .map(({ top, bottom }) => ({ low: COMPRESSION_HEIGHT - top, high: COMPRESSION_HEIGHT - bottom }));
  const profile = [new THREE.Vector2(0, -30), new THREE.Vector2(pistonRadius - 0.8, -30), new THREE.Vector2(pistonRadius, -29.2)];
  for (const { low, high } of ringBands) profile.push(
    new THREE.Vector2(pistonRadius, low), new THREE.Vector2(pistonRadius - 1.4, low),
    new THREE.Vector2(pistonRadius - 1.4, high), new THREE.Vector2(pistonRadius, high),
  );
  profile.push(new THREE.Vector2(pistonRadius, COMPRESSION_HEIGHT - 0.8), new THREE.Vector2(pistonRadius - 0.8, COMPRESSION_HEIGHT), new THREE.Vector2(0, COMPRESSION_HEIGHT));
  const pistonGeometry = new THREE.LatheGeometry(profile, 48);
  const ringGeometries = ringBands.map(({ low, high }) => {
    const margin = (high - low) * 0.16;
    const points = [[pistonRadius - 1.35, low + margin], [pistonRadius - 0.12, low + margin],
      [pistonRadius - 0.12, high - margin], [pistonRadius - 1.35, high - margin], [pistonRadius - 1.35, low + margin]];
    return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 48);
  });
  // A bored big end, small end and tapered I-section replace the bar; their centres remain exactly LS3.rod apart.
  const eye = (radius: number, bore: number, y: number) => {
    const shape = new THREE.Shape(); shape.absarc(0, y, radius, 0, Math.PI * 2, false);
    const hole = new THREE.Path(); hole.absarc(0, y, bore, 0, Math.PI * 2, true); shape.holes.push(hole);
    return new THREE.ExtrudeGeometry(shape, { depth: 22, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4, bevelSegments: 1, curveSegments: 24 }).translate(0, 0, -11);
  };
  const beam = (points: [number, number][], depth: number) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  };
  const rodPieces = [eye(32, 28, 0), eye(14, 8.5, LS3.rod),
    beam([[-10, 30], [10, 30], [7, LS3.rod - 9], [-7, LS3.rod - 9]], 6)];
  for (const side of [-1, 1]) rodPieces.push(beam([[side * 7, 30], [side * 10, 30], [side * 7, LS3.rod - 9], [side * 4, LS3.rod - 9]], 22));
  const rodGeometry = mergeGeometries(rodPieces)!; rodPieces.forEach((geometry) => geometry.dispose());
  const linerLength = LS3.deck - (PISTON_TRAVEL.bottom - 30);
  const linerGeometry = new THREE.CylinderGeometry(LS3.bore / 2 + 2, LS3.bore / 2 + 2, linerLength, 48, 1, true);
  linerGeometry.translate(0, LS3.deck - linerLength / 2, 0);
  const flashGeometry = new THREE.CircleGeometry(LS3.bore / 2 - 4, 28).rotateX(-Math.PI / 2);
  const pistonMaterial = alloy;
  const flashMaterials: THREE.MeshBasicMaterial[] = [];

  const cylinders: Built['cylinders'] = ([1, 2, 3, 4, 5, 6, 7, 8] as Cylinder[]).map((c) => {
    const bank = bankOf(c), angle = BANK_AXIS[bank];
    const axis = dir2(angle), z = cylinderAt(c);
    // Towards the valley: the bank axis turned 90° towards the other bank.
    const valley = dir2(angle + (bank === 'left' ? -90 : 90));
    const linerMesh = new THREE.Mesh(linerGeometry, liner); linerMesh.position.z = z; alongY(linerMesh, axis); group.add(linerMesh);
    const pistonMesh = new THREE.Mesh(pistonGeometry, pistonMaterial);
    ringGeometries.forEach((geometry) => pistonMesh.add(new THREE.Mesh(geometry, darkSteel)));
    alongY(pistonMesh, axis); group.add(pistonMesh);
    const rod = new THREE.Mesh(rodGeometry, darkSteel); group.add(rod);
    const flashMaterial = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    flashMaterials.push(flashMaterial);
    const flash = new THREE.Mesh(flashGeometry, flashMaterial);
    alongY(flash, axis); flash.position.copy(axis.clone().multiplyScalar(LS3.deck - 4)).setZ(z); group.add(flash);

    const valves = (['intake', 'exhaust'] as const).map((kind) => {
      const across = kind === 'intake' ? 20 : -20; // intake on the valley side
      const headRadius = kind === 'intake' ? 2.165 * 25.4 / 2 : 1.59 * 25.4 / 2;
      const mesh = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 92, 10), steel); stem.position.y = 46;
      const face = new THREE.Mesh(new THREE.CylinderGeometry(headRadius * 0.55, headRadius * 0.55, 4, 20), steel); face.position.y = 2;
      // keep valve heads inside the bore: the drawn face is smaller than the real one
      mesh.add(stem, face); alongY(mesh, axis);
      const rest = axis.clone().multiplyScalar(LS3.deck - 2).add(valley.clone().multiplyScalar(across)).setZ(z + (kind === 'intake' ? 10 : -10));
      mesh.position.copy(rest); group.add(mesh);
      // Pushrod from the lifter over the cam to the rocker on the head's valley side.
      const lifterAt = new THREE.Vector3(Math.sign(axis.x) * 22, CAM_Y + 24, rest.z);
      const rockerAt = axis.clone().multiplyScalar(LS3.deck + 70).add(valley.clone().multiplyScalar(58)).setZ(rest.z);
      const pushrodAxis = rockerAt.clone().sub(lifterAt);
      const pushrod = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, pushrodAxis.length(), 8).translate(0, pushrodAxis.length() / 2, 0), darkSteel);
      pushrod.position.copy(lifterAt); alongY(pushrod, pushrodAxis); group.add(pushrod);
      pushrod.add(new THREE.Mesh(lifterGeometry, steel));
      const rocker = new THREE.Mesh(rockerGeometry, steel); group.add(rocker);
      const spring = new THREE.Mesh(springGeometry, steel); alongY(spring, axis); group.add(spring);
      const lobe = new THREE.Mesh(lobeGeometry, steel); lobe.position.set(0, 0, rest.z); cam.add(lobe);
      const centre = kind === 'intake' ? (VALVE_EVENTS.intake[0] + VALVE_EVENTS.intake[1]) / 2 : (VALVE_EVENTS.exhaust[0] + VALVE_EVENTS.exhaust[1]) / 2;
      const pushrodLength = pushrodAxis.length();
      return { kind, mesh, rest, pushrod, pushrodRest: lifterAt, pushrodAxis: pushrodAxis.normalize(), pushrodLength, rocker, spring, lobe, centre };
    });
    return { c, axis, z, piston: pistonMesh, rod, flash, valves };
  });

  return { group, crank, cylinders, cam, camSprocket, chain: chainRun, materials: { piston: pistonMaterial, pistonPicked, flash: flashMaterials } };
}

/** Poses every part from the crank angle. */
function pose(built: Built, theta: number, picked: Cylinder | null) {
  built.crank.rotation.z = -rad(theta);
  // Timing: the cam sprocket has twice the crank sprocket's teeth, so it turns at half speed; the chain moves with
  // the crank sprocket's rim.
  built.camSprocket.rotation.z = -rad(theta) / 2;
  built.chain.update(-rad(theta) * (TIMING.crank + 2));
  for (const cy of built.cylinders) {
    const p = piston(cy.c, theta);
    const pin = cy.axis.clone().multiplyScalar(p.s).setZ(cy.z);
    cy.piston.position.copy(pin);
    cy.piston.material = picked === cy.c ? built.materials.pistonPicked : built.materials.piston;
    // The rod runs from the crank pin to the piston pin.
    const pinPhase = PIN_PHASE[Math.floor((cy.c - 1) / 2)] + theta;
    const crankPin = dir2(pinPhase).multiplyScalar(CRANK_RADIUS).setZ(cy.z);
    cy.rod.position.copy(crankPin); alongY(cy.rod, pin.clone().sub(crankPin));
    (cy.flash.material as THREE.MeshBasicMaterial).opacity = 0.95 * sparkGlow(cy.c, theta);
    const lift = valveLift(cy.c, theta), phase = cyclePhase(cy.c, theta);
    for (const v of cy.valves) {
      const mm = v.kind === 'intake' ? lift.intake : lift.exhaust;
      v.mesh.position.copy(v.rest).addScaledVector(cy.axis, -mm);
      v.pushrod.position.copy(v.pushrodRest).addScaledVector(v.pushrodAxis, pushrodRise(mm));
      // The rocker bridges the pushrod's tip and the valve stem's: one end rises as the other is pressed down.
      const from = v.pushrod.position.clone().addScaledVector(v.pushrodAxis, v.pushrodLength);
      const to = v.mesh.position.clone().addScaledVector(cy.axis, 92);
      v.rocker.position.copy(from); alongY(v.rocker, to.clone().sub(from)); v.rocker.scale.y = from.distanceTo(to);
      // The spring sits between its seat on the head and the retainer near the stem's tip, and shortens by the lift.
      v.spring.position.copy(v.rest).addScaledVector(cy.axis, 40); v.spring.scale.y = 44 - mm;
      // The lobe's nose faces its lifter (straight up, leaning to the bank) at the valve's peak; the cam turns at half speed.
      v.lobe.rotation.z = -rad((phase - v.centre) / 2) - Math.sign(cy.axis.x) * 0.35;
    }
  }
}

function makeAccessoryDrive() {
  // A closed rubber band with the same substantial section as the new print, outside every wheel's measured rim.
  const material = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.85, metalness: 0 });
  const wheels = [CRANK_PULLEY, BELT_PULLEYS.large, BELT_PULLEYS.small];
  const centreOffset = BELT_GAP + BELT_TOOTH_DEPTH + BELT_THICKNESS / 2;
  const path = loopPath(wheels.map((w) => ({ ...w, r: w.r + centreOffset })), 0.002);
  const positions: number[] = [], indices: number[] = [];
  path.points.forEach(([x, y], i) => {
    const prev = path.points[(i - 1 + path.points.length) % path.points.length], next = path.points[(i + 1) % path.points.length];
    const length = Math.hypot(next[0] - prev[0], next[1] - prev[1]);
    const nx = (next[1] - prev[1]) / length, ny = -(next[0] - prev[0]) / length;
    for (const [radial, axial] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      positions.push(x + nx * radial * BELT_THICKNESS / 2, y + ny * radial * BELT_THICKNESS / 2, -BELT_PLANE + axial * BELT_WIDTH / 2);
    }
    for (let j = 0; j < 4; j++) {
      const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c = (i + 1) % path.points.length * 4 + j, d = (i + 1) % path.points.length * 4 + (j + 1) % 4;
      indices.push(a, b, c, b, d, c);
    }
  });
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
  const band = new THREE.Mesh(geometry, material); band.name = 'accessory-belt';
  const cogs = makeRunner(path, 0.012, [0.006, BELT_TOOTH_DEPTH, BELT_WIDTH * 0.92], -BELT_THICKNESS / 2 - BELT_TOOTH_DEPTH / 2, -BELT_PLANE, material);
  cogs.mesh.name = 'accessory-belt-teeth';
  const group = new THREE.Group(); group.add(band, cogs.mesh);
  const keys = ['drive', 'large', 'small'] as const;
  const spins = keys.map((key, i) => {
    const pivot = new THREE.Group(); pivot.name = `drive-pulley-${key}`; pivot.position.set(wheels[i].x, wheels[i].y, 0); group.add(pivot);
    return { pivot, ratio: CRANK_PULLEY.r / wheels[i].r };
  });
  return {
    group, spins, band, cogs,
    install(root: THREE.Object3D) {
      root.updateMatrixWorld(true); group.updateMatrixWorld(true);
      spins.forEach(({ pivot }, i) => {
        for (const child of [...pivot.children]) { pivot.remove(child); release(child); }
        const angle = pivot.rotation.z; pivot.rotation.z = 0; pivot.updateMatrixWorld(true);
        for (const part of ['rim', 'face']) {
          const node = root.getObjectByName(`pulley_${keys[i]}_${part}`);
          if (!(node instanceof THREE.Mesh)) throw new Error(`Missing native pulley: ${keys[i]} ${part}`);
          const clone = (m: THREE.Material) => { const copy = m.clone() as THREE.MeshStandardMaterial; copy.envMapIntensity = 0.55; return copy; };
          node.material = Array.isArray(node.material) ? node.material.map(clone) : clone(node.material);
          pivot.attach(node);
        }
        pivot.rotation.z = angle; pivot.updateMatrixWorld(true);
      });
    },
    update(angle: number) {
      for (const spin of spins) spin.pivot.rotation.z = rad(angle) * spin.ratio;
      cogs.update(rad(angle) * CRANK_PULLEY.r);
    },
  };
}

function release(object: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>();
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    geometries.add(child.geometry);
    for (const material of Array.isArray(child.material) ? child.material : [child.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    }
  });
  geometries.forEach((v) => v.dispose()); materials.forEach((v) => v.dispose()); textures.forEach((v) => v.dispose());
}

export default function GearBatmobileV8({ active }: { active: boolean }) {
  const { locale } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [theta, setTheta] = useState(0);
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState(0);
  const [picked, setPicked] = useState<Cylinder>(1);
  const [view, setView] = useState<ViewId>('quarter');
  const [touring, setTouring] = useState(false);
  const state = useRef({ theta: 0, running: false, open: 0, picked: 1 as Cylinder, active });
  state.current.active = active;
  const api = useRef<{ wake: () => void; goTo: (id: ViewId) => void; setRunningQuality: (on: boolean) => void } | null>(null);
  const lastInput = useRef(performance.now());
  const reduceMotion = useRef(false);
  // While running, the angle readout, slider and cycle marker are written straight to the page each frame; React
  // re-renders only when the picked cylinder's stroke or the firing cylinder changes.
  const angleText = useRef<HTMLElement>(null), angleInput = useRef<HTMLInputElement>(null), cycleBar = useRef<HTMLOListElement>(null);
  const shownKey = useRef('');
  const readout = useRef<(t: number) => void>(() => {});
  readout.current = (t: number) => {
    const degrees = String(Math.round(t));
    if (angleText.current) angleText.current.textContent = `${degrees}°`;
    if (angleInput.current) angleInput.current.value = degrees;
    cycleBar.current?.style.setProperty('--phase', String(cyclePhase(state.current.picked, t) / 720));
    const key = `${strokeOf(state.current.picked, t)}:${FIRING_ORDER.find((c) => sparkGlow(c, t) > 0.05) ?? 0}`;
    if (key !== shownKey.current) { shownKey.current = key; setTheta(t); }
  };

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    reduceMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
    catch { setFailed(true); setLoading(false); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, SHARP_RATIO));
    renderer.setClearColor(0x0b0f13);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    element.append(renderer.domElement);
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment; scene.environmentIntensity = 0.42;
    scene.add(new THREE.HemisphereLight(0xd6dde3, 0x171c20, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 2.35); key.position.set(2, 4, 1); scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fb7c9, 1.1); rim.position.set(-3, 2, -4); scene.add(rim);
    // One warm light rides with the cylinder that fired last.
    const spark = new THREE.PointLight(0xff8a3d, 0, 0.9, 2); scene.add(spark);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 30);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.12; controls.enablePan = false;
    controls.minDistance = 0.9; controls.maxDistance = 7; controls.maxPolarAngle = rad(100);
    // Tall, narrow stages step the camera back along the same line so the whole housing stays in frame.
    const viewPose = (id: ViewId) => {
      const v = VIEWS[id], target = new THREE.Vector3(...v.target);
      const back = camera.aspect < 0.8 ? 2.1 : camera.aspect < 1.2 ? 1.8 : camera.aspect < 1.6 ? 1.6 : 1.12;
      return { target, position: new THREE.Vector3(...v.position).sub(target).multiplyScalar(back).add(target) };
    };
    let placed = false;

    const built = buildEngine();
    built.group.scale.setScalar(ENGINE_SCALE);
    built.group.position.copy(ENGINE_AT);
    built.group.rotation.y = Math.PI; // cylinder 1 and the pulley face the car's tail, as on the housing
    // In see-through mode the dense casting has many nested surfaces. Draw the mechanism after that ghost so
    // it remains readable through the housing; opaque internal parts still write and test their own depth.
    built.group.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.renderOrder = 2;
      for (const m of Array.isArray(child.material) ? child.material : [child.material]) m.transparent = true;
    });
    scene.add(built.group);

    let shell: THREE.Object3D | null = null;
    let shellMaterials: THREE.MeshStandardMaterial[] = [];
    let layers: { node: THREE.Object3D; base: number; factor: number }[] = [];
    const drive = makeAccessoryDrive(), beltGroup = drive.group;
    scene.add(beltGroup);
    let disposed = false, frame = 0, last = 0, ready = false, lastDraw = 0, onScreen = true, interacting = false;
    let flight: { from: THREE.Vector3; to: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3; t: number } | null = null;
    let shownOpen = 0;

    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    /** Puts a loaded housing in the scene in place of the current one, with its own fadeable materials. */
    function install(next: THREE.Object3D) {
      const materials: THREE.MeshStandardMaterial[] = [];
      const found: typeof layers = [];
      drive.install(next);
      next.traverse((child) => {
        if (partId(child.name) in LAYER_LIFT) found.push({ node: child, base: child.position.y, factor: LAYER_LIFT[partId(child.name)] });
        if (!(child instanceof THREE.Mesh)) return;
        child.renderOrder = 1;
        const fade = (m: THREE.Material) => {
          const copy = (m as THREE.MeshStandardMaterial).clone();
          copy.transparent = true; copy.envMapIntensity = 0.55; materials.push(copy); m.dispose(); return copy;
        };
        child.material = Array.isArray(child.material) ? child.material.map(fade) : fade(child.material);
      });
      // Native pulley meshes now live in the fixed drive pivots. The source #50 finned unit remains on the housing.
      if (shell) { scene.remove(shell); release(shell); }
      shell = next; shellMaterials = materials; layers = found; scene.add(next);
    }
    loader.load(SHELL, (gltf) => {
      if (disposed) { release(gltf.scene); return; }
      install(gltf.scene);
      ready = true; setLoading(false); wake();
      loader.load(SHELL_DETAIL, (detail) => {
        if (disposed) { release(detail.scene); return; }
        install(detail.scene); wake();
      }, undefined, () => { /* the light housing stays */ });
    }, undefined, () => { if (!disposed) { setFailed(true); setLoading(false); } });

    function draw() {
      if (!ready || disposed || !state.current.active || !element!.clientWidth) return;
      const { theta: angle, picked: chosen } = state.current;
      pose(built, angle, chosen);
      // The warm light sits in whichever cylinder is flashing.
      let glow = 0;
      for (const cy of built.cylinders) {
        const g = sparkGlow(cy.c, angle);
        if (g > glow) {
          glow = g;
          spark.position.copy(cy.axis.clone().multiplyScalar(LS3.deck - 20).setZ(cy.z)).applyMatrix4(built.group.matrixWorld);
        }
      }
      // With the housing shut the internals are hidden and nothing inside may light or show through its gaps.
      built.group.visible = shownOpen > 0.01;
      spark.intensity = glow * 1.4 * Math.min(1, shownOpen / 0.3);
      if (shell) {
        // First half of the slider turns the housing to glass in place; the second half lifts it away.
        shell.position.y = Math.max(0, (shownOpen - 0.5) / 0.5) * OPEN_LIFT;
        // The housing overlaps itself many times over, so the glass has to be very faint to show the engine inside.
        const lifted = Math.max(0, (shownOpen - 0.5) / 0.5);
        for (const layer of layers) layer.node.position.y = layer.base + layer.factor * lifted * OPEN_LIFT;
        const opacity = (1 - 0.94 * Math.min(1, shownOpen / 0.5)) * (1 - 0.6 * lifted);
        for (const m of shellMaterials) { m.opacity = opacity; m.depthWrite = opacity > 0.99; }
        // The core's own layers stay readable while everything else fades: covers and heads as they lift off, the
        // block as a pale shell around the moving parts.
        for (const layer of layers) {
          const id = partId(layer.node.name);
          const floor = layer.factor <= -1 ? 0.035 : id.startsWith('head_') ? 0.12 : 0.35;
          for (const target of layer.node instanceof THREE.Mesh ? [layer.node] : layer.node.children) {
            const m = (target as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (m && 'opacity' in m) { m.opacity = Math.max(opacity, floor); m.depthWrite = m.opacity > 0.99; }
          }
        }
        // Once it has lifted clear, the housing is no longer drawn; the core's layers stay.
        for (const child of shell.children) child.visible = !child.userData.hide && (lifted < 0.99 || partId(child.name) in LAYER_LIFT);
        // Accessory drive: the crank turns the belt, the belt turns each pulley by the ratio of the radii.
        drive.update(angle);
      }
      renderer.render(scene, camera);
    }
    function tick(time: number) {
      frame = 0;
      // Nothing is drawn while the stage is scrolled away or the tab is hidden; coming back wakes the loop.
      if (!onScreen || document.hidden) { last = 0; return; }
      const dt = Math.min(0.05, last ? (time - last) / 1000 : 1 / 60); last = time;
      const cameraMoving = controls.update() || interacting;
      let moving = cameraMoving;
      if (state.current.running) {
        state.current.theta = (state.current.theta + DEMO_DEG_PER_S * dt) % 720;
        moving = true;
      }
      const goal = state.current.open;
      if (Math.abs(goal - shownOpen) > 1e-3) {
        shownOpen += (goal - shownOpen) * (reduceMotion.current ? 1 : 1 - Math.exp(-dt * 6));
        moving = true;
      } else shownOpen = goal;
      if (flight) {
        flight.t = Math.min(1, flight.t + dt / 1.1);
        const e = flight.t < 0.5 ? 4 * flight.t ** 3 : 1 - (-2 * flight.t + 2) ** 3 / 2;
        camera.position.lerpVectors(flight.from, flight.to, e);
        controls.target.lerpVectors(flight.fromT, flight.toT, e);
        if (flight.t >= 1) flight = null;
        moving = true;
      }
      // Only the crank turning: hold to RUN_FPS.
      const runningOnly = state.current.running && !cameraMoving && !flight && shownOpen === state.current.open;
      if (!runningOnly || time - lastDraw >= 1000 / RUN_FPS - 2) {
        lastDraw = time;
        if (state.current.running) readout.current(state.current.theta);
        draw();
      }
      // controls.update() above fires 'change', which may already have queued the next frame through wake();
      // queue only if it has not, so there is never more than one frame loop.
      if (moving && state.current.active && !disposed) { if (!frame) frame = requestAnimationFrame(tick); }
      else { if (frame) { cancelAnimationFrame(frame); frame = 0; } last = 0; }
    }
    function wake() { if (!frame && !disposed) frame = requestAnimationFrame(tick); }
    /** Lower resolution while the engine runs, full sharpness when it stops. */
    function setRunningQuality(on: boolean) {
      const ratio = Math.min(window.devicePixelRatio, on ? RUNNING_RATIO : SHARP_RATIO);
      if (renderer.getPixelRatio() === ratio) return;
      renderer.setPixelRatio(ratio); resize();
    }
    function goTo(id: ViewId) {
      const v = viewPose(id);
      if (reduceMotion.current) { camera.position.copy(v.position); controls.target.copy(v.target); controls.update(); wake(); return; }
      flight = { from: camera.position.clone(), to: v.position, fromT: controls.target.clone(), toT: v.target, t: 0 };
      wake();
    }
    api.current = { wake, goTo, setRunningQuality };
    controls.addEventListener('start', () => { interacting = true; flight = null; lastInput.current = performance.now(); setTouring(false); });
    controls.addEventListener('end', () => { interacting = false; });
    controls.addEventListener('change', wake);
    function resize() {
      if (!element!.clientWidth || !element!.clientHeight || disposed) return;
      renderer.setSize(element!.clientWidth, element!.clientHeight);
      camera.aspect = element!.clientWidth / element!.clientHeight;
      // Narrow screens pull back so the whole engine stays in frame.
      camera.fov = camera.aspect < 1 ? 46 : 36;
      camera.updateProjectionMatrix();
      if (!placed) { const v = viewPose('quarter'); camera.position.copy(v.position); controls.target.copy(v.target); controls.update(); placed = true; }
      draw();
    }
    const observer = new ResizeObserver(resize); observer.observe(element);
    const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) wake(); });
    visibility.observe(element);
    const onVisibility = () => { if (!document.hidden) wake(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect(); controls.dispose();
      document.removeEventListener('visibilitychange', onVisibility);
      release(built.group); release(beltGroup); if (shell) release(shell);
      environment.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
      api.current = null;
    };
  }, []);

  // Keep the scene's copy of the controls in step and redraw.
  useEffect(() => {
    Object.assign(state.current, { running, open, picked });
    api.current?.setRunningQuality(running);
    api.current?.wake();
  }, [running, open, picked]);
  useEffect(() => { if (active) api.current?.wake(); else { setTheta(state.current.theta); setRunning(false); } }, [active]);

  // Auto tour: after a quiet spell the page runs the engine and walks through views and cylinders once, then stops
  // the engine and does not start again on this visit, so a page left open does not keep the computer busy.
  const toured = useRef(false);
  useEffect(() => {
    if (!active || loading || failed || reduceMotion.current || (toured.current && !touring)) return;
    let step = 0;
    const timer = window.setInterval(() => {
      if (!touring) {
        const visible = !document.hidden && Boolean(host.current?.getBoundingClientRect().height);
        if (visible && performance.now() - lastInput.current > TOUR_IDLE_MS) { setTouring(true); step = 0; }
        return;
      }
      if (step >= TOUR.length) {
        toured.current = true; setTouring(false); setTheta(state.current.theta); setRunning(false);
        return;
      }
      const s = TOUR[step]; step += 1;
      setView(s.view); api.current?.goTo(s.view); setOpen(s.open); setPicked(s.cylinder); setRunning(true);
    }, TOUR_STEP_MS);
    return () => window.clearInterval(timer);
  }, [active, loading, failed, touring]);
  function takeOver() { lastInput.current = performance.now(); if (touring) { toured.current = true; setTouring(false); } }

  const stroke = strokeOf(picked, theta);
  const phase = cyclePhase(picked, theta);
  const firing = FIRING_ORDER.find((c) => sparkGlow(c, theta) > 0.05);

  return <div className="gear-v8" onPointerDownCapture={takeOver} onKeyDownCapture={takeOver} onWheelCapture={takeOver}>
    <div ref={host} className="gear-v8-stage" role="img" aria-label={locale === 'zh' ? 'V8 引擎拆解三维视图，可拖动旋转、滚轮缩放' : 'V8 engine teardown in 3D; drag to turn, scroll to zoom'} />
    {loading ? <p className="gear-v8-status" role="status">{COPY.loading[locale]}</p> : null}
    {failed ? <p className="gear-v8-status" role="alert">{COPY.failed[locale]}</p> : null}
    {touring ? <p className="gear-v8-tour" role="status">{COPY.tour[locale]}</p> : null}
    <div className="gear-v8-readout">
      <p className="gear-v8-stroke"><span>{COPY.cylinder[locale]} {picked}</span><strong data-stroke={stroke} aria-live="polite">{STROKE_NAME[stroke][locale]}</strong></p>
      <p className="gear-v8-note">{STROKE_NOTE[stroke][locale]}</p>
      <ol ref={cycleBar} className="gear-v8-cycle" aria-hidden="true" style={{ '--phase': phase / 720 } as CSSProperties}>
        {(['power', 'exhaust', 'intake', 'compression'] as Stroke[]).map((s) => <li key={s} data-on={s === stroke}>{STROKE_NAME[s][locale]}</li>)}
      </ol>
    </div>
    <div className="gear-v8-controls">
      <div className="gear-v8-row">
        <button type="button" className="gear-v8-run" aria-pressed={running} onClick={() => { if (running) setTheta(state.current.theta); setRunning(!running); }}>
          {running ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{(running ? COPY.pause : COPY.run)[locale]}
        </button>
        <label className="gear-v8-slider">
          <span>{COPY.crank[locale]} <b ref={angleText}>{Math.round(theta)}°</b><small>{COPY.slow[locale]}</small></span>
          <input ref={angleInput} type="range" min={0} max={719} step={1} value={Math.round(theta)} aria-label={COPY.crank[locale]}
            onChange={(event) => { setRunning(false); const t = Number(event.target.value); state.current.theta = t; setTheta(t); api.current?.wake(); }} />
        </label>
        <label className="gear-v8-slider">
          <span>{COPY.housing[locale]} <b>{open < 0.05 ? COPY.closed[locale] : open <= 0.5 ? COPY.glass[locale] : COPY.opened[locale]}</b></span>
          <input type="range" min={0} max={1} step={0.01} value={open} aria-label={COPY.housing[locale]} onChange={(event) => setOpen(Number(event.target.value))} />
        </label>
      </div>
      <div className="gear-v8-row">
        <div className="gear-v8-order" role="group" aria-label={COPY.order[locale]}>
          <span>{COPY.order[locale]}</span>
          <div>{FIRING_ORDER.map((c) => <button key={c} type="button" aria-pressed={picked === c} data-firing={firing === c}
            aria-label={`${COPY.cylinder[locale]} ${c}`} onClick={() => setPicked(c)}>{c}</button>)}</div>
        </div>
        <div className="gear-v8-views" role="group" aria-label={COPY.views[locale]}>
          {(['quarter', 'front', 'side'] as ViewId[]).map((id) => <button key={id} type="button" aria-pressed={view === id}
            onClick={() => { setView(id); api.current?.goTo(id); }}>{COPY[id][locale]}</button>)}
        </div>
      </div>
      <p className="gear-v8-basis">{COPY.basis[locale]}</p>
      <p className="gear-v8-basis">{COPY.links[locale]}</p>
    </div>
  </div>;
}
