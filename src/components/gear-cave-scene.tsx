import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, FocusEvent as ReactFocusEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { ChevronLeft, Info, LayoutGrid } from "lucide-react";
import type { ArchiveGear } from "@/lib/gear-archive";
import { useGearViewed } from "@/lib/gear-discovery";
import { useI18n } from "@/lib/i18n";
import { GearCaveWheel, type CaveWheelItem } from "@/components/gear-cave-wheel";

export type CaveArea = "overview" | "body" | "vehicle" | "workshop" | "motorcycle";

// Outlines follow the objects in the 1750×733 plate: Bruce and the Batmobile re-cut pixel by pixel
// (GrabCut, checked by eye), the workbench redrawn on a grid; the motorcycle is too dark to cut and keeps its traced area.
export const CAVE_AREAS_PATHS = {
  "vehicle": "M28.40 37.38 L28.36 39.20 L28.48 40.65 L28.80 41.84 L29.73 44.07 L30.23 44.02 L31.10 41.97 L33.89 42.38 L34.06 43.38 L34.11 45.66 L34.53 45.84 L34.74 46.34 L34.82 47.02 L36.99 46.88 L37.12 45.57 L38.27 43.07 L38.67 42.88 L42.48 43.25 L43.16 44.88 L43.83 44.97 L44.11 46.48 L45.22 46.57 L45.30 46.38 L46.48 46.34 L46.59 46.11 L47.87 46.20 L47.98 44.75 L47.85 40.25 L47.98 39.43 L47.94 36.33 L48.46 33.52 L48.44 33.20 L48.00 33.11 L47.71 32.61 L46.88 32.20 L46.06 32.38 L45.05 31.51 L44.76 30.92 L43.62 29.60 L41.37 28.29 L41.28 27.51 L40.95 27.01 L38.40 26.69 L35.20 26.88 L33.79 27.24 L33.30 27.74 L32.76 29.01 L32.57 30.24 L32.19 31.38 L31.05 32.38 L29.68 35.20 L28.93 35.47 L28.67 35.88 Z",
  "body": "M54.36 39.79 L53.73 39.52 L53.24 40.20 L52.93 41.43 L52.15 41.66 L51.43 42.56 L50.97 44.79 L50.84 48.93 L50.63 49.30 L49.92 49.25 L49.83 49.61 L49.79 53.25 L50.30 53.52 L50.40 54.57 L50.36 55.53 L50.06 55.57 L50.10 57.48 L50.29 58.16 L50.29 59.07 L50.13 59.66 L49.90 62.98 L50.10 63.30 L50.10 63.67 L49.89 63.71 L50.00 65.30 L49.37 65.67 L49.35 67.12 L48.97 67.94 L48.93 69.85 L49.50 70.40 L49.58 71.35 L50.59 71.44 L51.18 71.08 L51.43 70.67 L51.20 69.90 L51.20 67.12 L51.71 65.89 L51.77 64.39 L52.55 62.94 L52.55 57.66 L53.01 56.25 L53.01 54.98 L53.18 54.93 L53.43 55.53 L54.86 55.93 L55.18 54.89 L55.18 54.12 L54.69 53.39 L54.70 52.98 L55.30 52.52 L55.30 51.66 L54.84 50.02 L54.84 49.20 L54.48 48.39 L54.59 46.98 L54.50 46.93 L54.53 45.52 L54.44 44.61 L54.63 44.11 L54.74 40.97 Z",
  "workshop": "M57.14 40.93 L59.14 40.93 L59.14 34.11 L65.71 34.11 L65.71 40.25 L68.29 40.25 L68.57 45.70 L69.43 54.57 L69.43 70.94 L65.71 72.99 L60.00 72.99 L56.57 70.94 L55.14 58.66 L54.86 51.84 L56.29 47.75 L57.03 46.38 Z",
  "motorcycle": "M80.00 58.00 L82.00 57.00 L83.10 57.80 L84.00 59.00 L84.60 60.50 L85.00 62.00 L86.00 64.00 L87.40 65.10 L89.00 66.00 L91.00 66.00 L92.10 67.20 L93.00 69.00 L93.50 70.40 L93.80 72.00 L94.00 74.00 L94.00 75.30 L94.00 77.00 L93.90 78.70 L93.80 80.40 L93.70 81.90 L93.50 83.00 L92.80 84.70 L92.00 85.00 L91.00 84.40 L90.00 83.00 L89.50 81.90 L89.10 80.50 L88.60 79.10 L88.00 78.00 L86.70 77.00 L85.30 76.30 L84.00 76.00 L82.90 76.90 L82.00 78.00 L80.50 77.90 L79.00 77.00 L78.20 76.00 L77.50 74.60 L77.00 73.00 L76.80 71.60 L76.80 70.00 L76.90 68.40 L77.00 67.00 L77.20 65.40 L77.60 64.00 L78.00 63.00 L80.00 62.00 L80.10 60.80 L79.90 59.20 Z",
};

export const CAVE_AREAS = [
  {
    id: "vehicle",
    zh: "蝙蝠车",
    en: "Batmobile",
    tag: { zh: "特制装甲侦搜车", en: "Armored pursuit vehicle" },
    x: 41,
    y: 39,
    path: CAVE_AREAS_PATHS.vehicle,
  },
  {
    id: "body",
    zh: "布鲁斯·韦恩",
    en: "Bruce Wayne",
    tag: { zh: "战衣 / 流浪者形态", en: "Batsuit / The Drifter" },
    x: 52.5,
    y: 51,
    path: CAVE_AREAS_PATHS.body,
  },
  {
    id: "workshop",
    zh: "工作台",
    en: "Workbench",
    tag: { zh: "武器研发与法医检测", en: "Weapons & forensic tools" },
    x: 62,
    y: 56,
    path: CAVE_AREAS_PATHS.workshop,
  },
  {
    id: "motorcycle",
    zh: "摩托",
    en: "Motorcycles",
    tag: { zh: "蝙蝠机车 / 流浪者机车", en: "Batcycle / Drifter bike" },
    x: 85,
    y: 71,
    path: CAVE_AREAS_PATHS.motorcycle,
  },
] as const;

const AREAS = CAVE_AREAS;

export const DEFAULT_CAVE_OUTLINES: Record<string, string> = CAVE_AREAS_PATHS;

// Where each record sits in the plate (percent). The workbench items are placed by eye on the bench;
// the plate is too dark to place the two motorcycles exactly.
const RECORD_SPOTS: Record<string, [number, number]> = {
  car: [38.4, 37],
  batcycle: [82.8, 69.5],
  drifter: [89.6, 76.5],
  "lens-reader": [62.4, 37.2],
  "light-flare": [57.6, 47.5],
  "adrenaline-injector": [60.3, 50.5],
  "magnetic-charge": [63.4, 47.8],
  "compact-nunchucks": [66.6, 49.6],
  "throwing-spikes": [57.4, 57.5],
  "zip-tie-cuffs": [61.2, 60.2],
  "ballistics-bench": [64.8, 63.4],
  "batarang-launcher": [67.6, 57.2],
};

type Box = { l: number; t: number; r: number; b: number };
type CaveTarget = { kind: "area" | "record"; id: string; x: number; y: number; box: Box; name: string; sub: string; code: string; record?: ArchiveGear };
type Lock = { id: string; phase: "scan" | "locked"; source: "pointer" | "keys" | "touch" };

function litPath(item: (typeof CAVE_AREAS)[number] | undefined, custom?: Record<string, string>) {
  return item ? custom?.[item.id] ?? item.path : "M0 0Z";
}
function pathBox(path: string): Box {
  const xs: number[] = [], ys: number[] = [];
  for (const [, x, y] of path.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)) { xs.push(Number(x)); ys.push(Number(y)); }
  return { l: Math.min(...xs), t: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) };
}
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const targetSelector = (target: Pick<CaveTarget, "kind" | "id">) =>
  target.kind === "area" ? `[data-cave-area="${target.id}"]` : `[data-cave-record="${target.id}"]`;

export function GearCaveScene({
  area,
  onArea,
  records,
  areaRecordIds,
  recordNumber,
  onRecord,
  onExploreBatmobile,
  presentationHidden = false,
  onCalibrate,
  onCalibrateCave,
  onCalibrateSuit,
  customAreaPaths,
  calibrateActive,
  activeCalibrateArea,
  onSelectCalibrateArea,
  caveEditorHandles,
}: {
  area: CaveArea;
  onArea: (area: CaveArea) => void;
  records: ArchiveGear[];
  /** Records counted towards each area's progress. */
  areaRecordIds: Record<string, string[]>;
  recordNumber: (id: string) => string | undefined;
  onRecord: (id: string) => void;
  onExploreBatmobile?: () => void;
  presentationHidden?: boolean;
  onCalibrate?: () => void;
  onCalibrateCave?: () => void;
  onCalibrateSuit?: () => void;
  customAreaPaths?: Record<string, string>;
  calibrateActive?: boolean;
  activeCalibrateArea?: string;
  onSelectCalibrateArea?: (id: string) => void;
  caveEditorHandles?: React.ReactNode;
}) {
  const { locale } = useI18n();
  const viewed = useGearViewed();
  const viewport = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const overviewScroll = useRef<number | null>(null);
  const drag = useRef<{ x: number; scroll: number; lastX: number; lastTime: number; velocity: number } | null>(null);
  const dragged = useRef(false);
  const momentumFrame = useRef<number | null>(null);
  const pointerType = useRef("mouse");
  const [inputMode, setInputMode] = useState<"pointer" | "keys" | "touch">("pointer");
  const [lock, setLockState] = useState<Lock | null>(null);
  const lockRef = useRef<Lock | null>(null);
  const lockTimer = useRef<number>(0);
  const [wheel, setWheel] = useState<{ hold: boolean } | null>(null);
  // Phones: the readout sheet sits on the half of the panorama away from the locked target.
  const [sheetEdge, setSheetEdge] = useState<"top" | "bottom">("bottom");
  const wheelOpener = useRef<HTMLElement | SVGElement | null>(null);
  const catalogButton = useRef<HTMLButtonElement>(null);
  // When the wheel closes, the pointer is left resting over whatever was under the sector; ignore that hover.
  const hoverQuietUntil = useRef(0);
  const zoom = 1.25;
  const active = AREAS.find((item) => item.id === area);
  const focused = area === "vehicle" || area === "workshop" || area === "motorcycle";

  const setLock = useCallback((next: Lock | null) => { lockRef.current = next; setLockState(next); }, []);

  /* targets: the four areas in the overview, the area's records once inside */
  const areaTargets: CaveTarget[] = AREAS.map((item, index) => {
    const box = pathBox(customAreaPaths?.[item.id] ?? item.path);
    return { kind: "area", id: item.id, x: (box.l + box.r) / 2, y: (box.t + box.b) / 2, box, name: item[locale], sub: item.tag[locale], code: `${locale === "zh" ? "区域" : "Area"} 0${index + 1}` };
  });
  const recordTargets: CaveTarget[] = records.map((item, index) => {
    const [x, y] = RECORD_SPOTS[item.id] ?? [(active?.x ?? 50) + (index - records.length / 2) * 2.4, active?.y ?? 50];
    return { kind: "record", id: item.id, x, y, box: { l: x - 1.15, t: y - 2.6, r: x + 1.15, b: y + 2.6 }, name: item.name[locale], sub: item.category[locale], code: recordNumber(item.id) ?? "", record: item };
  });
  const targets = focused ? recordTargets : areaTargets;
  const lockTarget = calibrateActive ? undefined : targets.find((item) => item.id === lock?.id);

  const progress = (id: string) => {
    const ids = areaRecordIds[id] ?? [];
    return { seen: ids.filter((key) => viewed.has(key)).length, total: ids.length };
  };
  const allIds = [...new Set(Object.values(areaRecordIds).flat())];
  const seenTotal = allIds.filter((id) => viewed.has(id)).length;

  // The lit object: the locked area in the overview, the area the camera is in once inside.
  const litItem = calibrateActive ? undefined : focused ? active : AREAS.find((item) => item.id === lockTarget?.id);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) setInputMode("touch");
    return () => {
      if (momentumFrame.current) cancelAnimationFrame(momentumFrame.current);
      window.clearTimeout(lockTimer.current);
    };
  }, []);

  useEffect(() => {
    window.clearTimeout(lockTimer.current);
    setLock(null);
    setWheel(null);
    if (area === "body" || presentationHidden) return;
    function positionCamera() {
      if (!viewport.current || !world.current) return;
      viewport.current.scrollLeft = active
        ? world.current.clientWidth * active.x / 100 - viewport.current.clientWidth / 2
        : overviewScroll.current ?? (world.current.clientWidth - viewport.current.clientWidth) / 2;
      const height = world.current.clientHeight;
      const origin = height * (active?.y ?? 50) / 100;
      const panY = focused
        ? Math.max(-(height - origin) * (zoom - 1), Math.min(origin * (zoom - 1), height / 2 - origin))
        : 0;
      world.current.style.setProperty("--cave-pan-y", `${panY}px`);
    }
    const frame = requestAnimationFrame(positionCamera);
    const resize = new ResizeObserver(positionCamera);
    if (viewport.current) resize.observe(viewport.current);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); };
  }, [area, active, focused, presentationHidden, setLock]);

  /* scan → lock */
  const startScan = useCallback((id: string, source: Lock["source"], fast = false) => {
    window.clearTimeout(lockTimer.current);
    if (reducedMotion()) { setLock({ id, phase: "locked", source }); return; }
    setLock({ id, phase: "scan", source });
    lockTimer.current = window.setTimeout(() => {
      if (lockRef.current?.id === id) setLock({ ...lockRef.current, phase: "locked" });
    }, fast ? 150 : 460);
  }, [setLock]);
  const release = useCallback((id: string) => {
    if (lockRef.current?.id !== id) return;
    window.clearTimeout(lockTimer.current);
    setLock(null);
  }, [setLock]);

  // Keep a keyboard or wheel selection inside the visible part of the panorama.
  const frame = useCallback((element: Element) => {
    const port = viewport.current;
    if (!port) return;
    const view = port.getBoundingClientRect(), box = element.getBoundingClientRect();
    const centre = box.left + box.width / 2, margin = Math.min(140, view.width * 0.2);
    if (centre < view.left + margin || centre > view.right - margin) {
      port.scrollBy({ left: centre - (view.left + view.width / 2), behavior: reducedMotion() ? "auto" : "smooth" });
    }
  }, []);

  const lockOn = useCallback((target: Pick<CaveTarget, "kind" | "id">, fast = false) => {
    const element = viewport.current?.querySelector<HTMLElement | SVGElement>(targetSelector(target));
    if (!element) return;
    startScan(target.id, "keys", fast);
    element.focus({ preventScroll: true });
    frame(element);
  }, [startScan, frame]);

  function choose(next: CaveArea) {
    if (momentumFrame.current) cancelAnimationFrame(momentumFrame.current);
    if (area === "overview") overviewScroll.current = viewport.current?.scrollLeft ?? 0;
    onArea(next);
    requestAnimationFrame(() => {
      if (next === "overview") {
        viewport.current?.querySelector<SVGElement>(`[data-cave-area="${area}"]`)?.focus({ preventScroll: true });
      } else if (next !== "body") {
        // The whole area stays unobstructed; the first arrow key locks on.
        viewport.current?.focus({ preventScroll: true });
      }
    });
  }

  function activate(target: CaveTarget) {
    if (target.kind === "area") choose(target.id as CaveArea);
    else if (target.id === "car" && onExploreBatmobile) onExploreBatmobile();
    else onRecord(target.id);
  }

  /* shared handlers for area outlines and record markers */
  const targetHandlers = (target: CaveTarget) => ({
    onPointerEnter: (event: ReactPointerEvent) => {
      pointerType.current = event.pointerType;
      if (!calibrateActive && event.pointerType !== "touch" && performance.now() > hoverQuietUntil.current) startScan(target.id, "pointer");
    },
    onPointerLeave: (event: ReactPointerEvent) => {
      if (event.pointerType !== "touch" && lockRef.current?.source === "pointer") release(target.id);
    },
    onFocus: (event: ReactFocusEvent<Element>) => {
      if (calibrateActive || !event.currentTarget.matches(":focus-visible") || lockRef.current?.id === target.id) return;
      startScan(target.id, "keys");
      frame(event.currentTarget);
    },
    onBlur: () => {
      if (lockRef.current?.source === "keys") release(target.id);
    },
    onClick: (event: React.MouseEvent<Element>) => {
      if (calibrateActive && onSelectCalibrateArea) { onSelectCalibrateArea(target.id); return; }
      // Touch: the first tap locks on and shows the readout; the second opens.
      if (pointerType.current === "touch" && lockRef.current?.id !== target.id) { startScan(target.id, "touch"); frame(event.currentTarget); return; }
      activate(target);
    },
  });

  function step(key: string) {
    const current = targets.find((item) => item.id === lockRef.current?.id)
      ?? targets.find((item) => document.activeElement?.matches(targetSelector(item)));
    const width = world.current?.clientWidth ?? 1, height = world.current?.clientHeight ?? 1;
    if (!current) {
      const port = viewport.current;
      const cx = port ? (port.scrollLeft + port.clientWidth / 2) / width * 100 : 50;
      const nearest = [...targets].sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0];
      if (nearest) lockOn(nearest);
      return;
    }
    const [vx, vy] = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[key];
    let best: CaveTarget | null = null, bestScore = Infinity;
    for (const item of targets) {
      if (item.id === current.id) continue;
      const dx = (item.x - current.x) * width / 100, dy = (item.y - current.y) * height / 100;
      const along = dx * vx + dy * vy;
      if (along <= 2) continue;
      const score = along + Math.abs(dx * vy - dy * vx) * 2.2;
      if (score < bestScore) { bestScore = score; best = item; }
    }
    lockOn(best ?? current, true);
  }

  function openWheel(hold: boolean) {
    wheelOpener.current = document.activeElement as HTMLElement | SVGElement | null;
    setWheel({ hold });
  }
  const closeWheel = useCallback(() => {
    // Synchronous, so a key pressed straight after closing still lands inside the scene.
    const opener = wheelOpener.current;
    const back = opener?.isConnected && opener.closest(".gear-cave-scene") ? opener : catalogButton.current;
    back?.focus({ preventScroll: true });
    setWheel(null);
  }, []);
  const commitWheel = useCallback((id: string) => {
    hoverQuietUntil.current = performance.now() + 600;
    lockOn({ kind: focused ? "record" : "area", id });
    setWheel(null);
  }, [focused, lockOn]);

  const wheelItems: CaveWheelItem[] = targets.map((item) => ({
    id: item.id,
    label: item.name,
    code: item.code,
    sub: item.sub,
    image: item.record?.plates[0]?.preview ?? item.record?.plates[0]?.src,
    unseen: item.kind === "area" ? progress(item.id).seen < progress(item.id).total : !viewed.has(item.id),
  }));
  const local = focused ? progress(area) : null;

  useEffect(() => {
    if (!lockTarget) return;
    const element = viewport.current?.querySelector(targetSelector(lockTarget));
    const view = viewport.current?.getBoundingClientRect();
    if (!element || !view) return;
    const box = element.getBoundingClientRect();
    setSheetEdge(box.top + box.height / 2 > view.top + view.height / 2 ? "top" : "bottom");
  }, [lockTarget?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="gear-cave-scene" hidden={area === "body" || presentationHidden} data-area={area}
      data-locked={lockTarget?.id} data-input={inputMode}
      onPointerDownCapture={(event) => {
        pointerType.current = event.pointerType;
        setInputMode(event.pointerType === "touch" ? "touch" : "pointer");
      }}
      onKeyDown={(event) => {
        if (calibrateActive) return;
        const inPanorama = (event.target as Element).closest(".gear-cave-viewport");
        if (event.key.startsWith("Arrow") && inPanorama && !event.altKey && !event.metaKey && !event.ctrlKey) {
          event.preventDefault();
          setInputMode("keys");
          step(event.key);
        } else if (event.key.toLowerCase() === "q" && !event.repeat && !event.altKey && !event.metaKey && !event.ctrlKey) {
          event.preventDefault();
          setInputMode("keys");
          openWheel(true);
        } else if (event.key === "Escape" && focused) {
          event.preventDefault();
          choose("overview");
        } else if (event.key === "Escape" && lockRef.current) {
          event.preventDefault();
          window.clearTimeout(lockTimer.current);
          setLock(null);
        }
      }}>
      <div className="gear-cave-bar">
        {focused ? (
          <button type="button" onClick={() => choose("overview")}>
            <ChevronLeft size={15} aria-hidden="true" />
            {locale === "zh" ? "返回蝙蝠洞" : "Return to Batcave"}
          </button>
        ) : <span>{locale === "zh" ? "韦恩塔地下 · 蝙蝠洞" : "Beneath Wayne Tower · Batcave"}</span>}
        <div className="gear-cave-progress" role="status" aria-label={locale === "zh" ? `已调阅 ${seenTotal} / ${allIds.length}` : `${seenTotal} of ${allIds.length} records opened`}>
          <div className="gear-cave-progress-count" aria-hidden="true">
            <span>{locale === "zh" ? "已调阅" : "Opened"}</span>
            <strong>{String(seenTotal).padStart(2, "0")}<small> / {allIds.length}</small></strong>
          </div>
          <div className="gear-cave-progress-bar" aria-hidden="true">
            {AREAS.map((item) => {
              const { seen, total } = progress(item.id);
              return total ? (
                <span key={item.id} style={{ flexGrow: total } as CSSProperties} data-current={item.id === area}>
                  <i style={{ width: `${seen / total * 100}%` }} />
                </span>
              ) : null;
            })}
          </div>
          {local ? <div className="gear-cave-progress-local" aria-hidden="true">{active?.[locale]} {local.seen} / {local.total}</div> : null}
        </div>
      </div>
      <div className="gear-cave-panorama">
      <div
        ref={viewport}
        className="gear-cave-viewport"
        role="group"
        tabIndex={0}
        aria-label={locale === "zh" ? "蝙蝠洞全景，拖动探索，方向键锁定物件，Q 打开目录" : "Batcave panorama: drag to explore, arrow keys lock on, Q opens the catalogue"}
        onPointerDown={(event) => {
          if (momentumFrame.current) cancelAnimationFrame(momentumFrame.current);
          dragged.current = false;
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          const now = performance.now();
          drag.current = {
            x: event.clientX,
            scroll: event.currentTarget.scrollLeft,
            lastX: event.clientX,
            lastTime: now,
            velocity: 0,
          };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const dx = event.clientX - drag.current.x;
          if (Math.abs(dx) > 8 && !dragged.current) {
            dragged.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (dragged.current) {
            const now = performance.now();
            const dt = Math.max(1, now - drag.current.lastTime);
            const instantV = (event.clientX - drag.current.lastX) / dt;
            drag.current.velocity = drag.current.velocity * 0.4 + instantV * 0.6;
            drag.current.lastX = event.clientX;
            drag.current.lastTime = now;
            event.currentTarget.scrollLeft = drag.current.scroll - dx;
          }
        }}
        onPointerUp={() => {
          if (drag.current && dragged.current && Math.abs(drag.current.velocity) > 0.12 && !reducedMotion()) {
            let vel = drag.current.velocity;
            const vp = viewport.current;
            function stepMomentum() {
              if (!vp || Math.abs(vel) < 0.04) return;
              vp.scrollLeft -= vel * 14;
              vel *= 0.90;
              momentumFrame.current = requestAnimationFrame(stepMomentum);
            }
            momentumFrame.current = requestAnimationFrame(stepMomentum);
          }
          drag.current = null;
        }}
        onPointerCancel={() => { drag.current = null; }}
        onLostPointerCapture={(event) => { if (event.target === event.currentTarget) drag.current = null; }}
        onClickCapture={(event) => {
          if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false; }
        }}
        onClick={(event) => {
          // Tapping empty rock releases a touch lock.
          const hit = (event.target as Element).closest("[data-cave-area], [data-cave-record]");
          if (!hit && lockRef.current?.source === "touch") { window.clearTimeout(lockTimer.current); setLock(null); }
        }}
      >
        <div ref={world} className="gear-cave-world">
          <div className="gear-cave-camera" style={{
            "--cave-origin": `${active?.x ?? 50}% ${active?.y ?? 50}%`,
            "--cave-zoom": focused ? zoom : 1,
          } as CSSProperties}>
            <div className="gear-cave-image" role="img" aria-label={locale === "zh" ? "蝙蝠洞维修平台、布鲁斯、调查工作台与摩托" : "Batcave maintenance platform, Bruce, investigation workbench and motorcycle"} />
            <svg className="gear-cave-spotlight" viewBox="0 0 1750 733" preserveAspectRatio="none" aria-hidden="true" data-lit={Boolean(litItem)}>
              <defs>
                <filter id="cave-feather" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="10" /></filter>
                <filter id="cave-glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3" /></filter>
                <filter id="cave-lift" colorInterpolationFilters="sRGB">
                  <feComponentTransfer>
                    {/* A gentle linear lift with a raised black point: a gamma curve blows up JPEG blocks in near-black areas. */}
                    <feFuncR type="linear" slope="1.32" intercept="0.03" />
                    <feFuncG type="linear" slope="1.28" intercept="0.03" />
                    <feFuncB type="linear" slope="1.32" intercept="0.035" />
                  </feComponentTransfer>
                </filter>
                {/* Paths are drawn in 0–100 units; scaling inside the blurred group keeps the feather round. */}
                <mask id="cave-hole" maskUnits="userSpaceOnUse" x="0" y="0" width="1750" height="733">
                  <rect width="1750" height="733" fill="white" />
                  <g filter="url(#cave-feather)"><path d={litPath(litItem, customAreaPaths)} transform="scale(17.5 7.33)" fill="black" /></g>
                </mask>
                <mask id="cave-light" maskUnits="userSpaceOnUse" x="0" y="0" width="1750" height="733">
                  <g filter="url(#cave-feather)"><path d={litPath(litItem, customAreaPaths)} transform="scale(17.5 7.33)" fill="white" /></g>
                </mask>
              </defs>
              <image className="gear-cave-lift" href="/media/gear-archive/batcave-workshop-bg.jpg" width="1750" height="733" preserveAspectRatio="none" filter="url(#cave-lift)" mask="url(#cave-light)" />
              <rect className="gear-cave-dim" width="1750" height="733" mask="url(#cave-hole)" />
              <g className="gear-cave-rim" filter="url(#cave-glow)"><path d={litPath(litItem, customAreaPaths)} transform="scale(17.5 7.33)" vectorEffect="non-scaling-stroke" /></g>
            </svg>
            <svg className="gear-cave-outlines" viewBox="0 0 100 100" preserveAspectRatio="none" data-calibrating={Boolean(calibrateActive)}>
              {AREAS.filter((item) => !focused || item.id === area).map((item) => {
                const currentPath = customAreaPaths?.[item.id] ?? item.path;
                const isCalibrateSelected = calibrateActive && activeCalibrateArea === item.id;
                const target = areaTargets.find((entry) => entry.id === item.id)!;
                const { seen, total } = progress(item.id);
                return (
                  <path
                    key={item.id}
                    d={currentPath}
                    role="button"
                    tabIndex={focused ? -1 : 0}
                    data-cave-area={item.id}
                    data-hovered={item.id === lockTarget?.id || isCalibrateSelected}
                    aria-label={`${item[locale]}，${item.tag[locale]}${total ? (locale === "zh" ? `，已调阅 ${seen} / ${total}` : `, ${seen} of ${total} opened`) : ""}`}
                    aria-pressed={item.id === area || isCalibrateSelected}
                    vectorEffect="non-scaling-stroke"
                    {...(focused ? {} : targetHandlers(target))}
                    onKeyDown={(event: ReactKeyboardEvent) => {
                      if (focused || (event.key !== "Enter" && event.key !== " ")) return;
                      event.preventDefault();
                      if (calibrateActive && onSelectCalibrateArea) onSelectCalibrateArea(item.id);
                      else activate(target);
                    }}
                  />
                );
              })}
              {caveEditorHandles}
            </svg>
            {!focused && !calibrateActive ? areaTargets.map((target) => {
              const { seen, total } = progress(target.id);
              if (!total || seen >= total || lockTarget?.id === target.id) return null;
              return <span key={target.id} className="gear-cave-ping" style={{ left: `${target.x}%`, top: `${target.box.t}%` }} aria-hidden="true" />;
            }) : null}
            {focused ? recordTargets.map((target) => {
              const seen = viewed.has(target.id);
              return (
                <button key={target.id} type="button" className="gear-cave-marker" data-cave-record={target.id}
                  data-seen={seen} data-locked={lockTarget?.id === target.id}
                  style={{ left: `${target.x}%`, top: `${target.y}%` }}
                  aria-haspopup={target.id === "car" && onExploreBatmobile ? undefined : "dialog"}
                  aria-label={`${target.code} ${target.name}，${target.sub}，${seen ? (locale === "zh" ? "已调阅" : "opened") : (locale === "zh" ? "未调阅" : "not yet opened")}`}
                  {...targetHandlers(target)}>
                  <span aria-hidden="true" />
                </button>
              );
            }) : null}
            {lockTarget ? <CaveReticle target={lockTarget} phase={lock!.phase} /> : null}
            {lockTarget ? (
              <CaveReadout target={lockTarget} phase={lock!.phase} locale={locale} inputMode={inputMode}
                seen={lockTarget.kind === "record" ? viewed.has(lockTarget.id) : undefined}
                progress={lockTarget.kind === "area" ? progress(lockTarget.id) : undefined} />
            ) : null}
          </div>
        </div>
      </div>
      {lockTarget && lock!.source !== "pointer" ? (
        <CaveReadout target={lockTarget} phase={lock!.phase} locale={locale} inputMode={inputMode} sheet edge={sheetEdge}
          seen={lockTarget.kind === "record" ? viewed.has(lockTarget.id) : undefined}
          progress={lockTarget.kind === "area" ? progress(lockTarget.id) : undefined}
          onOpen={() => activate(lockTarget)} />
      ) : null}
      {area === "overview" ? (
        <>
          <button className="gear-cave-info" type="button" aria-haspopup="dialog" onClick={() => onRecord("cave")}>
            <Info size={14} aria-hidden="true" />
            {locale === "zh" ? "蝙蝠洞信息" : "About the Batcave"}
          </button>
          {onCalibrateCave ? (
            <button className="gear-cave-calibrate-areas" type="button" onClick={onCalibrateCave}>
              ⚡ {locale === "zh" ? "校准全景热区" : "Calibrate areas"}
            </button>
          ) : null}
          {onCalibrateSuit || onCalibrate ? (
            <button className="gear-cave-calibrate" type="button" onClick={onCalibrateSuit || onCalibrate}>
              ⚡ {locale === "zh" ? "校准战衣转台" : "Calibrate suit"}
            </button>
          ) : null}
        </>
      ) : null}
      {!calibrateActive ? (
        <button ref={catalogButton} type="button" className="gear-cave-catalog" aria-haspopup="listbox" aria-expanded={Boolean(wheel)}
          onClick={() => openWheel(false)}>
          <LayoutGrid size={14} aria-hidden="true" />
          {locale === "zh" ? "目录" : "Catalogue"}
          {local ? <span>{local.seen}/{local.total}</span> : null}
        </button>
      ) : null}
      <p className="gear-cave-hint" aria-hidden="true">
        {inputMode === "touch"
          ? (locale === "zh" ? "点一下锁定 · 再点调阅 · 拖动探索" : "Tap to lock on · tap again to open · drag to explore")
          : inputMode === "keys" ? (
            <>
              <span><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> {locale === "zh" ? "锁定" : "Lock on"}</span>
              <span><kbd>Enter</kbd> {focused ? (locale === "zh" ? "调阅" : "Open") : (locale === "zh" ? "进入" : "Enter")}</span>
              <span><kbd>Q</kbd> {locale === "zh" ? "目录" : "Catalogue"}</span>
              {focused ? <span><kbd>Esc</kbd> {locale === "zh" ? "返回" : "Back"}</span> : null}
            </>
          ) : (locale === "zh" ? "移到物件上扫描 · 点击调阅 · 方向键也可锁定" : "Hover to scan · click to open · arrow keys lock on")}
      </p>
      {wheel ? (
        <GearCaveWheel items={wheelItems} hold={wheel.hold} locale={locale}
          idle={(
            <>
              <span className="gear-cave-wheel-kicker">{focused ? (locale === "zh" ? `${active?.zh}目录` : `${active?.en} catalogue`) : (locale === "zh" ? "蝙蝠洞" : "Batcave")}</span>
              <strong className="gear-cave-wheel-count">{local ? `${local.seen} / ${local.total}` : `${seenTotal} / ${allIds.length}`}</strong>
              <small>{locale === "zh" ? "已调阅" : "opened"}</small>
            </>
          )}
          onCommit={commitWheel} onClose={closeWheel} />
      ) : null}
      </div>
    </div>
  );
}

function CaveReticle({ target, phase }: { target: CaveTarget; phase: Lock["phase"] }) {
  const pad = target.kind === "record" ? 0.3 : 0.8;
  return (
    <div className="gear-cave-reticle" data-phase={phase} aria-hidden="true" style={{
      left: `${target.box.l - pad}%`, top: `${target.box.t - pad * 2.4}%`,
      width: `${target.box.r - target.box.l + pad * 2}%`, height: `${target.box.b - target.box.t + pad * 4.8}%`,
    }}>
      <i /><i /><i /><i />
      {phase === "scan" ? <span className="gear-cave-sweep" /> : null}
    </div>
  );
}

function CaveReadout({ target, phase, locale, inputMode, seen, progress, sheet, edge, onOpen }: {
  target: CaveTarget;
  phase: Lock["phase"];
  locale: "zh" | "en";
  inputMode: "pointer" | "keys" | "touch";
  seen?: boolean;
  progress?: { seen: number; total: number };
  sheet?: boolean;
  edge?: "top" | "bottom";
  onOpen?: () => void;
}) {
  const zh = locale === "zh";
  const isArea = target.kind === "area";
  const flip = target.box.r > 72;
  const placement: CSSProperties | undefined = sheet ? undefined : {
    top: `${Math.max(4, target.box.t)}%`,
    ...(flip ? { right: `calc(${100 - target.box.l}% + 14px)` } : { left: `calc(${target.box.r}% + 14px)` }),
  };
  return (
    <div className={sheet ? "gear-cave-readout gear-cave-sheet" : "gear-cave-readout"} data-phase={phase} data-flip={!sheet && flip} data-edge={sheet ? edge : undefined} style={placement} aria-hidden={sheet ? undefined : true}>
      <div className="gear-cave-readout-status">
        {phase === "scan" ? <>{zh ? "扫描中" : "Scanning"}<span className="gear-cave-dots" aria-hidden="true" /></> : zh ? "已锁定" : "Locked"}
      </div>
      <dl>
        <div><dt>{zh ? "编号" : "No."}</dt><dd className="gear-cave-code">{target.code}</dd></div>
        <div><dt>{zh ? "名称" : "Name"}</dt><dd>{target.name}</dd></div>
        <div><dt>{isArea ? (zh ? "内容" : "Holds") : (zh ? "类别" : "Type")}</dt><dd>{target.sub}</dd></div>
        {progress && progress.total ? <div><dt>{zh ? "调阅" : "Opened"}</dt><dd>{progress.seen} / {progress.total}</dd></div> : null}
        {seen !== undefined ? <div><dt>{zh ? "状态" : "Status"}</dt><dd>{seen ? (zh ? "已调阅" : "Opened") : (zh ? "未调阅" : "Not yet opened")}</dd></div> : null}
      </dl>
      {sheet ? (
        <button type="button" className="gear-cave-sheet-go" onClick={onOpen}>
          {isArea ? (zh ? "进入区域" : "Enter area") : target.id === "car" ? (zh ? "查看蝙蝠车" : "Explore") : (zh ? "调阅档案" : "Open record")}
        </button>
      ) : (
        <div className="gear-cave-readout-go">
          {inputMode === "keys" ? <><kbd>Enter</kbd> {isArea ? (zh ? "进入" : "enter") : (zh ? "调阅" : "open")}</> : isArea ? (zh ? "点击进入" : "Click to enter") : (zh ? "点击调阅" : "Click to open")}
        </div>
      )}
    </div>
  );
}
