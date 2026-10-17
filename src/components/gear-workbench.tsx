import { useEffect, useRef, useState } from "react";
import type { ArchiveGear } from "@/lib/gear-archive";
import { useGearViewed } from "@/lib/gear-discovery";
import { useI18n } from "@/lib/i18n";
import { WORKBENCH_COPY as COPY, WORKBENCH_MEDIA, WORKBENCH_REGIONS } from "@/lib/gear-workbench-data";
import "./gear-workbench.css";

export function GearWorkbench({ records, onBack, onRecord, dialogOpen, focusId, onJournal }: {
  records: ArchiveGear[];
  onBack: () => void;
  onRecord: (id: string) => void;
  dialogOpen: boolean;
  focusId?: string;
  onJournal: () => void;
}) {
  const { locale } = useI18n();
  const viewed = useGearViewed();
  const root = useRef<HTMLElement>(null);
  const inspection = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const drag = useRef<{ x: number; y: number; index: number; active: boolean } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [mainFailed, setMainFailed] = useState(false);
  const [detailFailed, setDetailFailed] = useState(false);
  const item = records.find((record) => record.id === selected);
  const lit = records.find((record) => record.id === hovered);
  function reset() { setIndex(0); setZoom(1); setDetailFailed(false); }
  function pick(id: string) {
    opener.current = document.activeElement;
    if (id === "gotham-journal") { onJournal(); return; }
    setSelected(id); setHovered(null); reset();
  }
  function putBack() {
    setSelected(null); reset();
    requestAnimationFrame(() => {
      if (opener.current?.isConnected && opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
      else root.current?.querySelector<SVGElement>(`[data-workbench-pick="${selected}"]`)?.focus({ preventScroll: true });
    });
  }
  function turn(next: number) { setIndex(((next % 4) + 4) % 4); setDetailFailed(false); }
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (focusId && WORKBENCH_REGIONS[focusId] && focusId !== selected) { setSelected(focusId); reset(); }
  }, [focusId]);
  useEffect(() => {
    if (selected && !dialogOpen) {
      inspection.current?.focus({ preventScroll: true });
      inspection.current?.scrollIntoView({ block: "nearest" });
    }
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
    <header className="gear-workbench-bar">
      <button type="button" onClick={onBack}>{COPY.back[locale]}</button>
      <div><h2>{COPY.title[locale]}</h2><small>{COPY.provenance[locale]}</small></div>
      <span aria-label={locale === "zh" ? "已调阅档案" : "Archives opened"}>
        {records.filter((record) => viewed.has(record.id)).length} / {records.length}
      </span>
    </header>
    <div className="gear-workbench-stage" data-inspecting={Boolean(item)}>
      <div className="gear-workbench-scene" aria-hidden={Boolean(item)}>
        {mainFailed ? <p className="gear-workbench-error" role="status">{COPY.loadingError[locale]}</p> : <>
          <img src={`${WORKBENCH_MEDIA}/main.webp`} width={1600} height={1000} draggable={false}
            alt={locale === "zh" ? `固定视角工作台与${records.length}项工具、试验设备` : `Fixed view of the workbench and ${records.length} tools and test fixtures`} onError={() => setMainFailed(true)} />
          <svg viewBox="0 0 1600 1000" aria-label={locale === "zh" ? "选择工作台装备" : "Select workbench equipment"}>
            {records.map((record) => {
              const region = WORKBENCH_REGIONS[record.id]; if (!region) return null;
              return <path key={record.id} d={region.path} fillRule="evenodd" role="button" tabIndex={item ? -1 : 0}
                aria-label={record.name[locale]} aria-controls="workbench-inspection" data-workbench-pick={record.id}
                data-lit={hovered === record.id} onPointerEnter={() => setHovered(record.id)} onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(record.id)} onBlur={() => setHovered(null)} onClick={() => pick(record.id)}
                onKeyDown={(event) => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); pick(record.id); } }} />;
            })}
          </svg>
        </>}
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
    <div className="gear-workbench-readout" aria-live="polite"><strong>{item?.name[locale] ?? lit?.name[locale] ?? COPY.hint[locale]}</strong>
      {item ? <span>{detailFailed ? COPY.reference[locale] : COPY.inspectHint[locale]}</span> : null}
    </div>
    {item ? <div className="gear-workbench-controls">
      <button type="button" onClick={putBack}>{COPY.returnItem[locale]}</button>
      <div role="group" aria-label={locale === "zh" ? "单件装备角度与缩放" : "Equipment angle and zoom"}>
        <button type="button" aria-label={COPY.previous[locale]} onClick={() => turn(index - 1)}>‹</button>
        <span>{index + 1} / 4</span>
        <button type="button" aria-label={COPY.next[locale]} onClick={() => turn(index + 1)}>›</button>
        <button type="button" aria-label={COPY.zoomOut[locale]} disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, value - .2))}>−</button>
        <button type="button" aria-label={COPY.zoomIn[locale]} disabled={zoom >= 1.8} onClick={() => setZoom(value => Math.min(1.8, value + .2))}>+</button>
        <button type="button" onClick={reset}>{COPY.reset[locale]}</button>
      </div>
      <button type="button" onClick={() => onRecord(item.id)}>{COPY.archive[locale]}</button>
    </div> : null}
    <details className="gear-workbench-catalogue"><summary>{locale === "zh" ? "装备目录" : "Equipment catalogue"} ({records.length})</summary>
      <nav aria-label={locale === "zh" ? "工作台装备" : "Workbench equipment"}>{records.map(record => <button type="button" key={record.id}
        data-cave-record={record.id} aria-pressed={selected === record.id} onClick={() => pick(record.id)}>{record.name[locale]}</button>)}</nav>
    </details>
  </section>;
}
