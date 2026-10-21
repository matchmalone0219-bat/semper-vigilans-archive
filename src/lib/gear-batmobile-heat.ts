import * as THREE from 'three';
import type { CockpitMotion } from './gear-batmobile-motion';

type HeatEngine = { lit: number; rpm: number; motion: CockpitMotion };

function hoodHeatTarget({ lit, rpm, motion }: HeatEngine) {
  if (motion.phase === 'off') return 0;
  if (motion.phase === 'cranking') return .025 * lit;
  return .48 * lit + .5 * THREE.MathUtils.clamp((rpm - .12) / .88, 0, 1);
}

/** Light inside the three oval pipe mouths on each side of the raised hood assembly. */
export function createHoodHeat(renderer: THREE.WebGLRenderer, reduced: boolean) {
  const group = new THREE.Group(); group.name = 'Hood pipe heat';
  const air = new THREE.Scene(); air.name = 'Hood heat refraction';
  const coreGeometry = new THREE.SphereGeometry(1, 20, 12);
  const coreMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const plumeGeometry = new THREE.PlaneGeometry(.16, .27);
  const uniforms = { frame: { value: null as THREE.FramebufferTexture | null }, resolution: { value: new THREE.Vector2() }, heat: { value: 0 }, time: { value: 0 } };
  const plumeMaterial = new THREE.ShaderMaterial({
    name: 'Local hot air', uniforms, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      uniform sampler2D frame;
      uniform vec2 resolution;
      uniform float heat;
      uniform float time;
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        float width = mix(.49, .28, vUv.y);
        float mask = (1.0 - smoothstep(width * .4, width, abs(vUv.x - .5)))
          * smoothstep(0.0, .15, vUv.y) * (1.0 - smoothstep(.45, 1.0, vUv.y));
        if (mask < .002) discard;
        float phase = vWorld.z * 43.0 + vWorld.x * 17.0;
        float rise = vUv.y * 22.0 - time * 3.8;
        vec2 ripple = vec2(sin(rise + phase) * .7 + sin(rise * 1.79 - phase) * .3,
          cos(rise * 1.31 + phase) * .22);
        vec2 screen = gl_FragCoord.xy / resolution;
        vec2 offset = ripple * mask * heat * 1.8 * clamp(resolution.y / 700.0, .6, 1.5) / resolution;
        // The copied frame is already tone mapped and display encoded. Pass its colours through unchanged.
        gl_FragColor = vec4(texture2D(frame, clamp(screen + offset, .5 / resolution, 1.0 - .5 / resolution)).rgb, mask);
      }`,
  });
  const cores: THREE.Mesh[] = [], plumes: THREE.Mesh[] = [];
  const lights: THREE.PointLight[] = [];
  // From the existing hood supplement: rail centres ±.419, mouths face outward at ±.449;
  // STL Y=82/106/130 becomes glTF Z=1.68/1.44/1.20, with the pipe axis at Y=1.004.
  for (const side of [-1, 1]) {
    for (const z of [1.68, 1.44, 1.20]) {
      const core = new THREE.Mesh(coreGeometry, coreMaterial);
      core.name = `Hood pipe glow ${side} ${z}`;
      core.position.set(side * .443, 1.004, z); core.scale.set(.007, .015, .037);
      core.visible = false; group.add(core); cores.push(core);
      const plume = new THREE.Mesh(plumeGeometry, plumeMaterial);
      plume.name = `Hood pipe air ${side} ${z}`;
      plume.position.set(side * .468, 1.13, z);
      air.add(plume); plumes.push(plume);
    }
    const light = new THREE.PointLight(0xff400a, 0, .7, 2);
    light.position.set(side * .465, 1.025, 1.44); group.add(light); lights.push(light);
  }
  let level = 0, previous = 0;
  const size = new THREE.Vector2(), frustum = new THREE.Frustum(), projection = new THREE.Matrix4();
  function update(engine: HeatEngine, now: number) {
    const goal = hoodHeatTarget(engine);
    const dt = previous ? Math.max(0, (now - previous) / 1000) : 0; previous = now;
    level = reduced ? goal : THREE.MathUtils.lerp(level, goal, 1 - Math.exp(-dt * (goal > level ? 4 : 2.4)));
    if (Math.abs(goal - level) < .001) level = goal;
    const flicker = reduced ? 1 : 1 + .018 * Math.sin(now * .023) + .012 * Math.sin(now * .037);
    // Keep zero-strength lights in the scene while cold: changing the light count at ignition
    // would recompile every lit cabin material in the middle of the short cranking phase.
    for (const core of cores) core.visible = level > .001;
    coreMaterial.color.setRGB(level * flicker * 4.2, level * flicker * .34, level * flicker * .014);
    for (const light of lights) light.intensity = level * flicker * .85;
    uniforms.heat.value = level; uniforms.time.value = now / 1000;
    return Math.abs(level - goal) > .001;
  }
  function render(camera: THREE.PerspectiveCamera) {
    if (reduced || level < .015) return;
    for (const plume of plumes) { plume.quaternion.copy(camera.quaternion); plume.updateMatrixWorld(); }
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (!plumes.some(plume => frustum.intersectsObject(plume))) return;
    renderer.getDrawingBufferSize(size);
    if (!uniforms.frame.value || !uniforms.resolution.value.equals(size)) {
      uniforms.frame.value?.dispose();
      const texture = new THREE.FramebufferTexture(size.x, size.y);
      texture.minFilter = texture.magFilter = THREE.LinearFilter;
      uniforms.frame.value = texture; uniforms.resolution.value.copy(size);
    }
    // Copy the full drawing buffer, retaining its antialiasing and resolution. The existing depth buffer
    // occludes the small world-space plumes behind the dashboard, hood and window frame.
    renderer.copyFramebufferToTexture(uniforms.frame.value);
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    try { renderer.render(air, camera); }
    finally { renderer.autoClear = autoClear; }
  }
  function dispose() {
    uniforms.frame.value?.dispose(); coreGeometry.dispose(); coreMaterial.dispose(); plumeGeometry.dispose(); plumeMaterial.dispose();
    group.removeFromParent(); air.clear();
  }
  return { group, update, render, dispose };
}
