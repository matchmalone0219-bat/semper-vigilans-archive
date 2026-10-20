// "Track the Riddler" mode for the Gotham map (10-19): the film's clue trail as a case board. The map layer draws
// the red string between clue sites already reached, a reticle on the clue in view and a white ping on the next
// site to find; the strip lists every clue in film order; the card tells each clue from the archives.
import { Link } from "@tanstack/react-router";
import { FolderOpen, LocateFixed, RotateCcw, X } from "lucide-react";
import type { RefObject } from "react";
import { CASE_FILES } from "@/lib/cases";
import { CASE_FILES_EN } from "@/lib/i18n/cases-en";
import { trailPoint } from "@/lib/riddler-trail-point";
import { RIDDLER_TRAIL, type TrailRegion, type TrailStep } from "@/lib/riddler-trail";

const REGION_NAMES: Record<TrailRegion, { zh: string; en: string }> = {
  uptown: { zh: "上城区", en: "Uptown" },
  midtown: { zh: "中城区", en: "Midtown" },
  downtown: { zh: "下城区", en: "Downtown" },
};

const pad = (n: number) => String(n).padStart(2, "0");

// An exhibit may belong to another case than the step's own (the rataalada letter, opened at the Iceberg Lounge).
function findEvidence(id: string, isZh: boolean) {
  const file = CASE_FILES.find((item) => item.evidences.some((ev) => ev.id === id));
  const evidence = file?.evidences.find((item) => item.id === id);
  if (!file || !evidence) return null;
  return { caseId: file.id, name: isZh ? evidence.name : (CASE_FILES_EN[file.id]?.evidences[id]?.name ?? evidence.nameEn) };
}

/** Drawn inside the pan-and-zoom map frame, so it moves with the map. */
export function TrailMapLayer({ regionId, reached, view, pending, isZh, onInvestigate }: {
  regionId: TrailRegion;
  reached: number;
  view: number;
  pending: number | null;
  isZh: boolean;
  onInvestigate: (index: number, trigger: HTMLButtonElement) => void;
}) {
  // Clue sites reached so far, in film order, with their step numbers.
  const sites = RIDDLER_TRAIL.slice(0, reached + 1)
    .map((step, index) => ({ step, index, point: trailPoint(step) }))
    .filter((site): site is { step: TrailStep; index: number; point: { x: number; y: number } } => site.point !== null);
  const segments = sites.slice(1).map((site, i) => ({ from: sites[i], to: site }))
    .filter(({ from, to }) => from.step.region === regionId && to.step.region === regionId);
  const here = sites.filter((site) => site.step.region === regionId);
  const target = pending !== null ? RIDDLER_TRAIL[pending] : null;
  const targetPoint = target && target.region === regionId ? trailPoint(target) : null;
  const viewStep = RIDDLER_TRAIL[view];
  const viewPoint = pending === null && viewStep.region === regionId ? trailPoint(viewStep) : null;

  return (
    <>
      <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {segments.map(({ from, to }) => (
          <line key={`${from.index}-${to.index}`} x1={from.point.x} y1={from.point.y} x2={to.point.x} y2={to.point.y}
            stroke="var(--color-blood)" strokeWidth={2.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {here.map(({ step, index, point }) => {
        // Steps sharing a site (the Iceberg Lounge, GCPD) list every number on one label.
        const first = here.find((site) => site.point.x === point.x && site.point.y === point.y)!;
        if (first.index !== index) return null;
        const numbers = here.filter((site) => site.point.x === point.x && site.point.y === point.y).map((site) => pad(site.index + 1));
        // A neighbouring site already labelled on the right (the Riddler's flat faces the Iceberg Lounge): go left.
        const crowded = here.some((site) => site.index < index && (site.point.x !== point.x || site.point.y !== point.y)
          && Math.hypot(site.point.x - point.x, site.point.y - point.y) < 6);
        return (
          <span key={step.id} className="pointer-events-none absolute" style={{ left: `${point.x}%`, top: `${point.y}%` }} aria-hidden="true">
            <span className="absolute -left-1 -top-1 size-2 bg-blood" />
            <span className={`absolute top-0 -translate-y-1/2 ${crowded ? "right-5" : "left-5"} whitespace-nowrap border border-fg/25 bg-bg/90 px-1.5 py-0.5 font-mono text-2xs tracking-wider text-muted`}>
              {numbers.join(" · ")}
            </span>
          </span>
        );
      })}
      {viewPoint ? (
        <span className="pointer-events-none absolute size-0" style={{ left: `${viewPoint.x}%`, top: `${viewPoint.y}%` }} aria-hidden="true">
          <span className="absolute -left-7 -top-7 size-14 rounded-full border border-fg/90" />
          <span className="absolute -left-10 -top-10 size-20 rounded-full border border-dashed border-fg/50" />
          <span className="absolute -left-12 top-0 h-px w-4 bg-fg" /><span className="absolute left-8 top-0 h-px w-4 bg-fg" />
          <span className="absolute -top-12 left-0 h-4 w-px bg-fg" /><span className="absolute left-0 top-8 h-4 w-px bg-fg" />
        </span>
      ) : null}
      {target && targetPoint && pending !== null ? (
        <button
          type="button"
          className="group absolute z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg"
          style={{ left: `${targetPoint.x}%`, top: `${targetPoint.y}%` }}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => onInvestigate(pending, event.currentTarget)}
          aria-label={isZh ? `调查线索 ${pad(pending + 1)}` : `Investigate clue ${pad(pending + 1)}`}
          data-trail-target={target.id}
        >
          <span className="absolute inset-0 animate-ping rounded-full border border-fg/80 bg-fg/15 motion-reduce:animate-none" />
          <span className="relative size-3.5 rounded-full bg-fg shadow-[0_0_14px_rgba(255,255,255,0.9)]" />
        </button>
      ) : null}
    </>
  );
}

/** Every clue in film order: squares for map sites, diamonds for scenes with no building on the map. */
export function TrailStrip({ reached, view, pending, isZh, onView }: {
  reached: number;
  view: number;
  pending: number | null;
  isZh: boolean;
  onView: (index: number) => void;
}) {
  const total = RIDDLER_TRAIL.length;
  return (
    <nav aria-label={isZh ? "线索链" : "Clue trail"} className="border-x border-b border-fg/15 bg-bg px-3 pb-3 pt-2.5 sm:px-4">
      <div className="mb-2.5 flex items-center justify-between gap-3 font-mono text-2xs tracking-[0.16em] text-faint uppercase">
        <span>{isZh ? "线索链 · 按影片顺序" : "Clue trail · in film order"}</span>
        <span className="hidden sm:inline">{isZh ? "◆ 地图上没有的现场　■ 地图现场" : "◆ not on the map　■ on the map"}</span>
      </div>
      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`, minWidth: `${total * 64}px` }}>
        <span className="pointer-events-none absolute left-1.5 right-1.5 top-[7px] h-px bg-fg/20" aria-hidden="true" />
        <span className="pointer-events-none absolute left-1.5 top-[7px] h-px bg-blood" style={{ width: `calc((100% - 0.75rem) * ${reached / (total - 1)})` }} aria-hidden="true" />
        {RIDDLER_TRAIL.map((step, index) => {
          const open = index <= reached;
          const current = index === view && pending === null;
          const offMap = !step.placeId;
          return (
            <li key={step.id} className="relative pr-1">
              <button
                type="button"
                disabled={!open}
                onClick={() => onView(index)}
                aria-current={current ? "step" : undefined}
                data-trail-pending={index === pending ? "" : undefined}
                className={`flex min-h-11 w-full flex-col items-start gap-1.5 text-left text-xs leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/70 ${current ? "text-fg" : open ? "text-muted hover:text-fg" : "text-faint"}`}
              >
                <span className={`block size-3.5 border ${offMap ? "rotate-45 scale-[0.8]" : ""} ${current ? "border-fg bg-fg shadow-[0_0_0_4px_rgba(196,22,28,0.35)]" : open ? "border-blood bg-blood" : index === pending ? "border-fg bg-bg" : "border-dashed border-fg/40 bg-bg"}`} />
                <span>{pad(index + 1)} {open ? (isZh ? step.title.zh : step.title.en) : isZh ? "？" : "?"}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The clue card, in the map's detail-card slot. */
export function TrailCard({ view, reached, pending, isZh, closeRef, onFlatMap, onNext, onView, onReveal, onRestart, onClose, onOpenCase }: {
  view: number;
  reached: number;
  pending: number | null;
  isZh: boolean;
  closeRef: RefObject<HTMLButtonElement | null>;
  /** Given while the 3D model is showing: the white point to find is drawn on the flat map. */
  onFlatMap?: () => void;
  onNext: () => void;
  onView: (index: number) => void;
  onReveal: () => void;
  onRestart: () => void;
  onClose: () => void;
  onOpenCase?: (caseId: string, evidenceId?: string) => void;
}) {
  const total = RIDDLER_TRAIL.length;
  const t = (text: { zh: string; en: string }) => (isZh ? text.zh : text.en);
  // In the page flow under the map on phones; over the map's top right from sm up.
  const panel = "relative z-20 select-text border-x border-b border-fg/15 bg-bg sm:absolute sm:right-3 sm:top-3 sm:max-h-[calc(100%-1.5rem)] sm:w-80 sm:overflow-y-auto sm:border sm:border-fg/20 sm:bg-bg/95 sm:shadow-2xl sm:backdrop-blur-md";
  const closeButton = (
    <button ref={closeRef} type="button" onClick={onClose}
      className="absolute right-2 top-2 grid size-11 place-items-center text-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/80"
      aria-label={isZh ? "退出追查" : "Leave the trail"}>
      <X className="size-4" />
    </button>
  );

  if (pending !== null) {
    const next = RIDDLER_TRAIL[pending];
    return (
      <aside id="map-detail-card" role="dialog" aria-modal="false" aria-labelledby="trail-card-title" className={panel}
        onPointerDown={(event) => event.stopPropagation()} onWheel={(event) => event.stopPropagation()}>
        <div className="relative p-3 pr-12 sm:p-4 sm:pr-12">
          {closeButton}
          <p className="font-mono text-2xs tracking-[0.18em] text-blood-text uppercase">
            {isZh ? `线索 ${pad(pending + 1)} / ${total}` : `Clue ${pad(pending + 1)} / ${total}`}
          </p>
          <h3 id="trail-card-title" className="mt-1 font-sans text-base font-black tracking-tight sm:mt-1.5 sm:text-xl">
            {isZh ? `下一处现场在${REGION_NAMES[next.region!].zh}` : `The next scene is in ${REGION_NAMES[next.region!].en}`}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-muted sm:mt-3 sm:text-sm">
            {onFlatMap
              ? isZh ? "白点只画在平面图上；在 3D 沙盘里，也可以直接点开这处地标。" : "The white point is drawn on the flat map; in the 3D model you can also open the landmark itself."
              : isZh ? "在地图上找到闪烁的白点，点开它查看这条线索。" : "Find the flashing white point on the map and open it to see this clue."}
          </p>
          {onFlatMap ? (
            <button type="button" onClick={onFlatMap} className="mt-2 h-11 w-full border border-fg bg-fg text-sm font-semibold text-bg hover:bg-fg/85 sm:mt-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/70">
              {isZh ? "切回平面图" : "Back to the flat map"}
            </button>
          ) : null}
          <button type="button" onClick={onReveal} className="mt-2 h-11 w-full border sm:mt-4 border-fg/20 text-sm text-muted hover:border-fg/40 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/70">
            {isZh ? "直接揭晓" : "Reveal it"}
          </button>
        </div>
      </aside>
    );
  }

  const step = RIDDLER_TRAIL[view];
  const evidence = (step.evidenceIds ?? []).flatMap((id) => { const found = findEvidence(id, isZh); return found ? [{ id, ...found }] : []; });
  const last = view === total - 1;
  return (
    <aside id="map-detail-card" role="dialog" aria-modal="false" aria-labelledby="trail-card-title" className={panel}
      onPointerDown={(event) => event.stopPropagation()} onWheel={(event) => event.stopPropagation()} data-trail-step={step.id}>
      <div className="relative p-4 pr-12">
        {closeButton}
        <p className="font-mono text-2xs tracking-[0.18em] text-blood-text uppercase">
          {isZh ? `线索 ${pad(view + 1)} / ${total}` : `Clue ${pad(view + 1)} / ${total}`} · {t(step.when)}
        </p>
        <h3 id="trail-card-title" className="mt-1.5 font-sans text-xl font-black tracking-tight">{t(step.title)}</h3>
        <p className="mt-1 text-xs text-faint">
          {step.region ? (isZh ? REGION_NAMES[step.region].zh : REGION_NAMES[step.region].en) : isZh ? "地图上没有对应建筑" : "No building on the map"}
        </p>
        {step.unverified ? (
          <p className="mt-3 inline-block bg-amber-400 px-2 py-1 text-2xs font-semibold text-bg">
            {isZh ? "这一站在影片中的先后顺序待对片确认" : "Its place in the film's order is still to be checked"}
          </p>
        ) : null}
        <p className="mt-3 text-sm leading-relaxed text-muted">{t(step.line)}</p>
        {evidence.length ? (
          <ul className="mt-4 grid gap-1.5 border-t border-fg/10 pt-3">
            {evidence.map((item) => (
              <li key={item.id}>
                {onOpenCase ? (
                  <button
                    type="button"
                    onClick={() => onOpenCase(item.caseId, item.id)}
                    className="flex w-full items-center justify-between gap-3 border border-fg/12 bg-surface px-3 py-2 text-left text-xs text-muted hover:border-blood hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/70"
                  >
                    <span>{item.name}</span>
                    <span className="font-mono text-2xs font-semibold text-blood-text">{isZh ? "查看物证 →" : "View Exhibit →"}</span>
                  </button>
                ) : (
                  <Link to="/places" hash={item.id} className="flex items-center justify-between gap-3 border border-fg/12 bg-surface px-3 py-2 text-xs text-muted hover:border-blood hover:text-fg">
                    <span>{item.name}</span><span className="font-mono text-2xs text-faint">{isZh ? "证物" : "Evidence"}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {last ? (
            <button type="button" onClick={onRestart} className="col-span-2 flex h-11 items-center justify-center gap-2 border border-fg/20 text-sm font-semibold text-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/70">
              <RotateCcw className="size-4" />{isZh ? "追查完成 · 从头再来" : "Trail complete · start over"}
            </button>
          ) : (
            <button type="button" onClick={view < reached ? () => onView(view + 1) : onNext} className="col-span-2 h-11 border border-fg bg-fg text-sm font-semibold text-bg hover:bg-fg/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/70">
              {view < reached ? (isZh ? "下一条线索 →" : "Next clue →") : isZh ? "追查下一条线索 →" : "Follow the next clue →"}
            </button>
          )}
          {step.placeId ? (
            <Link to="/places/$id" params={{ id: step.placeId }} className="flex h-11 items-center justify-center gap-1.5 border border-fg/20 text-xs text-muted hover:border-fg/40 hover:text-fg">
              <LocateFixed className="size-3.5" />{isZh ? "地点档案" : "Place dossier"}
            </Link>
          ) : null}
          {step.caseId ? (
            onOpenCase ? (
              <button
                type="button"
                onClick={() => onOpenCase(step.caseId!)}
                className={`flex h-11 items-center justify-center gap-1.5 border border-fg/20 text-xs text-muted hover:border-fg/40 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood/70 ${step.placeId ? "" : "col-span-2"}`}
              >
                <FolderOpen className="size-3.5" />
                {isZh ? "重案卷宗" : "Case file"}
              </button>
            ) : (
              <Link to="/places" hash={step.caseId} className={`flex h-11 items-center justify-center border border-fg/20 text-xs text-muted hover:border-fg/40 hover:text-fg ${step.placeId ? "" : "col-span-2"}`}>
                {isZh ? "案件档案" : "Case file"}
              </Link>
            )
          ) : null}
        </div>
      </div>
    </aside>
  );
}
