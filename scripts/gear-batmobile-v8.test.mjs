import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createJiti } from "jiti";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

// Exercise the component's actual geometry helpers without mounting React or creating a WebGL context.
const source = ts.createSourceFile("gear-batmobile-v8.tsx", readFileSync(new URL("../src/components/gear-batmobile-v8.tsx", import.meta.url), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const names = new Set(["loopPath", "makeRunner", "CRANK_PULLEY", "BELT_PULLEYS", "BELT_PLANE", "BELT_WIDTH", "BELT_THICKNESS", "BELT_TOOTH_DEPTH", "BELT_GAP", "TIMING", "ENGINE_AT", "ENGINE_SCALE", "SPACING", "cylinderAt", "ACCENT", "rad", "dir2", "UP", "alongY", "buildEngine", "pose", "release", "makeAccessoryDrive"]);
const declarations = source.statements.filter((node) =>
  (ts.isFunctionDeclaration(node) && names.has(node.name?.text)) ||
  (ts.isVariableStatement(node) && node.declarationList.declarations.some((declaration) => names.has(declaration.name.getText(source)))));
assert.equal(declarations.length, names.size);
const kinematics = createJiti(import.meta.url, { fsCache: false })("../src/lib/gear-batmobile-v8.ts");
const { ENGINE_PARTS, ENGINE_COUPLERS } = createJiti(import.meta.url, { fsCache: false })("../src/lib/gear-batmobile-engine-parts.ts");
const context = { THREE, mergeGeometries, ...kinematics };
vm.runInNewContext(ts.transpileModule(declarations.map((node) => node.getText(source)).join("\n") + "\nglobalThis.helpers = { loopPath, makeRunner, CRANK_PULLEY, BELT_PULLEYS, BELT_PLANE, BELT_WIDTH, BELT_THICKNESS, BELT_TOOTH_DEPTH, BELT_GAP, TIMING, ENGINE_AT, ENGINE_SCALE, buildEngine, pose, release, makeAccessoryDrive };", { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { loopPath, makeRunner, CRANK_PULLEY, BELT_PULLEYS, BELT_PLANE, BELT_WIDTH, BELT_THICKNESS, BELT_TOOTH_DEPTH, BELT_GAP, TIMING } = context.helpers;

function runners() {
  return [
    { path: loopPath([{ x: 0, y: 0, r: TIMING.crank + 2 }, { x: 0, y: 150, r: TIMING.cam + 2 }], 3), pitch: 11, size: [8, 5, 9], outset: 0, z: 100 },
    { path: loopPath([CRANK_PULLEY, BELT_PULLEYS.large, BELT_PULLEYS.small].map((wheel) => ({ ...wheel, r: wheel.r + BELT_GAP + BELT_TOOTH_DEPTH + BELT_THICKNESS / 2 })), 0.002), pitch: 0.012, size: [0.006, BELT_TOOTH_DEPTH, BELT_WIDTH * .92], outset: -BELT_THICKNESS / 2 - BELT_TOOTH_DEPTH / 2, z: -BELT_PLANE },
  ].map((fixture) => ({ ...fixture, ...makeRunner(fixture.path, fixture.pitch, fixture.size, fixture.outset, fixture.z, new THREE.MeshStandardMaterial()) }));
}

function release(fixtures) {
  for (const { mesh } of fixtures) { mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose(); }
}

test("timing links and belt cogs retain outward-facing winding throughout a full loop", () => {
  const fixtures = runners();
  try {
    for (const runner of fixtures) for (const offset of [0, runner.path.total * 0.37, -runner.path.total * 1.4]) {
      runner.update(offset);
      for (let index = 0; index < runner.mesh.count; index++) {
        const matrix = new THREE.Matrix4(); runner.mesh.getMatrixAt(index, matrix);
        assert.ok(Math.abs(matrix.determinant() - 1) < 1e-6, "a rigid instance must not reflect the box's face winding");
        // Both z faces must still point out of the solid, so FrontSide culling keeps the visible exterior.
        const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);
        for (const sign of [-1, 1]) {
          const vertex = new THREE.Vector3(0, 0, sign * runner.size[2] / 2).applyMatrix4(matrix);
          const centre = new THREE.Vector3().setFromMatrixPosition(matrix);
          const normal = new THREE.Vector3(0, 0, sign).applyNormalMatrix(normalMatrix);
          assert.ok(normal.dot(vertex.sub(centre)) > 0);
        }
      }
    }
  } finally { release(fixtures); }
});

test("correcting face winding preserves every link's position, extent and movement", () => {
  const fixtures = runners();
  const corners = (matrix, size) => {
    const points = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const p = new THREE.Vector3(x * size[0] / 2, y * size[1] / 2, z * size[2] / 2).applyMatrix4(matrix);
      points.push(p.toArray().map((n) => n.toFixed(7)).join(","));
    }
    return points.sort();
  };
  try {
    for (const runner of fixtures) {
      const start = runner.mesh.instanceMatrix.array.slice();
      runner.update(runner.path.total * 0.23);
      assert.notDeepEqual(runner.mesh.instanceMatrix.array, start, "links travel when the drive advances");
      for (let index = 0; index < runner.mesh.count; index++) {
        const current = new THREE.Matrix4(); runner.mesh.getMatrixAt(index, current);
        const original = current.clone(); original.elements[10] = 1;
        assert.deepEqual(corners(current, runner.size), corners(original, runner.size), "the correction changes winding, not occupied space");
      }
      runner.update(runner.path.total);
      runner.mesh.instanceMatrix.array.forEach((value, index) => assert.ok(Math.abs(value - start[index]) < 1e-6));
    }
  } finally { release(fixtures); }
});

test("one belt drives all three visible wheels at their measured centres and radius ratios", () => {
  const drive = context.helpers.makeAccessoryDrive();
  try {
    assert.equal(drive.spins.length, 3);
    assert.deepEqual(Array.from(drive.spins, (s) => s.pivot.name), ["drive-pulley-drive", "drive-pulley-large", "drive-pulley-small"]);
    const wheels = [CRANK_PULLEY, BELT_PULLEYS.large, BELT_PULLEYS.small];
    for (const angle of [0, 45, 180, 720]) {
      drive.update(angle);
      drive.spins.forEach(({ pivot }, i) => {
        assert.ok(pivot.visible);
        assert.equal(pivot.position.x, wheels[i].x); assert.equal(pivot.position.y, wheels[i].y);
        assert.ok(Math.abs(pivot.rotation.z - THREE.MathUtils.degToRad(angle) * CRANK_PULLEY.r / wheels[i].r) < 1e-10);
      });
    }
    assert.ok(CRANK_PULLEY.x > .2 && CRANK_PULLEY.y < .7, "the lower wheel follows the new casting, away from the centre nozzle");
  } finally { context.helpers.release(drive.group); }
});

test("the full-width solid belt and moving teeth stay outside all three wheel envelopes", () => {
  const drive = context.helpers.makeAccessoryDrive();
  const wheels = [CRANK_PULLEY, BELT_PULLEYS.large, BELT_PULLEYS.small];
  const outside = (p, margin) => { for (const w of wheels) assert.ok(Math.hypot(p.x - w.x, p.y - w.y) > w.r + margin, "rubber must not penetrate a wheel"); };
  try {
    drive.band.geometry.computeBoundingBox();
    const box = drive.band.geometry.boundingBox;
    assert.ok(Math.abs(box.max.z - box.min.z - .06) < 1e-6, "axial width matches the new model's 3 mm printed belt");
    const pos = drive.band.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) outside(new THREE.Vector3().fromBufferAttribute(pos, i), .003);
    for (const offset of [0, .1, .25]) {
      drive.cogs.update(offset);
      for (let i = 0; i < drive.cogs.mesh.count; i++) {
        const matrix = new THREE.Matrix4(); drive.cogs.mesh.getMatrixAt(i, matrix);
        const vertices = drive.cogs.mesh.geometry.attributes.position;
        for (let j = 0; j < vertices.count; j++) outside(new THREE.Vector3().fromBufferAttribute(vertices, j).applyMatrix4(matrix), .0005);
      }
    }
  } finally { context.helpers.release(drive.group); }
});

test("all eight pistons have recessed rings within the original bore and crown envelope", () => {
  const built = context.helpers.buildEngine();
  const { LS3, COMPRESSION_HEIGHT } = kinematics;
  const ray = new THREE.Raycaster();
  const radius = LS3.bore / 2 - 1;
  try {
    assert.equal(built.cylinders.length, 8);
    for (const { piston } of built.cylinders) {
      // Inspect the shared geometry in its pin-centred coordinate system.
      const mesh = new THREE.Mesh(piston.geometry, piston.material);
      mesh.geometry.computeBoundingBox();
      assert.ok(Math.abs(mesh.geometry.boundingBox.min.y + 30) < 1e-5);
      assert.ok(Math.abs(mesh.geometry.boundingBox.max.y - COMPRESSION_HEIGHT) < 1e-5);
      assert.equal(piston.children.length, 3);
      for (const ring of piston.children) {
        ring.geometry.computeBoundingBox();
        const box = ring.geometry.boundingBox, y = (box.min.y + box.max.y) / 2;
        assert.ok(box.min.y > -30 && box.max.y < COMPRESSION_HEIGHT);
        assert.ok(box.max.x < radius && box.max.x > radius - 0.2);
        ray.set(new THREE.Vector3(radius + 5, y, 0), new THREE.Vector3(-1, 0, 0));
        const hit = ray.intersectObject(mesh, false)[0];
        assert.ok(hit && Math.abs(hit.point.x - (radius - 1.4)) < 1e-4, "ring sits over a recessed groove, not an uninterrupted cylinder");
        const band = new THREE.Mesh(ring.geometry, ring.material);
        const ringHit = ray.intersectObject(band, false)[0];
        assert.ok(ringHit && Math.abs(ringHit.point.x - (radius - 0.12)) < 1e-4, "ring exterior faces outward");
      }
    }
  } finally { context.helpers.release(built.group); }
});

test("conrod eyes remain open and their pin centres follow the same 720-degree motion", () => {
  const built = context.helpers.buildEngine();
  const { LS3, CRANK_RADIUS, PIN_PHASE, piston } = kinematics;
  const mesh = new THREE.Mesh(built.cylinders[0].rod.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const ray = new THREE.Raycaster();
  const hits = (x, y) => { ray.set(new THREE.Vector3(x, y, 50), new THREE.Vector3(0, 0, -1)); return ray.intersectObject(mesh, false); };
  try {
    for (const y of [0, LS3.rod]) assert.equal(hits(0, y).length, 0, "both pin bores pass all the way through");
    for (const [x, y] of [[30, 0], [12, LS3.rod], [0, LS3.rod / 2], [7, LS3.rod / 2]]) assert.ok(hits(x, y).length > 0, "eyes and I-section are present");
    for (let theta = 0; theta <= 720; theta += 5) {
      context.helpers.pose(built, theta, 1); built.group.updateMatrixWorld(true);
      for (const cy of built.cylinders) {
        const lower = new THREE.Vector3(0, 0, 0).applyMatrix4(cy.rod.matrixWorld);
        const upper = new THREE.Vector3(0, LS3.rod, 0).applyMatrix4(cy.rod.matrixWorld);
        const phase = THREE.MathUtils.degToRad(PIN_PHASE[Math.floor((cy.c - 1) / 2)] + theta);
        const expectedLower = new THREE.Vector3(Math.sin(phase) * CRANK_RADIUS, Math.cos(phase) * CRANK_RADIUS, cy.z);
        const expectedUpper = cy.axis.clone().multiplyScalar(piston(cy.c, theta).s).setZ(cy.z);
        assert.ok(lower.distanceTo(expectedLower) < 1e-8);
        assert.ok(upper.distanceTo(expectedUpper) < 1e-8);
        assert.ok(cy.piston.position.distanceTo(expectedUpper) < 1e-8);
      }
    }
  } finally { mesh.material.dispose(); context.helpers.release(built.group); }
});

for (const file of ["engine-shell.glb", "engine-shell-detail.glb"]) test(`${file} keeps rubber inside separate sleeve parts and leaves surrounding pipes stainless`, async () => {
  const bytes = readFileSync(new URL(`../public/media/gear-archive/batmobile/${file}`, import.meta.url));
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
  try {
    assert.equal(scene.children.length, ENGINE_PARTS.length);
    assert.deepEqual(scene.children.map((node) => node.name).sort(), ENGINE_PARTS.map((part) => part.id).sort());
    scene.updateMatrixWorld(true);
    for (const { id, from, to, radius } of ENGINE_COUPLERS) {
      const mesh = scene.getObjectByName(id);
      assert.ok(mesh?.isMesh, `${id} is a separate mesh`);
      assert.equal(mesh.material.name, "Engine rubber");
      const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
      const axis = b.clone().sub(a).normalize(), length = a.distanceTo(b);
      const positions = mesh.geometry.getAttribute("position"), point = new THREE.Vector3();
      let min = Infinity, max = -Infinity;
      for (let i = 0; i < positions.count; i++) {
        const relative = point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld).sub(a);
        const t = relative.dot(axis);
        assert.ok(relative.clone().addScaledVector(axis, -t).length() < radius + .0001, `${id} stays on its own pipe`);
        min = Math.min(min, t); max = Math.max(max, t);
      }
      assert.ok(min > -.00006 && max < length + .00006, `${id} must not spread beyond its end planes`);
      assert.ok(max - min > length * .98, `${id} retains its full length`);
    }
    for (const part of ENGINE_PARTS) {
      const mesh = scene.getObjectByName(part.id);
      assert.equal(mesh.material.name, `Engine ${part.look}`);
      assert.equal(mesh.userData.sourcePart, part.sourcePart);
    }
    for (const [id, sourcePart, look] of [["coil_fasteners_L", 49, "fastener_steel"], ["coil_fasteners_R", 48, "fastener_steel"], ["tail_hub_inserts", 51, "polished_steel"]]) {
      const mesh = scene.getObjectByName(id);
      assert.ok(mesh?.isMesh && mesh.geometry.index.count > 100, `${id} retains the native fastener surface`);
      assert.equal(mesh.userData.sourcePart, sourcePart);
      assert.equal(mesh.material.name, `Engine ${look}`);
    }
    // Manual p8: #49 sits on x > 0 and #48 on x < 0, with the rectangular modules facing outwards.
    for (const [id, sourcePart, sign] of [["valve_cover_L", 49, 1], ["valve_cover_R", 48, -1]]) {
      const mesh = scene.getObjectByName(id), box = new THREE.Box3().setFromObject(mesh);
      assert.equal(mesh.userData.sourcePart, sourcePart);
      assert.ok(sign === 1 ? box.min.x > .19 : box.max.x < -.19, `${id} stays on the correct bank`);
    }
    for (const [id, sourcePart, sign] of [["intake_pipe_L", 57, 1], ["intake_pipe_R", 56, -1]]) {
      const node = scene.getObjectByName(id), box = new THREE.Box3().setFromObject(node);
      assert.equal(node.userData.sourcePart, sourcePart);
      assert.ok(sign === 1 ? box.min.x > .5 : box.max.x < -.5);
      assert.ok(box.min.y > .55 && box.max.y < 1.1, "upper elbows follow the manual's rear/down opening orientation");
    }
    for (const id of ["round_unit", "round_unit_face"]) assert.equal(scene.getObjectByName(id).userData.sourcePart, 50, "finned unit comes from the new model's original part 50");
    // The old rectangular printing mount reached below this plane; none is present in the new casting.
    const block = scene.getObjectByName("block");
    assert.ok(new THREE.Box3().setFromObject(block).min.y > .4725);
    for (const id of ["tail_pipe_L", "tail_pipe_R"]) {
      assert.ok(new THREE.Box3().setFromObject(scene.getObjectByName(id)).min.y < .43, `${id} retains the original lower bend below the casting's bottom plane`);
    }
    const drive = context.helpers.makeAccessoryDrive();
    try {
      drive.update(45);
      drive.install(scene);
      drive.update(0);
      drive.group.updateMatrixWorld(true);
      assert.ok(drive.spins.every(({ pivot }) => pivot.children.length === 2 && pivot.children.every((node) => node.userData.sourcePart === 44)), "all three wheels use their own native face and rim");
      const ray = new THREE.Raycaster(), wheels = [CRANK_PULLEY, BELT_PULLEYS.large, BELT_PULLEYS.small];
      drive.spins.forEach(({ pivot }, i) => {
        let visible = 0;
        for (let j = 0; j < 24; j++) {
          const a = j * Math.PI / 12, w = wheels[i];
          ray.set(new THREE.Vector3(w.x + Math.cos(a) * w.r * .7, w.y + Math.sin(a) * w.r * .7, -5), new THREE.Vector3(0, 0, 1));
          let hit = ray.intersectObjects([scene, drive.group], true)[0]?.object;
          while (hit && hit !== pivot) hit = hit.parent;
          if (hit === pivot) visible++;
        }
        assert.ok(visible >= 4, `${pivot.name} has a visible face through the actual closed housing (${visible}/24 samples)`);
      });
    } finally { context.helpers.release(drive.group); }
    const built = context.helpers.buildEngine();
    try {
      built.group.scale.setScalar(context.helpers.ENGINE_SCALE);
      built.group.position.copy(context.helpers.ENGINE_AT); built.group.rotation.y = Math.PI;
      built.group.updateMatrixWorld(true);
      const ray = new THREE.Raycaster();
      for (const cy of built.cylinders) {
        const deck = cy.axis.clone().multiplyScalar(kinematics.LS3.deck).setZ(cy.z).applyMatrix4(built.group.matrixWorld);
        const direction = cy.axis.clone().transformDirection(built.group.matrixWorld);
        ray.set(deck.clone().addScaledVector(direction, .01), direction.clone().negate());
        const hit = ray.intersectObject(block, false)[0];
        assert.ok(!hit || hit.distance > .20, `cylinder ${cy.c} has a real bore aligned with its piston`);
      }
    } finally { context.helpers.release(built.group); }
  } finally { context.helpers.release(scene); }
});
