// A riddle card as a 3D object (10-22): two die-cut pages hinged at the fold, sealed in its envelope. The viewer
// starts on the envelope's front; turn it round, click the flap (or `unsealKey`), and the flap lifts, the card
// slides out, the envelope fades and the card turns to face the viewer. The envelope's front is the art-book
// scan; its back and flap are plain paper in its colour. With `model.solid` each page is card stock with body: its outline extruded to card thickness, printed faces as
// caps, a cut edge, raised glossy lettering on the cover where the card has it; it springs back a little at the
// fold and casts a soft shadow. Without it the pages are flat die-cut planes. No mesh file is needed either way.
// Drag to turn it; `open` folds the front page out, `turned` shows the back. The lights travel with the camera, so
// whichever side is turned to the viewer is lit. Renders on demand only: while dragging, while something moves,
// and on resize.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { CardFace, CaseCardModel } from "@/lib/case-cards";
import { pageSlab, paperGrain, type PagePoint } from "@/components/case-card-solid";

/** Card stock thickness in scene units (the card is 1 tall, about 16 cm: ~0.55 mm). */
const THICKNESS = 0.0035;
/** Open, each page springs back toward the viewer by this much (radians): the card opens to about 160°. */
const SPRING = 0.17;
/** Closed, the front page stays this far off the back page (radians). */
const CLOSED_GAP = 0.012;
/** Unsealing timeline (seconds): flap lifts, card slides out, envelope fades while the card turns to the viewer. */
// One thing at a time, so the card never passes through the envelope: it slides all the way out, the envelope then
// drops away and fades, and only once it is gone does the card turn upright and to the viewer.
const FLAP = [0, 0.6], SLIDE = [0.65, 1.55], FADE = [1.5, 2.1], TURN = [2.1, 3.0];
/** The flap opened: just past upright, leaning a little toward the front (radians past the front panel's plane). */
const FLAP_OPEN = 0.12;
/** Half the envelope's thickness, and how far the card and the envelope part as it slides out. */
const ENVELOPE_DEPTH = 0.024; // deep enough for the closed card's slight gap at its edge
/** Clear space between the card's lowest point and the envelope's mouth once it is out; and how far the envelope falls as it fades. */
const CLEARANCE = 0.05, DROP = 0.3;

export type CardPhase = "sealed" | "unsealing" | "card";
/** What the glowing hotspot on the object does: open the flap, open the card, close it. */
export type HotspotKind = "unseal" | "open" | "close";

type Outline = { height: number; front: { width: number; points: PagePoint[]; holes?: PagePoint[][] }; back: { width: number; points: PagePoint[] } };

type Props = {
  model: CaseCardModel;
  open: boolean;
  turned: boolean;
  /** Changing it puts the camera back where it started. */
  resetKey: number;
  /** Changing it opens the envelope (the same as clicking its flap). */
  unsealKey: number;
  onReady?: () => void;
  onFail?: () => void;
  onPhase?: (phase: CardPhase) => void;
  /** The hotspot was clicked to open or close the card (opening the flap is handled here). */
  onHotspot?: (kind: Exclude<HotspotKind, "unseal">) => void;
  /** Which hotspot shows once nothing moves (null: none, the side that carries it faces away). */
  onHotspotChange?: (kind: HotspotKind | null) => void;
  /** A double click on the scene, off the hotspot: put everything back. */
  onReset?: () => void;
  /** Accessible names for the hotspot button. */
  hotspotLabels: Record<HotspotKind, string>;
};

export default function CaseCardModelView({ model, open, turned, resetKey, unsealKey, onReady, onFail, onPhase, onHotspot, onHotspotChange, onReset, hotspotLabels }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const target = useRef({ open, turned });
  target.current = { open, turned };
  const api = useRef<{ invalidate: () => void; reset: () => void; unseal: () => void } | null>(null);
  const callbacks = useRef({ onReady, onFail, onPhase, onHotspot, onHotspotChange, onReset, hotspotLabels });
  callbacks.current = { onReady, onFail, onPhase, onHotspot, onHotspotChange, onReset, hotspotLabels };
  const hotspotButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const disposables: { dispose: () => void }[] = [];
    let wall: THREE.Mesh | null = null;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      callbacks.current.onFail?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.touchAction = "none";
    const solid = model.solid;
    if (solid) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // A dim room for reflections: what makes the gold lettering read as metal and the red ink as gloss.
    const foil = model.envelope.foil;
    const pmrem = solid || foil ? new THREE.PMREMGenerator(renderer) : null;
    const environment = pmrem ? pmrem.fromScene(new RoomEnvironment(), 0.04).texture : null;
    if (environment) {
      scene.environment = environment;
      scene.environmentIntensity = 0.45;
    }
    const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
    camera.position.set(0.12, 0.3, 3);
    scene.add(camera); // the lamps ride on it
    // A desk lamp above and right of the viewer, over a dim room.
    const hemi = new THREE.HemisphereLight(0xc9c3b8, 0x141416, 1.1);
    const key = new THREE.DirectionalLight(0xfff0dc, 1.6);
    key.position.set(1, 1.3, 0.4); // camera space; it aims at the origin
    scene.add(hemi);
    camera.add(key);
    // A low light raking across from the left: it catches the raised lettering's edges (placed in fit()).
    const rake = new THREE.DirectionalLight(0xfff4e6, solid ? 0.9 : 0);
    camera.add(rake);
    // A soft desk-flashlight following the pointer (in camera space), catching embossed ink and foil weave.
    const inspectLight = new THREE.PointLight(0xfff1dc, 0, 4.8, 1.5);
    inspectLight.position.set(0, 0.2, 0.8);
    camera.add(inspectLight);
    if (solid) {
      hemi.intensity = 0.8;
      key.intensity = 1.9;
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      const shadowCamera = key.shadow.camera;
      shadowCamera.left = -1.1; shadowCamera.right = 1.1; shadowCamera.top = 1.4; shadowCamera.bottom = -1;
      shadowCamera.near = 0.5; shadowCamera.far = 6;
      key.shadow.bias = -0.0004;
      key.shadow.normalBias = 0.004;
      key.shadow.radius = 3;
      // A wall that only takes the shadows, always just behind the card as seen from the camera (it rides on the
      // camera like the lamps, placed each frame in tick()).
      const wallGeometry = new THREE.PlaneGeometry(8, 8);
      const wallMaterial = new THREE.ShadowMaterial({ opacity: 0.38 });
      wall = new THREE.Mesh(wallGeometry, wallMaterial);
      wall.receiveShadow = true;
      camera.add(wall);
      disposables.push(wallGeometry, wallMaterial);
    }

    const H = 1;
    const wl = model.front.width / model.height, wr = model.back.width / model.height;
    const spill = (model.front.spill ?? 0) / model.height; // part of the cover's die-cut reaching past the fold
    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    const materials: THREE.Material[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const loadTexture = (url: string) =>
      loader.loadAsync(url).then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(8, maxAnisotropy);
        textures.push(texture);
        return texture;
      });
    const face = (texture: THREE.Texture, width: number, x: number, z: number, back: boolean) => {
      const material = new THREE.MeshStandardMaterial({ map: texture, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.82, metalness: 0 });
      const geometry = new THREE.PlaneGeometry(width, H);
      materials.push(material);
      geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, 0, z);
      if (back) mesh.rotation.y = Math.PI;
      return mesh;
    };

    // holder (slides the card out of the envelope) > turn (rotates about the card's centre line) > card (slides so
    // what is shown stays centred) > pages.
    const holder = new THREE.Group();
    const turn = new THREE.Group();
    const card = new THREE.Group();
    const lid = new THREE.Group(); // the front page, hinged at the fold (x = 0)
    card.add(lid);
    turn.add(card);
    holder.add(turn);
    holder.rotation.z = Math.PI / 2; // sealed, the card lies on its side in the landscape envelope
    scene.add(holder);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !reduced;
    controls.rotateSpeed = 0.7;
    controls.minPolarAngle = Math.PI / 2 - 0.7;
    controls.maxPolarAngle = Math.PI / 2 + 0.45;
    controls.target.set(0, 0, 0);

    let openNow = target.current.open ? 1 : 0;
    let turnNow = target.current.turned ? 1 : 0;
    // Sealed, the card lies in the envelope; when the flap is opened it is set (unseen, inside) to face the side the
    // viewer is on, so it comes out cover first. `spin` is its turn about the vertical axis on top of `turned`,
    // carried along while the card turns to the viewer and then eased away.
    let spin = Math.PI;
    let phase: CardPhase = "sealed";
    let unsealStart = -1; // performance.now() when unsealing began
    let present: { az: number; polar: number; radius: number; spinFrom: number; spinTo: number } | null = null;
    // Measured once the card and envelope exist: how far apart the card and the envelope travel for the card to be
    // clear of the mouth (`lift`), and how much the camera backs off meanwhile to keep both in view (`zoom`).
    let lift = 0.72, zoom = 1, slideFrom: number | null = null;
    let frame = 0;
    let last = 0;
    // Normalized pointer position (-1..1) driving the raking inspect light; settles back to rest on leave.
    const lightNow = { x: 0, y: 0, active: 0 };
    const lightTarget = { x: 0, y: 0, active: 0 };
    const backPage = new THREE.Group(); // the back page, also hinged at the fold
    card.add(backPage);

    // The envelope: front (the scan), back and flap (plain paper), closed sides and bottom; open at the top.
    const envelope = new THREE.Group();
    const envelopeMaterials: THREE.MeshStandardMaterial[] = [];
    const flapHinge = new THREE.Group();
    let flapMesh: THREE.Mesh | null = null;
    let fold: THREE.Mesh | null = null;
    let flapTip = 0, flapTipZ = 0; // where on the flap the hotspot sits, flap-local
    scene.add(envelope);
    const setPhase = (next: CardPhase) => {
      if (phase === next) return;
      phase = next;
      callbacks.current.onPhase?.(next);
    };
    const span = (t: number, [a, b]: number[]) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const smooth = (x: number) => x * x * (3 - 2 * x);
    const apply = () => {
      if (solid) {
        // Open, both pages lean toward the viewer (card stock springs back); closed, a hair's gap stays. A die-cut
        // reaching past the fold (ev-03's receiver) lies on the other page when open, as on the card: that card
        // opens flat, its front page a hair above the other.
        const spring = spill ? 0 : SPRING;
        backPage.rotation.y = -spring * openNow;
        lid.rotation.y = backPage.rotation.y + (Math.PI - CLOSED_GAP) * (1 - openNow) + 2 * spring * openNow;
        lid.position.z = spill ? 0.0008 * openNow : 0;
      } else {
        lid.rotation.y = Math.PI * (1 - openNow);
        // Open, the front page comes just in front of the back one, so a die-cut reaching past the fold (ev-03's
        // receiver) lies over the back page as on the card.
        lid.position.z = 0.004 * openNow;
      }
      card.position.x = -THREE.MathUtils.lerp(wl / 2, (wr - wl) / 2, openNow);
      turn.rotation.y = Math.PI * turnNow + spin;
    };
    const home = { polar: Math.PI / 2, radius: 3 }; // set in fit()
    const unsealStep = (now: number) => {
      const t = reduced ? TURN[1] : (now - unsealStart) / 1000;
      const lifting = smooth(span(t, FLAP));
      flapHinge.rotation.x = -Math.PI + (Math.PI + FLAP_OPEN) * lifting;
      if (fold) fold.visible = lifting === 0;
      const slide = smooth(span(t, SLIDE)), fade = smooth(span(t, FADE)), upright = smooth(span(t, TURN));
      // Slide: the card and the envelope part by `lift`, half each, until the card is clear of the mouth.
      if (slideFrom === null) slideFrom = camera.position.distanceTo(controls.target);
      holder.position.y = (lift / 2) * slide * (1 - upright);
      envelope.position.y = -(lift / 2) * slide - DROP * fade;
      if (!present) camera.position.sub(controls.target).setLength(slideFrom * (1 + (zoom - 1) * slide)).add(controls.target);
      // The envelope falls away and fades below the card; nothing of it is left when the card starts to turn.
      if (fade > 0) {
        for (const material of envelopeMaterials) { material.transparent = true; material.opacity = 1 - fade; }
        envelope.traverse((object) => { object.castShadow = false; });
      }
      if (fade >= 1) envelope.visible = false;
      // Turn: upright, back to the centre, facing the viewer while the camera comes round to the front.
      holder.rotation.z = (Math.PI / 2) * (1 - upright);
      if (upright > 0) {
        // The camera stays on the side it is on (only its distance and height settle); the card stands up and turns
        // squarely to it.
        if (!present) {
          const offset = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
          const face = spin + Math.atan2(Math.sin(offset.theta - spin), Math.cos(offset.theta - spin)); // nearest
          present = { az: offset.theta, polar: offset.phi, radius: offset.radius, spinFrom: spin, spinTo: face };
        }
        const position = new THREE.Spherical(THREE.MathUtils.lerp(present.radius, home.radius, upright), THREE.MathUtils.lerp(present.polar, home.polar, upright), present.az);
        camera.position.setFromSpherical(position).add(controls.target);
        camera.lookAt(controls.target);
        spin = THREE.MathUtils.lerp(present.spinFrom, present.spinTo, upright);
      }
      if (t >= TURN[1]) {
        envelope.visible = false;
        // Turn the camera and the card together round the vertical axis, so that the camera sits at the front:
        // the picture does not change (the lamps and the shadow wall ride on the camera), and the card's own
        // controls (open, turn over, reset) work from there.
        const offset = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
        spin -= offset.theta;
        spin = Math.atan2(Math.sin(spin), Math.cos(spin));
        offset.theta = 0;
        camera.position.setFromSpherical(offset).add(controls.target);
        camera.lookAt(controls.target);
        controls.enabled = true;
        controls.update();
        setPhase("card");
        return false;
      }
      return true;
    };
    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const want = target.current;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 6);
      const ease = (value: number, to: number) => (Math.abs(to - value) < 0.002 ? to : value + (to - value) * k);
      let moving = false, animating = false; // animating: the object itself moves (not just the view)
      if (phase === "unsealing") {
        moving = animating = unsealStep(now);
      } else {
        if (phase === "card") {
          openNow = ease(openNow, want.open ? 1 : 0);
          turnNow = ease(turnNow, want.turned ? 1 : 0);
          spin = Math.abs(spin) < 0.002 ? 0 : spin * (1 - k);
          moving = animating = spin !== 0 || openNow !== (want.open ? 1 : 0) || turnNow !== (want.turned ? 1 : 0);
        }
        moving = controls.update() || moving;
      }
      if (!reduced) {
        const lk = 1 - Math.exp(-dt * 9);
        const easeLight = (v: number, to: number) => (Math.abs(to - v) < 0.002 ? to : v + (to - v) * lk);
        lightNow.x = easeLight(lightNow.x, lightTarget.x);
        lightNow.y = easeLight(lightNow.y, lightTarget.y);
        lightNow.active = easeLight(lightNow.active, lightTarget.active);
        if (
          lightNow.x !== lightTarget.x ||
          lightNow.y !== lightTarget.y ||
          lightNow.active !== lightTarget.active
        ) {
          moving = true;
        }
        const dist = camera.position.distanceTo(controls.target);
        // Subtle grazing offset across the card face so embossing, gloss ink and foil weave shimmer under the cursor.
        inspectLight.position.set(lightNow.x * 1.15, lightNow.y * 0.95, Math.max(0.55, 0.9 - dist * 0.15));
        inspectLight.intensity = (solid || foil ? 1.15 : 0.65) * lightNow.active;
        if (solid) {
          rake.position.set(-2.4 + lightNow.x * 1.1, 0.4 + lightNow.y * 0.8, 0.7 - dist);
        }
      }
      apply();
      if (wall) wall.position.set(0, 0, -(camera.position.distanceTo(controls.target) + 0.32));
      renderer.render(scene, camera);
      placeHotspot(animating);
      if (moving) invalidate();
      else last = 0;
    };
    // The hotspot: a glowing point on the flap's tip while sealed, on the front page's outer edge once the card is
    // out (to open it, then to close it). It shows only on a side turned toward the viewer, and not while the
    // envelope or the card is animating (it follows the object while the view is dragged); it is an HTML button
    // placed over the canvas, so it takes focus and Enter like any other control.
    let hotspotKind: HotspotKind | null = null, reported: HotspotKind | null | undefined;
    const edge = ((model.front.edge ?? model.front.width) / model.height) - 0.06; // just inside the outer edge
    const toCamera = new THREE.Vector3(), normal = new THREE.Vector3(), point = new THREE.Vector3();
    const placeHotspot = (animating: boolean) => {
      const button = hotspotButton.current;
      if (!button) return;
      let kind: HotspotKind | null = null;
      if (!animating && phase === "sealed" && flapMesh && flapTip > 0) {
        scene.updateMatrixWorld(true);
        point.set(0, flapTip, flapTipZ).applyMatrix4(flapMesh.matrixWorld);
        normal.set(0, 0, 1).transformDirection(flapMesh.matrixWorld);
        kind = "unseal";
      } else if (!animating && phase === "card" && card.children.length) {
        scene.updateMatrixWorld(true);
        const opened = target.current.open;
        point.set(-edge, 0, 0).applyMatrix4(lid.matrixWorld);
        normal.set(0, 0, opened ? 1 : -1).transformDirection(lid.matrixWorld); // the inside, or the cover
        kind = opened ? "close" : "open";
      }
      if (kind) {
        toCamera.copy(camera.position).sub(point).normalize();
        if (normal.dot(toCamera) < 0.25) kind = null; // that side is turned away
      }
      if (kind) {
        const projected = point.clone().project(camera), w = el.clientWidth, h = el.clientHeight;
        const x = ((projected.x + 1) / 2) * w, y = ((1 - projected.y) / 2) * h;
        if (x < 0 || y < 0 || x > w || y > h) kind = null;
        else button.style.transform = `translate(${x}px, ${y}px)`;
      }
      hotspotKind = kind;
      button.hidden = !kind;
      if (kind) { button.dataset.kind = kind; button.setAttribute("aria-label", callbacks.current.hotspotLabels[kind]); }
      // Report only when nothing animates, so the hint does not flicker while the card opens or closes.
      if (!animating && phase !== "unsealing" && kind !== reported) { reported = kind; callbacks.current.onHotspotChange?.(kind); }
    };
    const onHotspotClick = () => {
      if (hotspotKind === "unseal") unseal();
      else if (hotspotKind) { callbacks.current.onHotspot?.(hotspotKind); }
      if (hotspotButton.current) hotspotButton.current.hidden = true;
      invalidate();
    };
    const hotspotElement = hotspotButton.current;
    hotspotElement?.addEventListener("click", onHotspotClick);
    const onDoubleClick = () => { if (phase !== "unsealing") callbacks.current.onReset?.(); };
    renderer.domElement.addEventListener("dblclick", onDoubleClick);

    const unseal = () => {
      if (phase !== "sealed" || !flapMesh) return;
      // Inside the envelope nothing of the card shows: face it to the viewer's side (front of the envelope: 0, its
      // back, where the flap is: a half turn).
      const az = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).theta;
      spin = Math.cos(az) >= 0 ? 0 : Math.PI;
      unsealStart = performance.now();
      controls.enabled = false;
      setPhase("unsealing");
      invalidate();
    };
    // Clicking the flap (a press without a drag) unseals; the pointer shows a hand over it.
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const overFlap = (event: PointerEvent) => {
      if (!flapMesh) return false;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObject(flapMesh, false).length > 0;
    };
    let down: { x: number; y: number } | null = null;
    const onPointerDown = (event: PointerEvent) => { down = { x: event.clientX, y: event.clientY }; };
    const onPointerUp = (event: PointerEvent) => {
      const press = down && Math.hypot(event.clientX - down.x, event.clientY - down.y) < 6;
      down = null;
      if (press && phase === "sealed" && overFlap(event)) unseal();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.buttons) {
        if (lightTarget.active !== 0) {
          lightTarget.active = 0;
          invalidate();
        }
        return;
      }
      if (!reduced) {
        const rect = renderer.domElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          lightTarget.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
          lightTarget.y = Math.max(-1, Math.min(1, -((event.clientY - rect.top) / rect.height) * 2 + 1));
          lightTarget.active = 1;
          invalidate();
        }
      }
      renderer.domElement.style.cursor = phase === "sealed" && overFlap(event) ? "pointer" : "";
    };
    const onPointerLeave = () => {
      if (lightTarget.active === 0 && lightTarget.x === 0 && lightTarget.y === 0) return;
      lightTarget.x = 0;
      lightTarget.y = 0;
      lightTarget.active = 0;
      invalidate();
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    const invalidate = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(tick);
    };
    controls.addEventListener("change", invalidate);

    const fit = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Room for the open card (about 1.6 wide) and for card and envelope parting as it slides out (about 1.8 tall).
      const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(0.95 / (t * camera.aspect), 0.92 / t);
      camera.position.sub(controls.target).setLength(distance).add(controls.target);
      home.radius = distance;
      rake.position.set(-2.4, 0.4, 0.7 - distance); // camera space: low from the left, just in front of the card
      controls.minDistance = distance * 0.55;
      controls.maxDistance = distance * 1.25;
      camera.updateProjectionMatrix();
      invalidate();
    };
    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(el);
    fit();
    controls.saveState();
    home.polar = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).phi;

    api.current = {
      invalidate,
      reset: () => {
        if (phase === "unsealing") return;
        controls.reset();
        invalidate();
      },
      unseal,
    };

    // The envelope, landscape as in the art book and the replicas: the card lies on its side in it (see `holder`).
    // Its size comes from the replica envelopes; its front texture is laid out to that size (envelope-fronts.js).
    const buildEnvelope = (front: THREE.Texture, weave: THREE.Texture | null, sealed: THREE.Box3) => {
      const [ew, eh] = model.envelope.size, d = ENVELOPE_DEPTH;
      // Two sheets of paper that meet at the edges: each sheet's distance from the middle plane falls to nothing
      // at the sides and the bottom along a quarter ellipse (a soft pillow), and stays open at the mouth on top.
      // The fall-off is kept clear of the card sealed inside (measured), so the card never shows through either
      // sheet as it slides out.
      const cardZ = Math.max(Math.abs(sealed.min.z), Math.abs(sealed.max.z)) + 0.003;
      const need = Math.min(0.95, cardZ / d); // the fraction of `d` the sheets keep where the card's edge is
      const reachFor = (margin: number) => Math.min(0.08, Math.max(0.012, margin / (1 - Math.sqrt(1 - need * need))));
      const sideR = reachFor(ew / 2 - Math.max(Math.abs(sealed.min.x), Math.abs(sealed.max.x)));
      const bottomR = reachFor(sealed.min.y + eh / 2);
      const ellipse = (t: number) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, Math.max(0, t))) ** 2));
      const gx = (x: number) => ellipse((ew / 2 - Math.abs(x)) / sideR);
      const gy = (y: number) => ellipse((y + eh / 2) / bottomR);
      // At the mouth the sheets stay apart only as far as the card needs to pass, opening to the full depth below.
      const topR = 0.05, gTop = (y: number) => need + (1 - need) * ellipse((eh / 2 - y) / topR);
      const sheetZ = (x: number, y: number) => d * Math.min(gx(x), gy(y), gTop(y));
      const frontMap = front;
      const weaveImage = weave?.image as HTMLImageElement | undefined;
      // Back: the paper with the faint seams of the side and bottom flaps.
      const backCanvas = document.createElement("canvas");
      backCanvas.width = 512; backCanvas.height = Math.round((512 * eh) / ew);
      const bg = backCanvas.getContext("2d")!, bw = backCanvas.width, bh = backCanvas.height;
      bg.fillStyle = model.envelope.color; bg.fillRect(0, 0, bw, bh);
      // A fabric pouch: its own weave across the back.
      if (weaveImage) for (let y = 0; y < bh; y += weaveImage.height) for (let x = 0; x < bw; x += weaveImage.width) bg.drawImage(weaveImage, x, y);
      bg.strokeStyle = "rgba(0,0,0,0.16)"; bg.lineWidth = 2;
      bg.beginPath(); bg.moveTo(0, bh); bg.lineTo(bw * 0.5, bh * 0.42); bg.lineTo(bw, bh); bg.stroke();
      const backMap = new THREE.CanvasTexture(backCanvas);
      backMap.colorSpace = THREE.SRGBColorSpace;
      textures.push(backMap);
      const grain = paperGrain(256, 41);
      grain.repeat.set(4, 5);
      textures.push(grain);
      const paperOf = (params: THREE.MeshStandardMaterialParameters) => {
        // Paper, or aluminised fire-resistant fabric: a soft metallic sheen over its weave.
        const finish = foil ? { roughness: 0.42, metalness: 0.6, normalScale: new THREE.Vector2(0.4, 0.4) } : { roughness: 0.9, metalness: 0, normalScale: new THREE.Vector2(0.15, 0.15) };
        const material = new THREE.MeshStandardMaterial({ normalMap: grain, ...finish, ...params });
        materials.push(material); envelopeMaterials.push(material);
        return material;
      };
      const frontMaterial = paperOf({ map: frontMap });
      const backMaterial = paperOf({ map: backMap });
      // The flap a shade darker than the back, so it reads even without shadows.
      let flapMap: THREE.Texture | undefined;
      if (weave) { flapMap = weave.clone(); flapMap.wrapS = flapMap.wrapT = THREE.RepeatWrapping; flapMap.repeat.set(1.3, 2.4); flapMap.needsUpdate = true; textures.push(flapMap); }
      const flapMaterial = paperOf({ color: new THREE.Color(flapMap ? "#ffffff" : model.envelope.color).multiplyScalar(0.86), map: flapMap, side: THREE.DoubleSide });
      // As a real envelope is made: the pocket is open only at the mouth, between the front panel and the back; the
      // flap is the front panel's own continuation, folded over the top edge and down onto the back. Sealed, the
      // fold closes the top; opened, the flap stands up above the front panel and the card slides out of the
      // mouth behind it (on the back's side), not in front of it.
      const sheet = new THREE.PlaneGeometry(ew, eh, 120, 96);
      { const position = sheet.attributes.position;
        for (let i = 0; i < position.count; i++) position.setZ(i, sheetZ(position.getX(i), position.getY(i))); }
      sheet.computeVertexNormals();
      geometries.push(sheet);
      const frontSheet = new THREE.Mesh(sheet, frontMaterial);
      const backSheet = new THREE.Mesh(sheet, backMaterial);
      backSheet.rotation.y = Math.PI; // the same sheet, facing the other way
      const body = new THREE.Group();
      body.add(frontSheet, backSheet);
      // The flap: a pointed triangle, its tip a little past halfway down the back when sealed (replicas). It turns
      // about the top edge's centre line; offset by the envelope's half depth, it lies on the back when sealed
      // (a half turn) and in the front panel's plane when open, so its root travels over the top like a fold.
      // It is curved like the back sheet under it (thin at the corners, the mouth's narrower gap at its root), so
      // sealed it lies on the back and open it carries on from the front's top edge; built as a fine grid of rows
      // narrowing to the tip.
      const fh = Math.min(eh * 0.62, ew * 0.45), flapGeometry = new THREE.BufferGeometry();
      { const rows = 24, cols = 32, tipHalf = ew * 0.03, position: number[] = [], uv: number[] = [], index: number[] = [];
        for (let r = 0; r <= rows; r++) {
          const v = r / rows, half = (ew / 2) * (1 - v) + tipHalf * v;
          for (let c = 0; c <= cols; c++) {
            const x = -half + (2 * half * c) / cols;
            position.push(x, v * fh, sheetZ(x, eh / 2 - v * fh) + 0.0012); uv.push(x / ew + 0.5, v);
          }
        }
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const a = r * (cols + 1) + c, b = a + cols + 1;
          index.push(a, a + 1, b, a + 1, b + 1, b);
        }
        flapGeometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
        flapGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        flapGeometry.setIndex(index);
        flapGeometry.computeVertexNormals(); }
      geometries.push(flapGeometry);
      flapMesh = new THREE.Mesh(flapGeometry, flapMaterial);
      flapTip = fh * 0.78;
      flapTipZ = sheetZ(0, eh / 2 - flapTip) + 0.0012;
      flapHinge.position.set(0, eh / 2, 0);
      flapHinge.rotation.x = -Math.PI;
      flapHinge.add(flapMesh);
      // The fold over the top edge while sealed: a strip closing the mouth (as wide as the sheets are apart there),
      // gone as the flap starts to lift.
      const foldGeometry = new THREE.BufferGeometry();
      { const cols = 48, position: number[] = [], index: number[] = [];
        for (let c = 0; c <= cols; c++) { const x = -ew / 2 + (ew * c) / cols, z = sheetZ(x, eh / 2) + 0.0012; position.push(x, eh / 2 + 0.0006, z, x, eh / 2 + 0.0006, -z); }
        for (let c = 0; c < cols; c++) { const a = 2 * c; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
        foldGeometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
        foldGeometry.setIndex(index);
        foldGeometry.computeVertexNormals(); }
      geometries.push(foldGeometry);
      fold = new THREE.Mesh(foldGeometry, flapMaterial);
      for (const mesh of [frontSheet, backSheet, flapMesh, fold]) { mesh.castShadow = true; mesh.receiveShadow = true; }
      envelope.add(body, flapHinge, fold);
    };
    const loadData = (url: string) => loader.loadAsync(url).then((texture) => { textures.push(texture); return texture; }); // linear data
    Promise.all([
      loadTexture(model.front.cover),
      loadTexture(model.front.inside),
      loadTexture(model.back.inside),
      loadTexture(model.back.outside),
      loadTexture(model.envelope.texture),
      foil ? loadTexture(foil.weave) : null,
      solid ? fetch(solid.outline).then((response) => { if (!response.ok) throw new Error(response.statusText); return response.json() as Promise<Outline>; }) : null,
      // Each face's relief and surface maps, as { face: { normal, surface } }.
      Promise.all((["cover", "frontInside", "backInside"] as CardFace[]).map(async (face) => {
        const spec = solid?.faces?.[face];
        return [face, { normal: spec?.normal ? await loadData(spec.normal) : undefined, surface: spec?.surface ? await loadData(spec.surface) : undefined }] as const;
      })).then((entries) => Object.fromEntries(entries) as Record<CardFace, { normal?: THREE.Texture; surface?: THREE.Texture }>),
    ])
      .then(([cover, frontInside, backInside, backOutside, envelopeFront, envelopeWeave, outline, faceMaps]) => {
        if (disposed) return;
        if (outline) {
          // Card stock: each page's outline extruded, faces mapped back to their texture pixels.
          const px = outline.height, fw = outline.front.width + (model.front.spill ?? 0), bw = outline.back.width, sp = model.front.spill ?? 0;
          const grain = paperGrain();
          grain.repeat.set(5, 6);
          textures.push(grain);
          const stockRoughness = solid?.stock?.roughness ?? 0.86;
          // A face: its print, and its own relief and surface where it has them (raised or pressed-in print, gloss).
          const paper = (map: THREE.Texture, face?: CardFace, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
            const maps = face ? faceMaps[face] : undefined;
            const material = new THREE.MeshStandardMaterial({
              map, roughness: stockRoughness, metalness: 0, normalMap: grain, normalScale: new THREE.Vector2(0.18, 0.18),
              ...(maps?.normal ? { normalMap: maps.normal, normalScale: new THREE.Vector2(1, 1) } : {}),
              ...(maps?.surface ? { roughness: 1, roughnessMap: maps.surface, metalness: 1, metalnessMap: maps.surface } : {}),
              ...extra,
            });
            materials.push(material);
            return material;
          };
          const edge = new THREE.MeshStandardMaterial({ color: solid?.stock?.edge ?? 0xe2dccf, roughness: 0.95 });
          materials.push(edge);
          const v = (y: number) => 1 - y; // canvas rows run down, texture v runs up
          // Back page: outline in inside-right pixels; x runs out from the fold.
          const backPoints = outline.back.points.map(([x, y]): PagePoint => [(x + 0.5) / px, 0.5 - (y + 0.5) / px]);
          const backGeometry = pageSlab(backPoints, THICKNESS,
            ([x, y]) => [(x * px) / bw, v(0.5 - y)],
            ([x, y]) => [1 - (x * px) / bw, v(0.5 - y)]);
          // Front page: outline in cover pixels (the cover's left edge is `spill` past the fold); x runs out to -wl.
          const frontPoints = outline.front.points.map(([x, y]): PagePoint => [(sp - (x + 0.5)) / px, 0.5 - (y + 0.5) / px]);
          const frontUV = ([x, y]: PagePoint): PagePoint => [(x * px + (fw - sp)) / fw, v(0.5 - y)];
          const coverUV = ([x, y]: PagePoint): PagePoint => [(sp - x * px) / fw, v(0.5 - y)];
          const frontGeometry = pageSlab(frontPoints, THICKNESS, frontUV, coverUV);
          geometries.push(backGeometry, frontGeometry);
          const backMesh = new THREE.Mesh(backGeometry, [paper(backInside, "backInside"), paper(backOutside), edge]);
          const holes = (outline.front.holes ?? []).map((hole) => hole.map(([x, y]): PagePoint => [(sp - (x + 0.5)) / px, 0.5 - (y + 0.5) / px]));
          const pages = [backMesh];
          if (holes.length) {
            // Two layers: the inner one carries the inside print and, on its back, what shows through the holes (the
            // cover print, matte); the outer one is the cover, cut through at the holes, its cut walls in edge colour.
            const outerGeometry = pageSlab(frontPoints, THICKNESS, frontUV, coverUV, holes, -THICKNESS);
            geometries.push(outerGeometry);
            const under = paper(cover, undefined, { roughness: 0.82 });
            pages.push(new THREE.Mesh(frontGeometry, [paper(frontInside, "frontInside"), under, edge]), new THREE.Mesh(outerGeometry, [edge, paper(cover, "cover"), edge]));
          } else {
            pages.push(new THREE.Mesh(frontGeometry, [paper(frontInside, "frontInside"), paper(cover, "cover"), edge]));
          }
          for (const mesh of pages) { mesh.castShadow = true; mesh.receiveShadow = true; }
          backPage.add(backMesh);
          lid.add(...pages.slice(1));
        } else {
          // Pages: the front page's inside faces the viewer when open; closed, it folds over and shows the cover.
          // The front page's planes span from its outer edge to `spill` past the fold (transparent on the inside face).
          lid.add(face(frontInside, wl + spill, (spill - wl) / 2, -0.003, false), face(cover, wl + spill, (spill - wl) / 2, -0.0035, true));
          card.add(face(backInside, wr, wr / 2, 0, false), face(backOutside, wr, wr / 2, -0.0005, true));
        }
        // The card as it lies sealed: the envelope is shaped round it, and it must travel past the mouth to leave.
        apply();
        scene.updateMatrixWorld(true);
        const sealed = new THREE.Box3().setFromObject(holder);
        buildEnvelope(envelopeFront, envelopeWeave, sealed);
        const mouth = model.envelope.size[1] / 2;
        lift = mouth - sealed.min.y + CLEARANCE;
        // Fit the parted pair: the card's top and the envelope's bottom, against what the camera shows at rest.
        const reach = Math.max(sealed.max.y + lift / 2, mouth + lift / 2) + 0.06;
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const shown = t * home.radius; // half the view's height at rest
        zoom = Math.max(1, reach / shown);
        apply();
        invalidate();
        callbacks.current.onReady?.();
      })
      .catch(() => {
        if (!disposed) callbacks.current.onFail?.();
      });

    return () => {
      disposed = true;
      api.current = null;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("dblclick", onDoubleClick);
      hotspotElement?.removeEventListener("click", onHotspotClick);
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      for (const texture of textures) texture.dispose();
      for (const material of materials) material.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const item of disposables) item.dispose();
      environment?.dispose();
      pmrem?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [model]);

  useEffect(() => {
    api.current?.invalidate();
  }, [open, turned]);

  useEffect(() => {
    if (resetKey) api.current?.reset();
  }, [resetKey]);

  useEffect(() => {
    if (unsealKey) api.current?.unseal();
  }, [unsealKey]);

  return (
    <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing [&>canvas]:block [&>canvas]:size-full">
      <button ref={hotspotButton} type="button" className="cf-card-hotspot" hidden />
    </div>
  );
}

