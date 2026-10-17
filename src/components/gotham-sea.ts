import * as THREE from "three";

// The harbour around a borough model: a slowly heaving sea, a few working boats on the
// generated coastal lanes, and red/green channel buoys with slow lamps. All of it is
// illustrative; positions come from the GCT plan generator.

type Position = (x: number, y: number, height: number) => THREE.Vector3;
type Sea = { update: (seconds: number, blink?: boolean) => void };

const WATER_Y = -0.3;

function waveGLSL() {
  return `
uniform float uTime;
float seaWave(vec2 p) {
  return 0.018 * sin(p.x * 1.7 + uTime * 0.9)
    + 0.012 * sin(p.y * 2.3 - uTime * 1.3)
    + 0.007 * sin((p.x + p.y) * 4.1 + uTime * 1.9);
}
`;
}

function createWater(scene: THREE.Scene, time: { value: number }) {
  const material = new THREE.MeshStandardMaterial({ color: 0x141c22, roughness: 0.42, metalness: 0.28 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = waveGLSL() + shader.vertexShader;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <beginnormal_vertex>",
        `float seaStep = 0.05;
        float seaH = seaWave(position.xy);
        vec3 objectNormal = normalize(vec3(
          -(seaWave(position.xy + vec2(seaStep, 0.0)) - seaH) / seaStep,
          -(seaWave(position.xy + vec2(0.0, seaStep)) - seaH) / seaStep,
          1.0));`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position); transformed.z += seaWave(position.xy);");
  };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(40, 40, 160, 160), material);
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_Y;
  scene.add(water);
}

function createBoat(kind: number) {
  const boat = new THREE.Group();
  const hull = new THREE.MeshStandardMaterial({ color: 0x2a2c2d, roughness: 0.8 });
  const house = new THREE.MeshStandardMaterial({ color: 0x8c877a, roughness: 0.9 });
  const length = kind === 0 ? 0.62 : 0.4;
  boat.add(new THREE.Mesh(new THREE.BoxGeometry(length, 0.07, 0.15), hull));
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.11), house);
  cabin.position.set(-length * 0.32, 0.075, 0);
  boat.add(cabin);
  if (kind === 0) {
    // Freighter: a short stack of muted containers ahead of the bridge.
    const cargo = new THREE.MeshStandardMaterial({ color: 0x5f3a2c, roughness: 0.9 });
    const stack = new THREE.Mesh(new THREE.BoxGeometry(length * 0.5, 0.06, 0.12), cargo);
    stack.position.set(length * 0.12, 0.065, 0);
    boat.add(stack);
  }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe2a8 }));
  lamp.position.set(-length * 0.32, 0.13, 0);
  boat.add(lamp);
  return boat;
}

type Lane = { points: THREE.Vector3[]; lengths: number[]; total: number };

function toLane(points: THREE.Vector3[]): Lane {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  return { points, lengths, total: lengths[lengths.length - 1] };
}

function along(lane: Lane, distance: number, target: THREE.Vector3) {
  let i = 1;
  while (i < lane.lengths.length - 1 && lane.lengths[i] < distance) i++;
  const span = lane.lengths[i] - lane.lengths[i - 1] || 1;
  target.lerpVectors(lane.points[i - 1], lane.points[i], (distance - lane.lengths[i - 1]) / span);
  return Math.atan2(lane.points[i].z - lane.points[i - 1].z, lane.points[i].x - lane.points[i - 1].x);
}

export function createSea(
  scene: THREE.Scene,
  position: Position,
  water: { lanes: number[][][]; buoys: { point: number[]; colour: string }[] },
): Sea {
  const time = { value: 0 };
  createWater(scene, time);

  const lanes = water.lanes.map((lane) => toLane(lane.map(([x, y]) => position(x, y, WATER_Y + 0.03))));
  // Three or four boats: two on the longest lane, one on each of the next ones.
  const boats = lanes.flatMap((lane, laneIndex) =>
    (laneIndex === 0 ? [0, 0.5] : laneIndex < 3 ? [0.25] : []).map((phase, index) => {
      const mesh = createBoat((laneIndex + index) % 2);
      scene.add(mesh);
      return { mesh, lane, phase, speed: 0.11 + 0.03 * ((laneIndex + index) % 3), bob: laneIndex * 1.7 + index };
    }),
  );

  const buoys = water.buoys.map((buoy, index) => {
    const red = buoy.colour === "red";
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.032, 0.11, 8),
      new THREE.MeshStandardMaterial({ color: red ? 0x8f2a24 : 0x2f6b3b, roughness: 0.7 }),
    );
    body.position.y = 0.055;
    const lampMaterial = new THREE.MeshBasicMaterial({ color: red ? 0xff5a4f : 0x6dff8b });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), lampMaterial);
    lamp.position.y = 0.13;
    group.add(body, lamp);
    group.position.copy(position(buoy.point[0], buoy.point[1], WATER_Y));
    scene.add(group);
    return { group, lampMaterial, red, phase: index * 0.83 };
  });

  const point = new THREE.Vector3();
  const lit = new THREE.Color();
  return {
    update(seconds: number, blink = true) {
      time.value = seconds;
      for (const boat of boats) {
        // Out along the lane and back again.
        const travel = (boat.phase * boat.lane.total * 2 + seconds * boat.speed) % (boat.lane.total * 2);
        const outward = travel <= boat.lane.total;
        const heading = along(boat.lane, outward ? travel : boat.lane.total * 2 - travel, point);
        boat.mesh.position.set(point.x, point.y + 0.012 * Math.sin(seconds * 1.4 + boat.bob), point.z);
        boat.mesh.rotation.set(0.04 * Math.sin(seconds * 1.1 + boat.bob), -heading + (outward ? 0 : Math.PI), 0);
      }
      for (const buoy of buoys) {
        buoy.group.position.y = WATER_Y + 0.01 * Math.sin(seconds * 1.2 + buoy.phase);
        // Slow lamp: on for about a second in every three.
        const on = !blink || (seconds + buoy.phase) % 3 < 0.9;
        lit.setHex(buoy.red ? 0xff5a4f : 0x6dff8b).multiplyScalar(on ? 1 : 0.25);
        buoy.lampMaterial.color.copy(lit);
      }
    },
  };
}
