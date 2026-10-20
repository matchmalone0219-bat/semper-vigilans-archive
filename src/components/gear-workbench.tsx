// The workbench stage: one fixed render of the benches with a handwritten paper tag on each piece. Picking a tag or
// the piece itself lights it where it lies (the rest of the bench dims, the camera leans in a little) beside its
// work order, whose source plate opens the dossier; the journal on the desk opens straight to reading. The pieces
// are reconstructions modelled for the bench view only, so there is no close-up mat, turning or zoom (10-19).
// Shares the Batcave stage frame with the suit, Drifter, Batmobile and motorcycles.
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { ArchiveGear } from "@/lib/gear-archive";
import { useGearViewed } from "@/lib/gear-discovery";
import { useI18n } from "@/lib/i18n";
import { WORKBENCH_COPY as COPY, WORKBENCH_MAIN, WORKBENCH_PARTS, WORKBENCH_REGIONS, WORKBENCH_TAGS } from "@/lib/gear-workbench-data";
import { GearStageBackdrop, GearStageBar, GearStageFooter } from "./gear-stage-frame";
import "./gear-workbench.css";

const JOURNAL = "gotham-journal";
const pct = ([x, y]: [number, number]) => ({ left: `${x / 16}%`, top: `${y / 10}%` });
// The lean-in on a lit piece: up to 1.25× about its centre, held back so the whole piece stays inside the 1600 × 1000
// frame (the batarang rig at the bottom edge, the ballistics bench filling the left side barely moves).
function leanIn(box: number[] | undefined) {
  if (!box) return undefined;
  const [x, y, w, h] = box, cx = x + w / 2, cy = y + h / 2;
  const room = Math.min(cx / (w / 2), (1600 - cx) / (w / 2), cy / (h / 2), (1000 - cy) / (h / 2)) * 0.97;
  const scale = Math.max(1, Math.min(1.25, room));
  return { transformOrigin: `${cx / 16}% ${cy / 10}%`, transform: `scale(${scale})` };
}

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
  const card = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  // A part of the lit piece picked on its own (the cowl or armour on the ballistics bench).
  const [partId, setPartId] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [mainFailed, setMainFailed] = useState(false);
  const [plateFailed, setPlateFailed] = useState(false);
  // Pieces lit this visit; a piece whose dossier was opened before counts as inspected too.
  const [inspected, setInspected] = useState<Set<string>>(() => new Set());
  const item = records.find((record) => record.id === selected);
  const parts = WORKBENCH_PARTS.filter((p) => p.parent === selected);
  const part = parts.find((p) => p.id === partId);
  const region = part ? part.region : item ? WORKBENCH_REGIONS[item.id] : undefined;
  const plate = item?.plates[0];
  const lit = records.find((record) => record.id === hovered);
  const pieces = records.filter((record) => record.id !== JOURNAL);
  const done = (id: string) => inspected.has(id) || viewed.has(id);
  const doneCount = records.filter((record) => done(record.id)).length;
  function reset() { setPlateFailed(false); setPartId(null); }
  function pickPart(id: string) { setPartId(id); setPlateFailed(false); }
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
  }, []);
  useEffect(() => {
    if (selected || !pan.current || panAt.current === null) return;
    pan.current.scrollLeft = panAt.current;
  }, [selected]);
  useEffect(() => {
    if (focusId && WORKBENCH_REGIONS[focusId] && focusId !== selected && focusId !== JOURNAL) { setSelected(focusId); reset(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);
  // A part picked or put back: its work order (or the piece's again) takes focus.
  useEffect(() => {
    if (!selected || dialogOpen) return;
    card.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partId]);
  // A lit piece: the work order takes focus, and phones pan the bench so the piece sits in the middle.
  useEffect(() => {
    if (!selected) return;
    const box = WORKBENCH_REGIONS[selected]?.box, el = pan.current;
    if (box && el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = ((box[0] + box[2] / 2) / 1600) * el.scrollWidth - el.clientWidth / 2;
    }
    if (!dialogOpen) {
      card.current?.focus({ preventScroll: true });
      card.current?.scrollIntoView({ block: "nearest" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  return <section ref={root} className="gear-workbench" data-workbench-view="fixed" data-selected={selected ?? ""} tabIndex={-1}
    aria-label={COPY.title[locale]} onKeyDown={(event) => {
      if (event.key !== "Escape" || dialogOpen) return;
      event.preventDefault(); event.stopPropagation();
      if (part) setPartId(null); else if (selected) putBack(); else onBack();
    }}>
    <GearStageBackdrop />
    <GearStageBar
      onBack={onBack}
      title={COPY.title[locale]}
      action={<span className="gear-workbench-count" aria-label={`${COPY.inspected[locale]} ${doneCount} / ${records.length}`}>
        {COPY.inspected[locale]} {doneCount} / {records.length}
      </span>}
    />
    <div className="gear-workbench-body" data-inspecting={Boolean(item)}>
      <div className="gear-workbench-stage" data-inspecting={Boolean(item)}>
        <div ref={pan} className="gear-workbench-pan">
          <div className="gear-workbench-scene" style={item ? leanIn(region?.box) : undefined}
            onClick={(event) => {
              if (!item || (event.target as Element).closest("[data-workbench-pick], [data-workbench-part], [data-workbench-part-tag]")) return;
              if (part) setPartId(null); else putBack();
            }}>
            {mainFailed ? <p className="gear-workbench-error" role="status">{COPY.loadingError[locale]}</p> : <>
              <img src={WORKBENCH_MAIN} width={1600} height={1000} draggable={false}
                alt={locale === "zh" ? `固定视角工作台与${records.length}项工具、试验设备` : `Fixed view of the workbench and ${records.length} tools and test fixtures`}
                onError={() => setMainFailed(true)} />
              <svg viewBox="0 0 1600 1000" aria-hidden="true">
                {region ? <path className="gear-workbench-scrim" d={`M0 0H1600V1000H0Z ${region.path}`} fillRule="evenodd" /> : null}
                {records.map((record) => {
                  const region = WORKBENCH_REGIONS[record.id]; if (!region) return null;
                  // The tags carry keyboard focus; the outlines are the same choices for the pointer.
                  return <path key={record.id} d={region.path} fillRule="evenodd" data-workbench-pick={record.id}
                    data-lit={hovered === record.id} data-selected={selected === record.id} onPointerEnter={() => setHovered(record.id)} onPointerLeave={() => setHovered(null)}
                    onClick={() => pick(record.id)} />;
                })}
                {parts.map((p) => <path key={p.id} className="gear-workbench-part" d={p.region.path} fillRule="evenodd" data-workbench-part={p.id}
                  data-selected={partId === p.id} onClick={() => pickPart(p.id)} />)}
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
                    style={pct(spot.tag)} aria-haspopup={isJournal ? "dialog" : undefined} aria-controls={isJournal ? undefined : "workbench-card"}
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
              {parts.length ? <div className="gear-workbench-part-tags" role="group" aria-label={COPY.partsHint[locale]}>
                {parts.map((p) => <button key={p.id} type="button" className="gear-workbench-part-tag" data-workbench-part-tag={p.id}
                  aria-pressed={partId === p.id} aria-controls="workbench-card" style={pct(p.tag)} onClick={() => pickPart(p.id)}>
                  {p.name[locale]}
                </button>)}
              </div> : null}
            </>}
          </div>
        </div>
      </div>
      {item && part ? <aside ref={card} id="workbench-card" key={part.id} className="gear-workbench-card" data-part={part.id} tabIndex={-1}
        aria-label={`${COPY.card[locale]} · ${part.name[locale]}`}>
        <p className="gear-workbench-card-no">{COPY.card[locale]} · {recordNumber(item.id)} · {String(parts.indexOf(part) + 1).padStart(2, "0")}</p>
        <h3>{part.name[locale]}</h3>
        <dl>
          <dt>{COPY.partOf[locale]}</dt><dd>{item.name[locale]}</dd>
          <dt>{COPY.summary[locale]}</dt><dd>{part.summary[locale]}</dd>
        </dl>
        <button type="button" className="gear-workbench-plate" aria-haspopup="dialog"
          aria-label={`${COPY.source[locale]} · ${part.plate.title[locale]} · ${COPY.archive[locale]}`} onClick={() => onRecord(part.record)}>
          {!plateFailed ? <img src={part.plate.src} alt="" loading="lazy" onError={() => setPlateFailed(true)} /> : null}
          <span><b>{COPY.source[locale]}</b>{part.plate.stage[locale]} · {part.plate.credit}</span>
        </button>
        <div className="gear-workbench-card-actions">
          <button type="button" onClick={() => setPartId(null)}>{COPY.backToPiece[locale]}</button>
          <button type="button" onClick={putBack}>{COPY.returnItem[locale]}</button>
          <button type="button" aria-haspopup="dialog" onClick={() => onRecord(part.record)}>{COPY.archive[locale]}</button>
        </div>
      </aside> : item ? <aside ref={card} id="workbench-card" key={item.id} className="gear-workbench-card" tabIndex={-1} aria-label={`${COPY.card[locale]} · ${item.name[locale]}`}>
        <p className="gear-workbench-card-no">{COPY.card[locale]} · {recordNumber(item.id)}</p>
        <h3>{item.name[locale]}</h3>
        <dl>
          <dt>{COPY.category[locale]}</dt><dd>{item.category[locale]}</dd>
          <dt>{COPY.summary[locale]}</dt><dd>{item.summary[locale]}</dd>
          <dt>{COPY.design[locale]}</dt><dd>{item.design[locale]}</dd>
        </dl>
        {plate ? <button type="button" className="gear-workbench-plate" aria-haspopup="dialog"
          aria-label={`${COPY.source[locale]} · ${plate.title[locale]} · ${COPY.archive[locale]}`} onClick={() => onRecord(item.id)}>
          {!plateFailed ? <img src={plate.preview ?? plate.src} alt="" loading="lazy" onError={() => setPlateFailed(true)} /> : null}
          <span><b>{COPY.source[locale]}</b>{plate.stage[locale]}</span>
        </button> : null}
        <div className="gear-workbench-card-actions">
          <button type="button" onClick={putBack}>{COPY.returnItem[locale]}</button>
          <button type="button" onClick={nextPiece}>{COPY.nextPiece[locale]}</button>
          <button type="button" aria-haspopup="dialog" onClick={() => onRecord(item.id)}>{COPY.archive[locale]}</button>
        </div>
      </aside> : null}
    </div>
    <GearStageFooter hint={<span aria-live="polite">{item ? (parts.length && !part ? `${COPY.partsHint[locale]} · ${COPY.inspectHint[locale]}` : COPY.inspectHint[locale]) : lit ? lit.name[locale] : COPY.benchHint[locale]}</span>}>
      <details className="gear-workbench-catalogue"><summary>{locale === "zh" ? "装备目录" : "Equipment catalogue"} ({records.length})</summary>
        <nav aria-label={locale === "zh" ? "工作台装备" : "Workbench equipment"}>{records.map(record => <button type="button" key={record.id}
          data-cave-record={record.id} aria-pressed={selected === record.id} onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); pick(record.id); }}>
          {record.name[locale]}</button>)}</nav>
      </details>
    </GearStageFooter>
  </section>;
}
