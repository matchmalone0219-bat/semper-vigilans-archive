// The Drifter's evidence spread: the outfit comes off the figure piece by piece and is laid out on the floor under
// numbered evidence tents. All nine wearable items show their single-item reconstruction and open its four views;
// the eye makeup remains a photograph.
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DRIFTER_TURNTABLE, DRIFTER_VIEWS } from "@/lib/gear-drifter-turntable";
import { DRIFTER_HELMET_TURNTABLE, DRIFTER_HELMET_VIEWS } from "@/lib/gear-drifter-helmet";
import { DRIFTER_PRECISE_PATHS } from "@/lib/gear-drifter-masks";
import { DRIFTER_PART_RECORDS } from "@/lib/gear-drifter-records";
import { GearOrbitRing } from "./gear-orbit-ring";
import "./gear-drifter-evidence.css";

const MEDIA = "/media/gear-archive/drifter-evidence";
// Every delivered file, spelt out so the media check can see them: four views and a spread thumbnail per item.
export const DRIFTER_EVIDENCE_FILES = [
  "/media/gear-archive/drifter-evidence/cap-0.webp",
  "/media/gear-archive/drifter-evidence/cap-1.webp",
  "/media/gear-archive/drifter-evidence/cap-2.webp",
  "/media/gear-archive/drifter-evidence/cap-3.webp",
  "/media/gear-archive/drifter-evidence/cap-thumb.webp",
  "/media/gear-archive/drifter-evidence/hood-0.webp",
  "/media/gear-archive/drifter-evidence/hood-1.webp",
  "/media/gear-archive/drifter-evidence/hood-2.webp",
  "/media/gear-archive/drifter-evidence/hood-3.webp",
  "/media/gear-archive/drifter-evidence/hood-thumb.webp",
  "/media/gear-archive/drifter-evidence/jacket-0.webp",
  "/media/gear-archive/drifter-evidence/jacket-1.webp",
  "/media/gear-archive/drifter-evidence/jacket-2.webp",
  "/media/gear-archive/drifter-evidence/jacket-3.webp",
  "/media/gear-archive/drifter-evidence/jacket-thumb.webp",
  "/media/gear-archive/drifter-evidence/trousers-0.webp",
  "/media/gear-archive/drifter-evidence/trousers-1.webp",
  "/media/gear-archive/drifter-evidence/trousers-2.webp",
  "/media/gear-archive/drifter-evidence/trousers-3.webp",
  "/media/gear-archive/drifter-evidence/trousers-thumb.webp",
  "/media/gear-archive/drifter-evidence/backpack-0.webp",
  "/media/gear-archive/drifter-evidence/backpack-1.webp",
  "/media/gear-archive/drifter-evidence/backpack-2.webp",
  "/media/gear-archive/drifter-evidence/backpack-3.webp",
  "/media/gear-archive/drifter-evidence/backpack-thumb.webp",
  "/media/gear-archive/drifter-evidence/boots-0.webp",
  "/media/gear-archive/drifter-evidence/boots-1.webp",
  "/media/gear-archive/drifter-evidence/boots-2.webp",
  "/media/gear-archive/drifter-evidence/boots-3.webp",
  "/media/gear-archive/drifter-evidence/boots-thumb.webp",
  "/media/gear-archive/drifter-evidence/helmet-0.webp",
  "/media/gear-archive/drifter-evidence/helmet-1.webp",
  "/media/gear-archive/drifter-evidence/helmet-2.webp",
  "/media/gear-archive/drifter-evidence/helmet-3.webp",
  "/media/gear-archive/drifter-evidence/helmet-thumb.webp",
  "/media/gear-archive/drifter-evidence/shirt-0.webp",
  "/media/gear-archive/drifter-evidence/shirt-1.webp",
  "/media/gear-archive/drifter-evidence/shirt-2.webp",
  "/media/gear-archive/drifter-evidence/shirt-3.webp",
  "/media/gear-archive/drifter-evidence/shirt-thumb.webp",
  "/media/gear-archive/drifter-evidence/face-cover-0.webp",
  "/media/gear-archive/drifter-evidence/face-cover-1.webp",
  "/media/gear-archive/drifter-evidence/face-cover-2.webp",
  "/media/gear-archive/drifter-evidence/face-cover-3.webp",
  "/media/gear-archive/drifter-evidence/face-cover-thumb.webp",
] as const;
// Items with a four-view reconstruction.
const FOUR_VIEW = new Set(DRIFTER_EVIDENCE_FILES.map((file) => file.slice(MEDIA.length + 1).replace(/-(\d|thumb)\.webp$/, "")));
const VIEW_NAMES = [
  { zh: "正面", en: "Front" }, { zh: "四分之三", en: "Three-quarter" }, { zh: "侧面", en: "Side" }, { zh: "背面", en: "Rear" },
] as const;
const COPY = {
  spread: { zh: "摊开证物", en: "Lay out evidence" },
  gather: { zh: "复原穿着", en: "Dress the figure" },
  photo: { zh: "照片证物", en: "Photo evidence" },
  pending: { zh: "单件渲染待补", en: "Item render pending" },
  item: { zh: "证物", en: "Evidence" },
  viewer: { zh: "流浪者装束 · 单件复原图（生成图像）", en: "Drifter outfit · item reconstruction (generated image)" },
  close: { zh: "关闭单件展示", en: "Close item view" },
  previous: { zh: "上一视角", en: "Previous view" },
  next: { zh: "下一视角", en: "Next view" },
  loading: { zh: "正在载入视角…", en: "Loading views…" },
  failed: { zh: "视角载入失败", en: "The views could not be loaded" },
  retry: { zh: "重新载入", en: "Retry" },
  drag: { zh: "左右拖动切换", en: "Drag to turn" },
  dossier: { zh: "查看档案", en: "View dossier" },
} as const;

type Piece = { id: string; kind: "cutout" | "photo"; sheet?: string; sheetW?: number; paths?: string[]; focusFrom?: [number, number] };
const FRONT = DRIFTER_VIEWS[0], BACK = DRIFTER_VIEWS[3], HELMET_FRONT = DRIFTER_HELMET_VIEWS[0];
const precise = (variant: "hood" | "helmet", view: string, id: string) => DRIFTER_PRECISE_PATHS[variant][view][id];
const cut = (id: string, view = FRONT, variant: "hood" | "helmet" = "hood", ids = [id]): Piece => ({
  id, kind: "cutout", sheet: variant === "helmet" ? DRIFTER_HELMET_TURNTABLE.src : DRIFTER_TURNTABLE.src,
  paths: ids.map((key) => precise(variant, view.id, key)).filter(Boolean), focusFrom: view.regions[id]?.focus,
});
const EVIDENCE: Piece[] = [
  cut("cap"),
  cut("hood"),
  { id: "eyes", kind: "photo", focusFrom: FRONT.regions["face-cover"]?.focus },
  cut("face-cover"),
  cut("jacket"),
  cut("shirt"),
  cut("backpack", BACK),
  cut("trousers"),
  cut("boots"),
  // The visor belongs to the helmet's record, so both outlines make one piece.
  cut("helmet", HELMET_FRONT, "helmet", ["helmet", "visor"]),
];
const PHOTO = "/media/gear-archive/dossier-drifter-makeup.jpg";

// Splits a tent label into at most two lines that fit `room` board units at font `size` (CJK about one em,
// Latin about half), breaking at the space nearest the middle, or mid-word in Chinese.
function tentLines(text: string, room: number, size: number): string[] {
  const width = (value: string) => [...value].reduce((sum, ch) => sum + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? size : size * 0.53), 0);
  if (width(text) <= room) return [text];
  const spaces = [...text.matchAll(/ /g)].map((m) => m.index!);
  if (spaces.length) {
    const at = spaces.reduce((best, i) => (Math.abs(i - text.length / 2) < Math.abs(best - text.length / 2) ? i : best));
    return [text.slice(0, at), text.slice(at + 1)];
  }
  const half = Math.ceil([...text].length / 2);
  return [[...text].slice(0, half).join(""), [...text].slice(half).join("")];
}

function pathBox(path: string) {
  const nums = [...path.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
  const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
  const l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
  return { w: r - l, h: b - t, cx: (l + r) / 2, cy: (t + b) / 2 };
}

export const DRIFTER_EVIDENCE_COPY = COPY;
// How long the pieces take to fly back onto the figure (the last one starts after the others).
export const DRIFTER_EVIDENCE_GATHER_MS = 900 + EVIDENCE.length * 40;

/** spread: laid out on the floor; false: on the figure (the stage switches back to the turntable afterwards). */
export function GearDrifterEvidence({ spread, recordNumber, onDossier }: {
  spread: boolean;
  recordNumber: (id: string) => string | undefined;
  onDossier: (id: string) => void;
}) {
  const { locale } = useI18n();
  const [hover, setHover] = useState<string | null>(null);
  const [viewer, setViewer] = useState<string | null>(null);
  const [narrow, setNarrow] = useState(false);
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px)");
    const sync = () => setNarrow(query.matches);
    sync(); query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const name = (id: string) => DRIFTER_PART_RECORDS[`drifter-${id}`]?.name[locale] ?? id;
  function open(id: string) {
    opener.current = document.activeElement;
    if (FOUR_VIEW.has(id)) setViewer(id);
    else onDossier(`drifter-${id}`);
  }

  const [cropL, cropR] = FRONT.crop;
  const cols = narrow ? 3 : 4, rows = Math.ceil(EVIDENCE.length / cols);
  const W = narrow ? 1000 : 1500, H = narrow ? 2020 : 1024;
  const figScale = narrow ? 0.62 : 0.95;
  const figX = narrow ? W / 2 - (cropR - cropL) * figScale / 2 : 40;
  const figY = 10;
  const grid = narrow ? { x: 20, y: 680, w: 960, h: 1320 } : { x: 470, y: 30, w: 1010, h: 970 };
  const cellW = grid.w / cols, cellH = grid.h / rows;
  const home = `translate(${figX - cropL * figScale}px, ${figY}px) scale(${figScale})`;
  const pieces = EVIDENCE.map((item, index) => {
    const x = grid.x + cellW * (index % cols), y = grid.y + cellH * Math.floor(index / cols);
    const c = { x, y, cx: x + cellW / 2, cy: y + cellH * 0.42, w: cellW * 0.74, h: cellH * 0.6 };
    const source: "render" | "cutout" | "photo" = item.kind === "photo" ? "photo" : FOUR_VIEW.has(item.id) ? "render" : "cutout";
    const box = item.paths?.length ? pathBox(item.paths.join(" ")) : null;
    const [fx, fy] = item.focusFrom ?? [(cropL + cropR) / 2, 400];
    const target = { x: figX + (fx - cropL) * figScale, y: figY + fy * figScale };
    // Front-view cutouts come off the figure from exactly where they are worn; the rest grow out of that spot.
    const fromFigure = source === "cutout" && box && item.sheet === DRIFTER_TURNTABLE.src && item.id !== "backpack";
    const spreadTransform = source === "cutout" && box
      ? `translate(${c.cx}px, ${c.cy}px) scale(${Math.min(c.w / box.w, c.h / box.h, 1.6)}) translate(${-box.cx}px, ${-box.cy}px)`
      : "translate(0px, 0px) scale(1)";
    const gathered = fromFigure ? home
      : source === "cutout" && box ? `translate(${target.x}px, ${target.y}px) scale(0.12) translate(${-box.cx}px, ${-box.cy}px)`
      : `translate(${target.x}px, ${target.y}px) scale(0.12) translate(${-c.cx}px, ${-c.cy}px)`;
    return { item, index, c, source, fromFigure, spreadTransform, gathered };
  });

  return <div className="gear-evidence" data-spread={spread}>
    <svg className="gear-evidence-board" viewBox={`0 0 ${W} ${H}`} data-narrow={narrow} role="group"
      aria-label={`${COPY.item[locale]} ${EVIDENCE.length}`}>
      <defs>
        <pattern id="gear-evidence-floor" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M60 0 L0 0 0 60" fill="none" stroke="#ffffff0d" strokeWidth="1" />
        </pattern>
        {pieces.filter((p) => p.source === "cutout").map(({ item }) => (
          <mask key={item.id} id={`gear-evidence-${item.id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024">
            {item.paths!.map((d, k) => <path key={k} d={d} fill="white" fillRule="evenodd" />)}
          </mask>
        ))}
        <clipPath id="gear-evidence-figure"><rect x={cropL} y="0" width={cropR - cropL} height="1024" /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#gear-evidence-floor)" />
      <g className="gear-evidence-cells" aria-hidden="true">
        {pieces.map(({ c, index }) => <rect key={index} x={c.x + 8} y={c.y + 8} width={cellW - 16} height={cellH - 16} rx="4" />)}
      </g>
      {/* The figure stays where the clothes came off. */}
      <g style={{ transform: home }} clipPath="url(#gear-evidence-figure)" aria-hidden="true">
        <image className="gear-evidence-clay" href={DRIFTER_TURNTABLE.modelSrc} width="1536" height="1024" />
        <image className="gear-evidence-dressed" href={DRIFTER_TURNTABLE.src} width="1536" height="1024" />
      </g>
      {pieces.map(({ item, index, c, source, fromFigure, spreadTransform, gathered }) => {
        const label = `${COPY.item[locale]} ${String(index + 1).padStart(2, "0")} · ${name(item.id)}${source === "photo" ? ` · ${COPY.photo[locale]}` : source === "cutout" ? ` · ${COPY.pending[locale]}` : ""}`;
        return <g key={item.id} className="gear-evidence-piece" data-evidence={item.id} data-source={source} data-hover={hover === item.id}
          data-hidden={!spread && !fromFigure}
          style={{ transform: spread ? spreadTransform : gathered, transitionDelay: spread ? `${index * 70}ms` : `${(EVIDENCE.length - index) * 40}ms` }}
          role="button" tabIndex={spread ? 0 : -1} aria-label={label} aria-haspopup="dialog"
          onMouseEnter={() => setHover(item.id)} onMouseLeave={() => setHover(null)}
          onFocus={() => setHover(item.id)} onBlur={() => setHover(null)}
          onClick={() => spread && open(item.id)}
          onKeyDown={(event) => { if (spread && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); open(item.id); } }}>
          {source === "cutout" ? <>
            <image href={item.sheet} width="1536" height="1024" mask={`url(#gear-evidence-${item.id})`} />
            {item.paths!.map((d, k) => <path key={k} d={d} className="gear-evidence-edge" fillRule="evenodd" vectorEffect="non-scaling-stroke" />)}
          </> : source === "render" ? <>
            <image href={`${MEDIA}/${item.id}-thumb.webp`} x={c.cx - c.w / 2} y={c.cy - c.h / 2} width={c.w} height={c.h} preserveAspectRatio="xMidYMid meet" />
            <rect className="gear-evidence-edge" x={c.x + 8} y={c.y + 8} width={cellW - 16} height={cellH - 16} rx="4" />
          </> : <g transform={`rotate(-4 ${c.cx} ${c.cy})`}>
            {/* A print with a wider bottom margin, kept clear of the tent label below. */}
            <rect className="gear-evidence-print" x={c.cx - c.w * 0.38} y={c.cy - c.h * 0.56} width={c.w * 0.76} height={c.h * 0.9} />
            <image href={PHOTO} x={c.cx - c.w * 0.34} y={c.cy - c.h * 0.52} width={c.w * 0.68} height={c.h * 0.68} preserveAspectRatio="xMidYMid slice" />
            <rect className="gear-evidence-edge" x={c.cx - c.w * 0.38} y={c.cy - c.h * 0.56} width={c.w * 0.76} height={c.h * 0.9} />
          </g>}
        </g>;
      })}
      {spread ? pieces.map(({ item, index, c, source }) => {
        const size = narrow ? 30 : 20, lead = narrow ? 32 : 22;
        const lines = tentLines(name(item.id), cellW - 78 - 30, size);
        const extra = (lines.length - 1) * lead;
        // A second line lifts the tent on wide boards; phone cells have room below, where it cannot cover the piece.
        const lift = narrow ? 0 : extra;
        const x = c.x + 22, y = c.y + cellH - (narrow ? 104 : 78) - lift;
        const [l1, l2, l3] = narrow ? [10, 42 + extra, 70 + extra] : [16, 36 + extra, 56 + extra];
        return <g key={item.id} className="gear-evidence-tent" data-hover={hover === item.id} style={{ animationDelay: `${300 + index * 70}ms` }}
          onMouseEnter={() => setHover(item.id)} onMouseLeave={() => setHover(null)} onClick={() => open(item.id)} aria-hidden="true">
          <path d={`M${x} ${y + 44 + lift} L${x + 16} ${y + lift} L${x + 50} ${y + lift} L${x + 66} ${y + 44 + lift} Z`} />
          <text x={x + 33} y={y + 31 + lift}>{String(index + 1).padStart(2, "0")}</text>
          <text className="gear-evidence-name" x={x + 78} y={y + l1}>
            {lines.map((line, k) => <tspan key={k} x={x + 78} dy={k ? lead : 0}>{line}</tspan>)}
          </text>
          <text className="gear-evidence-code" x={x + 78} y={y + l2}>{recordNumber(`drifter-${item.id}`)}</text>
          {source !== "render" ? <text className="gear-evidence-status" x={x + 78} y={y + l3}>{(source === "photo" ? COPY.photo : COPY.pending)[locale]}</text> : null}
        </g>;
      }) : null}
    </svg>
    {viewer ? <EvidenceViewer id={viewer} name={name(viewer)} onClose={() => {
      setViewer(null);
      requestAnimationFrame(() => { if (opener.current instanceof SVGElement || opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true }); });
    }} onDossier={() => { setViewer(null); onDossier(`drifter-${viewer}`); }} /> : null}
  </div>;
}

/** One piece's four views in a modal dialog; drag, arrow keys or the orbit ring under it turn it. */
function EvidenceViewer({ id, name, onClose, onDossier }: { id: string; name: string; onClose: () => void; onDossier: () => void }) {
  const { locale } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; view: number; active: boolean } | null>(null);
  const [view, setView] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const views = [0, 1, 2, 3].map((n) => `${MEDIA}/${id}-${n}.webp`);
  const turn = (next: number) => { if (status === "ready") setView(((next % 4) + 4) % 4); };
  useEffect(() => {
    const el = dialog.current!;
    el.showModal(); stage.current?.focus({ preventScroll: true });
    return () => { if (el.open) el.close(); };
  }, []);
  useEffect(() => {
    let cancelled = false; setStatus("loading");
    const images = views.map((src) => { const image = new Image(); image.src = src; return image; });
    Promise.all(images.map((image) => image.decode())).then(() => { if (!cancelled) setStatus("ready"); })
      .catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, id]);
  const viewName = VIEW_NAMES[view][locale];
  // A display turntable under the piece: renders are 896 px square, pieces span about x 125–770 and end by y 766.
  const orbit = {
    cx: 448, cy: 770, rx: 340, ry: 44, width: 896, height: 896,
    headings: [0, 45, 90, 180], index: view, onTurn: turn, names: VIEW_NAMES.map((item) => item[locale]),
    labels: { group: `${name} · ${locale === "zh" ? "视角" : "views"}`, previous: COPY.previous[locale], next: COPY.next[locale] },
    hidden: status !== "ready",
  };
  return <dialog ref={dialog} className="gear-evidence-viewer" aria-labelledby="gear-evidence-viewer-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <header>
      <div><h2 id="gear-evidence-viewer-title">{name}</h2><p>{COPY.viewer[locale]}</p></div>
      <button type="button" className="gear-evidence-icon" aria-label={COPY.close[locale]} onClick={onClose}><X size={20} aria-hidden="true" /></button>
    </header>
    <div ref={stage} className="gear-evidence-viewer-stage" role="group" tabIndex={0} data-view={view} aria-busy={status === "loading"}
      aria-label={`${name} · ${viewName} · ${COPY.drag[locale]}`}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); turn(view + (event.key === "ArrowRight" ? 1 : -1)); }
        if (event.key === "Home") { event.preventDefault(); turn(0); }
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || status !== "ready") return;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, view, active: false };
      }}
      onPointerMove={(event) => {
        const start = drag.current; if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (!start.active) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
          if (Math.abs(dx) < 8) return;
          start.active = true; event.currentTarget.setPointerCapture(event.pointerId);
        }
        turn(start.view - Math.trunc(dx / Math.max(40, event.currentTarget.clientWidth * .15)));
      }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
      <GearOrbitRing layer="back" {...orbit} />
      <img src={views[view]} width={896} height={896} alt={`${name} · ${viewName}`} draggable={false} />
      <GearOrbitRing layer="front" {...orbit} />
    </div>
    <span className="sr-only" aria-live="polite">{status === "ready" ? viewName : ""}</span>
    <footer>
      <p role="status">{status === "loading" ? COPY.loading[locale] : status === "error" ? COPY.failed[locale] : COPY.drag[locale]}</p>
      {status === "error" ? <button type="button" onClick={() => setAttempt((n) => n + 1)}>{COPY.retry[locale]}</button> : null}
      <button type="button" aria-haspopup="dialog" onClick={onDossier}>{COPY.dossier[locale]}</button>
    </footer>
  </dialog>;
}
