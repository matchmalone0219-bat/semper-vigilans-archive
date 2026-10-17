// The workbench stage: one fixed render of the benches with a handwritten paper tag on each piece. Picking a tag or
// the piece itself takes it to the inspection mat (four close-ups, zoom) beside its work order; the journal on the
// desk opens straight to reading. Shares the Batcave stage frame with the suit, Drifter, Batmobile and motorcycles.
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import type { ArchiveGear } from "@/lib/gear-archive";
import { useGearViewed } from "@/lib/gear-discovery";
import { useI18n } from "@/lib/i18n";
import { WORKBENCH_COPY as COPY, WORKBENCH_MEDIA, WORKBENCH_REGIONS, WORKBENCH_TAGS } from "@/lib/gear-workbench-data";
import { GearStageBackdrop, GearStageBar, GearStageFooter } from "./gear-stage-frame";
import "./gear-workbench.css";

const JOURNAL = "gotham-journal";
const pct = ([x, y]: [number, number]) => ({ left: `${x / 16}%`, top: `${y / 10}%` });

export function GearWorkbench({ records, onBack, onRecord, dialogOpen, focusId, onJournal, recordNumber }: {
  records: ArchiveGear[];
  onBack: () => void;
  onRecord: (id: string) => void;
  dialogOpen: boolean;
  focusId?: string;
  onJournal: () => void;
  recordNumber: (id: string) => string | undefined;
}) {
  const { locale } = useI18n();
  const viewed = useGearViewed();
  const root = useRef<HTMLElement>(null);
  const pan = useRef<HTMLDivElement>(null);
  const inspection = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const drag = useRef<{ x: number; y: number; index: number; active: boolean } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [mainFailed, setMainFailed] = useState(false);
  const [detailFailed, setDetailFailed] = useState(false);
  // Pieces taken to the mat this visit; a piece whose dossier was opened before counts as inspected too.
  const [inspected, setInspected] = useState<Set<string>>(() => new Set());
  const item = records.find((record) => record.id === selected);
  const lit = records.find((record) => record.id === hovered);
  const pieces = records.filter((record) => record.id !== JOURNAL);
  const done = (id: string) => inspected.has(id) || viewed.has(id);
  const doneCount = records.filter((record) => done(record.id)).length;
  function reset() { setIndex(0); setZoom(1); setDetailFailed(false); }
  function pick(id: string) {
    opener.current = document.activeElement;
    if (pan.current) panAt.current = pan.current.scrollLeft;
    setInspected((set) => new Set(set).add(id));
    if (id === JOURNAL) { onJournal(); return; }
    setSelected(id); setHovered(null); reset();
  }
  function putBack() {
    const id = selected;
    setSelected(null); reset();
    requestAnimationFrame(() => {
      if (opener.current?.isConnected && opener.current instanceof HTMLElement && opener.current.getClientRects().length) opener.current.focus({ preventScroll: true });
      else root.current?.querySelector<HTMLElement>(`[data-workbench-tag="${id}"]`)?.focus({ preventScroll: true });
    });
  }
  function nextPiece() {
    const at = pieces.findIndex((record) => record.id === selected);
    const next = pieces[(at + 1) % pieces.length];
    setInspected((set) => new Set(set).add(next.id));
    setSelected(next.id); reset();
  }
  function turn(next: number) { setIndex(((next % 4) + 4) % 4); setDetailFailed(false); }
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  // Phones pan the bench sideways: start on the main desk, and come back to the same spot after inspecting a piece.
  const panAt = useRef<number | null>(null);
  function centrePan() {
    const el = pan.current;
    if (el && el.scrollWidth > el.clientWidth && panAt.current === null) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }
  useEffect(() => {
    // The render may finish loading before hydration, so do not rely on its load event alone.
    const image = pan.current?.querySelector("img");
    if (!image) return;
    if (image.complete) { const frame = requestAnimationFrame(centrePan); return () => cancelAnimationFrame(frame); }
    image.addEventListener("load", centrePan, { once: true });
    return () => image.removeEventListener("load", centrePan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (selected || !pan.current || panAt.current === null) return;
    pan.current.scrollLeft = panAt.current;
  }, [selected]);
  useEffect(() => {
    if (focusId && WORKBENCH_REGIONS[focusId] && focusId !== selected && focusId !== JOURNAL) { setSelected(focusId); reset(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);
  useEffect(() => {
    if (selected && !dialogOpen) {
      inspection.current?.focus({ preventScroll: true });
      inspection.current?.scrollIntoView({ block: "nearest" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);
  useEffect(() => {
    if (!selected) return;
    for (const delta of [-1, 1]) {
      const image = new Image(); image.src = `${WORKBENCH_MEDIA}/${selected}-${(index + delta + 4) % 4}.webp`;
    }
  }, [selected, index]);

  return <section ref={root} className="gear-workbench" data-workbench-view="fixed" data-selected={selected ?? ""} tabIndex={-1}
    aria-label={COPY.title[locale]} onKeyDown={(event) => {
      if (event.key !== "Escape" || dialogOpen) return;
      event.preventDefault(); event.stopPropagation();
      if (selected) putBack(); else onBack();
    }}>
    <GearStageBackdrop />
    <GearStageBar
      onBack={onBack}
      title={COPY.title[locale]}
      subtitle={COPY.provenance[locale]}
      action={<span className="gear-workbench-count" aria-label={`${COPY.inspected[locale]} ${doneCount} / ${records.length}`}>
        {COPY.inspected[locale]} {doneCount} / {records.length}
      </span>}
    />
    <div className="gear-workbench-body" data-inspecting={Boolean(item)}>
      <div className="gear-workbench-stage" data-inspecting={Boolean(item)}>
        <div ref={pan} className="gear-workbench-pan">
          <div className="gear-workbench-scene" aria-hidden={Boolean(item)}>
            {mainFailed ? <p className="gear-workbench-error" role="status">{COPY.loadingError[locale]}</p> : <>
              <img src={`${WORKBENCH_MEDIA}/main.webp`} width={1600} height={1000} draggable={false}
                alt={locale === "zh" ? `固定视角工作台与${records.length}项工具、试验设备` : `Fixed view of the workbench and ${records.length} tools and test fixtures`}
                onError={() => setMainFailed(true)} />
              <svg viewBox="0 0 1600 1000" aria-hidden="true">
                {records.map((record) => {
                  const region = WORKBENCH_REGIONS[record.id]; if (!region) return null;
                  // The tags carry keyboard focus; the outlines are the same choices for the pointer.
                  return <path key={record.id} d={region.path} fillRule="evenodd" data-workbench-pick={record.id}
                    data-lit={hovered === record.id} onPointerEnter={() => setHovered(record.id)} onPointerLeave={() => setHovered(null)}
                    onClick={() => pick(record.id)} />;
                })}
                {records.map((record) => {
                  const spot = WORKBENCH_TAGS[record.id]; if (!spot) return null;
                  return <g key={record.id} className="gear-workbench-string" data-lit={hovered === record.id}>
                    <line x1={spot.tag[0]} y1={spot.tag[1] + (spot.tag[1] > spot.anchor[1] ? 0 : 12)} x2={spot.anchor[0]} y2={spot.anchor[1]} />
                    <circle cx={spot.anchor[0]} cy={spot.anchor[1]} r={6} />
                  </g>;
                })}
              </svg>
              <div className="gear-workbench-tags" role="group" aria-label={locale === "zh" ? "工作台工签" : "Workbench tags"}>
                {records.map((record, at) => {
                  const spot = WORKBENCH_TAGS[record.id]; if (!spot) return null;
                  const isJournal = record.id === JOURNAL;
                  return <button key={record.id} type="button" className="gear-workbench-tag" data-workbench-tag={record.id}
                    data-done={done(record.id)} data-lit={hovered === record.id} tabIndex={item ? -1 : 0}
                    style={pct(spot.tag)} aria-haspopup={isJournal ? "dialog" : undefined} aria-controls={isJournal ? undefined : "workbench-inspection"}
                    aria-label={`${record.name[locale]} · ${record.category[locale]}${done(record.id) ? ` · ${COPY.inspected[locale]}` : ""}`}
                    onPointerEnter={() => setHovered(record.id)} onPointerLeave={() => setHovered(null)}
                    onFocus={() => setHovered(record.id)} onBlur={() => setHovered(null)} onClick={() => pick(record.id)}>
                    <span className="gear-workbench-tag-no" aria-hidden="true">{String(at + 1).padStart(2, "0")}</span>
                    <span className="gear-workbench-tag-name" aria-hidden="true">{record.name[locale]}</span>
                    <span className="gear-workbench-tag-kind" aria-hidden="true">{record.category[locale]}</span>
                    {done(record.id) ? <Check className="gear-workbench-tag-done" size={14} aria-hidden="true" /> : null}
                  </button>;
                })}
              </div>
            </>}
          </div>
        </div>
        {item ? <div key={item.id} id="workbench-inspection" className="gear-workbench-inspection" ref={inspection}
          tabIndex={0} role="group" data-angle={index} aria-label={`${item.name[locale]} · ${COPY.inspectHint[locale]}`}
          onKeyDown={(event) => {
            if (dialogOpen || !["ArrowLeft", "ArrowRight", "Home"].includes(event.key)) return;
            event.preventDefault(); if (event.key === "Home") reset(); else turn(index + (event.key === "ArrowRight" ? 1 : -1));
          }} onPointerDown={(event) => {
            if (event.isPrimary && event.button === 0) drag.current = { x: event.clientX, y: event.clientY, index, active: false };
          }} onPointerMove={(event) => {
            const start = drag.current; if (!start) return;
            const dx = event.clientX - start.x, dy = event.clientY - start.y;
            if (!start.active && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
            if (!start.active) {
              if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
              start.active = true; event.currentTarget.setPointerCapture(event.pointerId);
            }
            turn(start.index - Math.trunc(dx / Math.max(44, event.currentTarget.clientWidth * .17)));
          }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
          <img src={detailFailed ? (item.plates[0]?.preview ?? item.plates[0]?.src) : `${WORKBENCH_MEDIA}/${item.id}-${index}.webp`}
            width={1200} height={900} draggable={false} style={{ transform: `scale(${zoom})` }}
            alt={`${item.name[locale]} · ${detailFailed ? COPY.reference[locale] : COPY.provenance[locale]}`} onError={() => setDetailFailed(true)} />
        </div> : null}
      </div>
      {item ? <aside className="gear-workbench-card" aria-label={`${COPY.card[locale]} · ${item.name[locale]}`}>
        <p className="gear-workbench-card-no">{COPY.card[locale]} · {recordNumber(item.id)}</p>
        <h3>{item.name[locale]}</h3>
        <dl>
          <dt>{COPY.category[locale]}</dt><dd>{item.category[locale]}</dd>
          <dt>{COPY.summary[locale]}</dt><dd>{item.summary[locale]}</dd>
          <dt>{COPY.design[locale]}</dt><dd>{item.design[locale]}</dd>
        </dl>
        <div className="gear-workbench-angles" role="group" aria-label={locale === "zh" ? "单件装备角度与缩放" : "Equipment angle and zoom"}>
          <button type="button" aria-label={COPY.previous[locale]} onClick={() => turn(index - 1)}><ChevronLeft size={16} aria-hidden="true" /></button>
          <span aria-live="polite">{COPY.angle[locale]} {index + 1} / 4</span>
          <button type="button" aria-label={COPY.next[locale]} onClick={() => turn(index + 1)}><ChevronRight size={16} aria-hidden="true" /></button>
          <button type="button" aria-label={COPY.zoomOut[locale]} disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, value - .2))}>−</button>
          <button type="button" aria-label={COPY.zoomIn[locale]} disabled={zoom >= 1.8} onClick={() => setZoom(value => Math.min(1.8, value + .2))}>+</button>
          <button type="button" onClick={reset}>{COPY.reset[locale]}</button>
        </div>
        <div className="gear-workbench-card-actions">
          <button type="button" onClick={putBack}>{COPY.returnItem[locale]}</button>
          <button type="button" onClick={nextPiece}>{COPY.nextPiece[locale]}</button>
          <button type="button" aria-haspopup="dialog" onClick={() => onRecord(item.id)}>{COPY.archive[locale]}</button>
        </div>
      </aside> : null}
    </div>
    <GearStageFooter hint={<span aria-live="polite">{item ? COPY.inspectHint[locale] : lit ? lit.name[locale] : COPY.benchHint[locale]}</span>}>
      <details className="gear-workbench-catalogue"><summary>{locale === "zh" ? "装备目录" : "Equipment catalogue"} ({records.length})</summary>
        <nav aria-label={locale === "zh" ? "工作台装备" : "Workbench equipment"}>{records.map(record => <button type="button" key={record.id}
          data-cave-record={record.id} aria-pressed={selected === record.id} onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); pick(record.id); }}>
          {record.name[locale]}</button>)}</nav>
      </details>
    </GearStageFooter>
  </section>;
}
