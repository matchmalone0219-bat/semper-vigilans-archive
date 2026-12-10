// The Bat-Signal as a turnable 3D lamp, built from a 3D-print model (public/media/gear-archive/signal/bat-signal.glb:
// four nodes — iron, lever, bat, lens). Throwing the lever on the control box (or the panel's switch) strikes the
// lamp: the lens flickers up amber behind the slats and the torch-cut bat, and a beam leaves along the drum axis.
// Renders on demand only: while dragging, while the strike animates, and on resize.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const SIGNAL_MODEL = "/media/gear-archive/signal/bat-signal.glb";
// Lens centre and drum axis in model units, measured when the model was built (signal-build.ts).
const LENS_CENTER = new THREE.Vector3(0.0026, 1.3073, 0.3104);
const AXIS = new THREE.Vector3(-0.0247, 0.4213, 0.9066).normalize();
const LEVER_THROW = -0.95; // radians about the lever's hinge, from off to on
const STRIKE = [0, 0.9, 0.15, 0.7, 0.25, 1]; // lens brightness keyframes across the strike

// Break up the sheen of the dark finish, with isolated oxidation at moisture traps.
const NOISE = `
  float svHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float svNoise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(svHash(i), svHash(i + vec3(1, 0, 0)), f.x), mix(svHash(i + vec3(0, 1, 0)), svHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(svHash(i + vec3(0, 0, 1)), svHash(i + vec3(1, 0, 1)), f.x), mix(svHash(i + vec3(0, 1, 1)), svHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  float svFbm(vec3 p) { float a = 0.5, s = 0.0; for (int k = 0; k < 4; k++) { s += a * svNoise(p); p *= 2.03; a *= 0.5; } return s; }`;
function weatheredHousing(material: THREE.MeshStandardMaterial, restPose: THREE.Matrix4) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.svRestPose = { value: restPose };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 svRestPose;\nvarying vec3 svPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nsvPos = (svRestPose * vec4(position, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 svPos;\n${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float patina = svFbm(svPos * 5.5);
        float grain = svNoise(svPos * 91.0);
        float base = 1.0 - smoothstep(0.10, 0.32, svPos.y);
        vec3 fromLens = svPos - vec3(0.0026, 1.3073, 0.3104);
        vec3 axis = normalize(vec3(-0.0247, 0.4213, 0.9066));
        float depth = dot(fromLens, axis);
        float radius = length(fromLens - depth * axis);
        float lip = smoothstep(0.61, 0.66, radius) * (1.0 - smoothstep(0.72, 0.76, radius))
                  * (1.0 - smoothstep(0.06, 0.14, abs(depth)))
                  * (1.0 - smoothstep(0.94, 1.25, svPos.y));
        float exposure = max(base, lip);
        float mottling = svFbm(svPos * vec3(23.0, 13.0, 23.0) + 3.7);
        float oxide = smoothstep(0.59, 0.71, mottling + 0.13 * exposure + 0.07 * (grain - 0.5))
                    * mix(0.07, 0.62, exposure);
        diffuseColor.rgb *= 0.90 + 0.22 * patina;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.064, 0.034, 0.023) * (0.80 + 0.35 * grain), oxide);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (patina - 0.47) * 0.30 + (grain - 0.5) * 0.05 + oxide * 0.23, 0.0, 1.0);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.16, oxide);");
  };
  material.customProgramCacheKey = () => "signal-housing-patina";
  return material;
}

type Props = { lit: boolean; onToggle: () => void; label: string; onReady?: () => void };

export default function GearSignalLamp({ lit, onToggle, label, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const litRef = useRef(lit);
  const api = useRef<{ setLit: (on: boolean) => void } | null>(null);
  const readyCallback = useRef(onReady);
  readyCallback.current = onReady;
  const toggle = useRef(onToggle);
  toggle.current = onToggle;
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0d10);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    scene.environmentIntensity = 0.22;
    const camera = new THREE.PerspectiveCamera(30, 1.5, 0.1, 60);
    camera.position.set(3.7, 1.45, 3.1);
    scene.add(new THREE.HemisphereLight(0x8e99a8, 0x0c0d0f, 0.4));
    const key = new THREE.DirectionalLight(0xd6dbe2, 1.9);
    key.position.set(3, 4, 2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8090a6, 1.3);
    rim.position.set(-3, 2.5, -3);
    scene.add(rim);
    // Amber light thrown forward by the lamp onto its own slats and bat only, so they read as silhouettes with lit
    // edges while the base stays dark (INART's lit photograph).
    const glow = new THREE.PointLight(0xff9a3c, 0, 1.25, 2);
    glow.position.copy(LENS_CENTER).addScaledVector(AXIS, 0.06);
    scene.add(glow);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-0.25, 1.15, 0.2);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !reduced;
    controls.rotateSpeed = 0.6;
    const polar = Math.acos((camera.position.y - controls.target.y) / camera.position.clone().sub(controls.target).length());
    controls.minPolarAngle = polar - 0.25;
    controls.maxPolarAngle = polar + 0.12;
    controls.update();

    const housingPose = new THREE.Matrix4();
    const iron = weatheredHousing(new THREE.MeshStandardMaterial({ color: 0x302f2d, metalness: 0.60, roughness: 0.53 }), housingPose);
    const bat = new THREE.MeshStandardMaterial({ color: 0x222321, metalness: 0.59, roughness: 0.64 });
    const handle = new THREE.MeshStandardMaterial({ color: 0x373633, metalness: 0.71, roughness: 0.43 });
    // Off, the reflector behind the slats is pale frosted glass; on, it burns amber.
    const lens = new THREE.MeshStandardMaterial({ color: 0xa9a49a, metalness: 0.1, roughness: 0.45, emissive: 0xff8a24, emissiveIntensity: 0 });
    // The beam: an open cone along the drum axis, brightest at the lamp and fading outwards and towards its rim.
    const beamMaterial = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { strength: { value: 0 } },
      vertexShader: `varying float vAlong; varying vec3 vNormal; varying vec3 vView;
        void main() { vAlong = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal); vView = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float strength; varying float vAlong; varying vec3 vNormal; varying vec3 vView;
        void main() { float edge = pow(abs(dot(vNormal, vView)), 1.6);
          float fade = pow(1.0 - vAlong, 1.4);
          gl_FragColor = vec4(vec3(1.0, 0.7, 0.36) * edge * fade * strength * 0.34, 1.0); }`,
    });
    const BEAM = 9;
    const beamGeometry = new THREE.CylinderGeometry(1.15, 0.58, BEAM, 64, 1, true);
    beamGeometry.translate(0, BEAM / 2, 0);
    // Cylinder uv.y is 0 at its base (the lamp end after the translate) and 1 at the far end.
    const beam = new THREE.Mesh(beamGeometry, beamMaterial);
    beam.position.copy(LENS_CENTER).addScaledVector(AXIS, 0.05);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), AXIS);
    beam.visible = false;
    scene.add(beam);

    let lever: THREE.Object3D | null = null;
    let hinge: THREE.Object3D | null = null;
    let frame = 0;
    let level = 0; // current lamp brightness 0..1
    let strike: { from: number; start: number; to: number } | null = null;

    function size() {
      const w = el!.clientWidth, h = el!.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    }
    function applyLevel() {
      lens.emissiveIntensity = level * 1.35;
      lens.color.setScalar(0.26 - level * 0.23);
      glow.intensity = level * 4;
      beamMaterial.uniforms.strength!.value = level;
      beam.visible = level > 0.01;
    }
    function draw() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      let again = controls.update();
      if (strike) {
        const t = Math.min(1, (now - strike.start) / (strike.to ? 900 : 260));
        if (strike.to) {
          const i = Math.min(STRIKE.length - 2, Math.floor(t * (STRIKE.length - 1)));
          level = t >= 1 ? 1 : STRIKE[i]!;
        } else level = strike.from * (1 - t);
        if (hinge) hinge.rotation.x = LEVER_THROW * (strike.to ? Math.min(1, t * 4) : 1 - Math.min(1, t * 2));
        applyLevel();
        if (t >= 1) strike = null; else again = true;
      }
      renderer.render(scene, camera);
      if (again) draw();
    }
    function setLit(on: boolean) {
      if (reduced) {
        level = on ? 1 : 0;
        if (hinge) hinge.rotation.x = on ? LEVER_THROW : 0;
        applyLevel(); draw();
        return;
      }
      strike = { from: level, start: performance.now(), to: on ? 1 : 0 };
      draw();
    }
    api.current = { setLit };
    controls.addEventListener("change", draw);

    // Clicking the lever itself throws it.
    const ray = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const onDown = (event: PointerEvent) => { down = { x: event.clientX, y: event.clientY }; };
    const onUp = (event: PointerEvent) => {
      if (!down || !lever || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) return;
      const box = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1), camera);
      if (ray.intersectObject(lever, true).length) toggle.current();
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    // eslint-disable-next-line react-hooks/rules-of-hooks -- Meshopt worker setup is not a React Hook.
    MeshoptDecoder.useWorkers?.(1);
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(SIGNAL_MODEL).then((gltf) => {
      if (disposed) return;
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.deleteAttribute("color");
        if (object.name === "iron") housingPose.copy(object.matrixWorld);
        object.material = object.name === "iron" ? iron : object.name === "lens" ? lens : object.name === "lever" ? handle : bat;
      });
      lever = gltf.scene.getObjectByName("lever") ?? null;
      if (lever instanceof THREE.Mesh) {
        // Hinge at the lever's foot: the centre of its lowest vertices.
        const pos = lever.geometry.attributes.position!;
        const points = Array.from({ length: pos.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(lever!.matrixWorld));
        const minY = Math.min(...points.map((p) => p.y));
        const foot = points.filter((p) => p.y < minY + 0.02);
        const pivot = foot.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(foot.length);
        hinge = new THREE.Group();
        hinge.position.copy(pivot);
        lever.parent!.add(hinge);
        hinge.attach(lever);
      }
      scene.add(gltf.scene);
      level = litRef.current ? 1 : 0;
      if (hinge) hinge.rotation.x = litRef.current ? LEVER_THROW : 0;
      applyLevel();
      setState("ready");
      readyCallback.current?.();
      size();
    }).catch(() => { if (!disposed) setState("failed"); });

    const observer = new ResizeObserver(size);
    observer.observe(el);
    size();
    return () => {
      disposed = true;
      api.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      controls.dispose();
      scene.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
      for (const material of [iron, bat, handle, lens, beamMaterial]) material.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (litRef.current === lit) return;
    litRef.current = lit;
    api.current?.setLit(lit);
  }, [lit]);

  return (
    <div ref={host} className="gear-signal-lamp" data-state={state} role="img" aria-label={label} />
  );
}
