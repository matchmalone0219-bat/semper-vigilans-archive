import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";
import { createJiti } from "jiti";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const helper = join(root, "src/local-tools/gear-outline-paths.ts");
const jiti = createJiti(import.meta.url, { fsCache: false, alias: { "@": join(root, "src") } });
const paths = existsSync(helper) ? jiti(helper) : null;
const options = { skip: !paths }; // The calibrator is intentionally absent from clean checkouts.

test("moving generated outline vertices preserves every subpath and untouched coordinate", options, () => {
  const { BODY_REGION_OUTLINES } = jiti(join(root, "src/lib/gear-body-regions.ts"));
  for (const regions of Object.values(BODY_REGION_OUTLINES)) {
    for (const modes of Object.values(regions)) {
      for (const path of Object.values(modes)) {
        const points = paths.parsePathToPoints(path);
        for (const index of [0, Math.floor(points.length / 2), points.length - 1]) {
          const replacement = { x: Number((points[index].x + 0.1).toFixed(2)), y: points[index].y };
          const edited = paths.updatePathPoint(path, index, replacement);
          const expected = [...points]; expected[index] = replacement;
          assert.deepEqual(paths.parsePathToPoints(edited), expected);
          assert.deepEqual(edited.match(/[MLCZ]/g), path.match(/[MLCZ]/g));
        }
      }
    }
  }
});

test("closing edges and vertex insertion never bridge separate polygons", options, () => {
  const first = "M0 0 L10 0 L10 10 L0 10 Z";
  const second = "M30 30 L40 30 L40 40 L30 40 Z";
  const path = `${first} ${second}`;
  const edges = paths.outlineEdges(path);
  assert.equal(edges.length, 8);
  assert.ok(edges.every((edge) => edge.from.subpath === edge.to.subpath));
  assert.equal(edges[3].to.x, 0);
  assert.equal(edges[7].to.x, 30);
  assert.equal(paths.addPathPoint(path, edges[3].insertIndex, { x: 0, y: 5 }),
    `M0 0 L10 0 L10 10 L0 10 L0 5 Z ${second}`);
  assert.equal(paths.deletePathPoint(path, 4), `${first} M40 30 L40 40 L30 40 Z`);
  const triangle = "M30 30 L40 30 L30 40 Z";
  assert.equal(paths.deletePathPoint(`${first} ${triangle}`, 4), `${first} ${triangle}`);
});

test("moving curve control points retains curve commands and original precision", options, () => {
  const path = "M1.12345 2.67891 C3.45678 4.12345 5.12345 6.12345 7.12345 8.12345 L9 9 L10 10 Z";
  assert.equal(paths.updatePathPoint(path, 2, { x: 5.2, y: 6.3 }),
    "M1.12345 2.67891 C3.45678 4.12345 5.2 6.3 7.12345 8.12345 L9 9 L10 10 Z");
  assert.equal(paths.deletePathPoint(path, 2), path);
  assert.equal(paths.addPathPoint(path, 2, { x: 1, y: 1 }), path);
});

// Execute the actual route handlers without starting a server or persisting browser storage.
function calibrationSession(storage) {
  const source = readFileSync(join(root, "src/routes/gear.tsx"), "utf8");
  const names = [...source.slice(source.indexOf("function Gear()"), source.indexOf("function EquipmentRecord"))
    .matchAll(/const \[(\w+),[^\]]+\] = useState/g)].map((match) => match[1]);
  const states = [], refs = [];
  let stateIndex = 0, refIndex = 0;
  const hooks = {
    lazy: () => function LazyStage() {},
    Suspense: Symbol.for("react.suspense"),
    useState(initial) {
      const index = stateIndex++;
      if (!(index in states)) states[index] = typeof initial === "function" ? initial() : initial;
      return [states[index], (value) => { states[index] = typeof value === "function" ? value(states[index]) : value; }];
    },
    useRef(initial) { return refs[refIndex++] ??= { current: initial }; },
    useCallback: (fn) => fn,
    useEffect() {},
  };
  const editor = { GearOutlineEditor() {}, InteractiveOutlineHandles() {}, ...paths };
  const require = createRequire(import.meta.url);
  const context = {
    exports: {},
    require(id) {
      if (id === "react") return hooks;
      if (id === "@tanstack/react-router") return { createFileRoute: () => (route) => route, Link() {} };
      if (id === "@/lib/i18n") return { useI18n: () => ({ locale: "zh" }) };
      if (id.endsWith(".css")) return {};
      if (id.startsWith("@/components")) return new Proxy({ CAVE_AREAS: [], DEFAULT_CAVE_OUTLINES: {} }, { get: (object, key) => object[key] ?? function () {} });
      if (id.startsWith("@/")) return jiti(join(root, "src", id.slice(2)));
      return require(id);
    },
    window: { matchMedia: () => ({ matches: true }), clearTimeout() {} },
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) },
    __editors: { "/src/local-tools/gear-outline-editor.tsx": async () => editor },
  };
  const code = source.replace(/import\.meta\.env\.DEV/g, "true")
    .replace(/import\.meta\.env\.BASE_URL/g, JSON.stringify("/"))
    .replace(/import\.meta\.glob<LocalOutlineEditor>\("\/src\/local-tools\/gear-outline-editor.tsx"\)/g, "__editors");
  vm.runInNewContext(ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText, context);
  function flatten(node) {
    if (!node || typeof node !== "object") return [];
    return [node, ...(Array.isArray(node) ? node : [node.props?.children]).flatMap(flatten)];
  }
  function find(predicate) {
    stateIndex = refIndex = 0;
    return flatten(context.exports.Route.component()).find((node) => node.props && predicate(node));
  }
  const set = (name, value) => { assert.ok(names.includes(name)); states[names.indexOf(name)] = value; };
  find(() => false);
  set("caveArea", "body"); set("editorOpen", true); set("localEditor", editor);
  set("suitOutlines", jiti(join(root, "src/lib/gear-suit-outlines.ts")));
  for (let angle = 0; angle < 3; angle++) {
    find((node) => node.props.className === "gear-body-stage").props.onKeyDown({ key: "ArrowRight", preventDefault() {} });
  }
  return { find, set, editor };
}

test("resetting and editing back regions stays isolated across cape modes and reloads", options, () => {
  const legacy = '{"3":{"belt":"M0 0 L10 0 L0 10 Z"}}';
  const storage = new Map([["custom_gear_outlines", legacy]]);
  const session = calibrationSession(storage);
  session.set("suitLayer", 2);
  const editorProps = () => session.find((node) => node.type === session.editor.GearOutlineEditor).props;
  const hit = (id) => session.find((node) => node.props["data-equipment"] === id);
  // The cape is worn only on the first layer; any later layer shows the armour.
  let cape = false;
  const toggle = () => { cape = !cape; session.find((node) => node.props["data-suit-layer"] === (cape ? "cape" : "armor")).props.onClick(); };
  const belt = editorProps().defaultOutlines.belt;
  editorProps().onUpdateOutline("belt", belt);
  toggle();
  assert.equal(hit("belt"), undefined, "cape hides the belt even after resetting its armor-mode path");
  session.set("editingEquipmentId", "forearm-armor");
  const handles = session.find((node) => node.type === session.editor.InteractiveOutlineHandles).props;
  const capePath = handles.pathString;
  handles.onPointChange(0, paths.parsePathToPoints(capePath)[0]);
  assert.equal(hit("forearm-armor").props.d, capePath, "editing does not rebuild untouched subpaths");
  toggle();
  assert.equal(hit("belt").props.d, belt);
  assert.equal(hit("forearm-armor").props.d, editorProps().defaultOutlines["forearm-armor"]);
  assert.notEqual(hit("forearm-armor").props.d, capePath);
  const reloaded = calibrationSession(storage);
  assert.equal(reloaded.find((node) => node.props["data-equipment"] === "belt"), undefined);
  assert.equal(reloaded.find((node) => node.props["data-equipment"] === "forearm-armor").props.d, capePath);
  assert.equal(storage.get("custom_gear_outlines"), legacy, "the ambiguous legacy cache remains untouched");
});
