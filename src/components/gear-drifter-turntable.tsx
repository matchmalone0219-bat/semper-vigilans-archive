import { useEffect, useId, useRef, useState } from "react";
import { Crosshair, Expand, Minimize2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { GearStageBackdrop, GearStageBar, GearStageFooter } from "./gear-stage-frame";
import { GearOrbitRing } from "./gear-orbit-ring";
import { DRIFTER_REGIONS, DRIFTER_TURNTABLE, DRIFTER_VIEWS } from "@/lib/gear-drifter-turntable";

import { DRIFTER_HELMET_REGIONS, DRIFTER_HELMET_TURNTABLE, DRIFTER_HELMET_VIEWS } from "@/lib/gear-drifter-helmet";
import { DRIFTER_PRECISE_PATHS } from "@/lib/gear-drifter-masks";
import { DRIFTER_EVIDENCE_COPY, DRIFTER_EVIDENCE_GATHER_MS, GearDrifterEvidence } from "./gear-drifter-evidence";

// Small head pieces appear only after the head is selected; the camera stays on the parent.
const HEAD_PARENT = { hood: "hood", helmet: "helmet" } as const;
const HEAD_DETAILS: Record<"hood" | "helmet", readonly string[]> = { hood: ["cap", "eyes", "face-cover"], helmet: ["visor"] };

export function GearDrifterTurntable({ onChange, onBack, onDossier, onCompare, recordNumber, initialVariant = "hood" }: {
  initialVariant?: "hood" | "helmet";
  onChange: () => void; onBack: () => void; onDossier: (id: string) => void; onCompare: () => void;
  recordNumber: (id: string) => string | undefined;
}) {
  const { locale } = useI18n();
  const prefix = useId().replace(/:/g, "");
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; y: number; view: number; horizontal: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [viewIndex, setViewIndex] = useState(0);
  const [focused, setFocused] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const [variant, setVariant] = useState<"hood" | "helmet">(initialVariant);
  // Evidence spread (10-18): the figure's outfit laid out piece by piece. "evidence" mounts the board; spread moves
  // the pieces off the figure (and back before the board gives way to the turntable again).
  const [mode, setMode] = useState<"figure" | "evidence">("figure");
  const [spread, setSpread] = useState(false);
  const modeTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(modeTimer.current), []);
  function toggleEvidence() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.clearTimeout(modeTimer.current);
    if (mode === "figure") {
      setMode("evidence"); setFocused(null); setHovered(null); setIndexOpen(false);
      modeTimer.current = window.setTimeout(() => setSpread(true), reduce ? 0 : 120);
    } else {
      setSpread(false);
      modeTimer.current = window.setTimeout(() => setMode("figure"), reduce ? 0 : DRIFTER_EVIDENCE_GATHER_MS);
    }
  }
  const turntable = variant === "helmet" ? DRIFTER_HELMET_TURNTABLE : DRIFTER_TURNTABLE;
  const regions = variant === "helmet" ? DRIFTER_HELMET_REGIONS : DRIFTER_REGIONS;
  const views = variant === "helmet" ? DRIFTER_HELMET_VIEWS : DRIFTER_VIEWS;
  const sourceView = views[viewIndex];
  const view = {
    ...sourceView,
    regions: Object.fromEntries(Object.entries(sourceView.regions).map(([id, shape]) => [id, {
      ...shape, path: DRIFTER_PRECISE_PATHS[variant][sourceView.id][id], exclude: undefined,
    }])),
  };
  const headParent = HEAD_PARENT[variant];
  const headDetails = HEAD_DETAILS[variant];
  const headFocused = focused === headParent || headDetails.includes(focused ?? "");
  const headCover = headFocused ? [] : headDetails.filter((id) => view.regions[id]);
  const region = regions.find((item) => item.id === focused);
  const focus = focused ? view.regions[headFocused ? headParent : focused]?.focus : undefined;
  const focusPoint = focus ? {
    x: (focus[0] - view.centerX + turntable.canvasWidth / 2) / turntable.canvasWidth * 100,
    y: focus[1] / turntable.height * 100,
  } : null;
  const available = regions.filter((item) => view.regions[item.id]);
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  function resetFocus() {
    const previous = headFocused ? headParent : focused;
    setFocused(null);
    setHovered(null);
    requestAnimationFrame(() => {
      (stage.current?.querySelector<SVGElement>(`[data-equipment="drifter-${previous}"]`) ?? stage.current)?.focus({ preventScroll: true });
    });
  }
  // Orbit ring at the feet, in the stage's 500 × 771 canvas: four angles that stop at front and back.
  const orbit = {
    cx: 250, cy: 738, rx: 150, ry: 22, width: 500, height: 771, loop: false,
    headings: [0, 45, 90, 180], index: viewIndex, onTurn: changeView, names: views.map((item) => item.name[locale]),
    labels: {
      group: locale === "zh" ? "造型视角" : "Form views",
      previous: locale === "zh" ? "上一视角" : "Previous angle",
      next: locale === "zh" ? "下一视角" : "Next angle",
    },
    hidden: Boolean(focusPoint) || mode === "evidence",
  };
  function changeView(next: number) {
    setViewIndex(Math.max(0, Math.min(views.length - 1, next)));
    setFocused(null);
    setHovered(null);
  }
  function selectRegion(id: string) {
    setFocused(id);
    setHovered(null);
    setIndexOpen(false);
  }
  return (
    <section ref={root} className="gear-drifter-turntable" data-form-view="drifter-kit" data-variant={variant} data-focused={Boolean(focusPoint)} tabIndex={-1}
      aria-label={locale === "zh" ? "流浪者形态" : "The Drifter"}
      data-mode={mode}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        // The item viewer is a modal dialog of its own; it closes itself.
        if ((event.target as Element).closest("dialog")) return;
        event.preventDefault(); event.stopPropagation();
        if (mode === "evidence") { if (spread) toggleEvidence(); else onBack(); }
        else if (indexOpen) setIndexOpen(false);
        else if (focused && headDetails.includes(focused)) {
          selectRegion(headParent);
          requestAnimationFrame(() => stage.current?.querySelector<SVGElement>(`[data-equipment="drifter-${headParent}"]`)?.focus({ preventScroll: true }));
        } else if (focused) resetFocus();
        else onBack();
      }}>
      <GearStageBar onBack={onBack} title={locale === "zh" ? "流浪者形态" : "The Drifter"} subtitle={turntable.provenance[locale]}
        action={<>
          <button type="button" className="gear-evidence-toggle" aria-pressed={mode === "evidence"} onClick={toggleEvidence}>
            {(mode === "evidence" ? DRIFTER_EVIDENCE_COPY.gather : DRIFTER_EVIDENCE_COPY.spread)[locale]}
          </button>
          <button type="button" className="gear-person-form-switch" onClick={onChange}>{locale === "zh" ? "更换造型" : "Change form"}</button>
        </>} />
      {mode === "evidence" ? <GearDrifterEvidence spread={spread} recordNumber={recordNumber} onDossier={onDossier} /> : null}
      <div className="gear-drifter-variants" role="group" hidden={mode === "evidence"} aria-label={locale === "zh" ? "流浪者造型切换" : "Drifter outfit variants"}>
        {(["hood", "helmet"] as const).map((id) => <button key={id} type="button" aria-pressed={variant === id}
          onClick={() => {
            setVariant(id); setFocused(null); setHovered(null); setIndexOpen(false);
            drag.current = null; suppressClick.current = false;
          }}>{id === "hood" ? (locale === "zh" ? "兜帽" : "Hood") : (locale === "zh" ? "摩托头盔" : "Motorcycle helmet")}</button>)}
      </div>
      <GearStageBackdrop />
      <figure className="gear-body" hidden={mode === "evidence"}>
        <div ref={stage} className="gear-body-stage gear-drifter-stage" role="group" tabIndex={0}
          aria-label={locale === "zh" ? "流浪者视角，使用左右方向键切换" : "Drifter views, use left and right arrow keys to change angle"}
          data-view={view.id} data-focused={Boolean(focusPoint)} data-focus-region={focused ?? undefined}
          onKeyDown={(event) => {
            if (["ArrowLeft", "ArrowRight"].includes(event.key) && !focused) {
              event.preventDefault(); changeView(viewIndex + (event.key === "ArrowRight" ? 1 : -1));
            }
          }}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            suppressClick.current = false;
            if (focused) return;
            drag.current = { x: event.clientX, y: event.clientY, view: viewIndex, horizontal: false };
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            if (!start || focused) return;
            const dx = event.clientX - start.x, dy = event.clientY - start.y;
            if (!start.horizontal && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
            if (!start.horizontal) {
              if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
              start.horizontal = true; suppressClick.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
            }
            const threshold = Math.max(38, Math.min(64, event.currentTarget.clientWidth * 0.12));
            changeView(start.view - (Math.abs(dx) >= threshold ? Math.sign(dx) : 0));
          }}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
          onLostPointerCapture={() => { drag.current = null; }}
          onClickCapture={(event) => {
            if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; }
          }}
          onClick={(event) => {
            if (focused && !(event.target as Element).closest("[data-equipment], button")) resetFocus();
          }}>
          <GearOrbitRing layer="back" {...orbit} />
          <div className="gear-body-pan" style={{ transform: focusPoint ? `translate(${50 - focusPoint.x}%, ${50 - focusPoint.y}%)` : "translate(0, 0)" }}>
            <div className="gear-body-zoom" style={{ transformOrigin: focusPoint ? `${focusPoint.x}% ${focusPoint.y}%` : "50% 50%" }}>
              <svg className="gear-drifter-sheet" viewBox={`${view.centerX - turntable.canvasWidth / 2} 0 ${turntable.canvasWidth} ${turntable.height}`}
                role="group" aria-label={`${locale === "zh" ? "流浪者" : "The Drifter"} · ${view.name[locale]} · ${turntable.provenance[locale]}`}>
                <defs>
                  <clipPath id={`${prefix}-crop`}><rect x={view.crop[0]} y={0} width={view.crop[1] - view.crop[0]} height={turntable.height} /></clipPath>
                  {available.map((item) => {
                    const shape = view.regions[item.id];
                    return <g key={item.id}>
                      <clipPath id={`${prefix}-hit-${item.id}`}><path d={shape.path} fillRule="evenodd" clipRule="evenodd" /></clipPath>
                      <mask id={`${prefix}-${item.id}`} maskUnits="userSpaceOnUse" x={0} y={0}
                      width={turntable.width} height={turntable.height} style={{ maskType: "luminance" }}>
                      <path d={shape.path} fill="white" fillRule="evenodd" />
                      {item.id === headParent ? headCover.map((id) => <path key={id} d={view.regions[id].path} fill="white" fillRule="evenodd" />) : null}
                    </mask></g>;
                  })}
                </defs>
                <g clipPath={`url(#${prefix}-crop)`}>
                  <image className="gear-drifter-base" href={turntable.modelSrc} width={turntable.width} height={turntable.height} />
                  {available.map((item) => <image key={`hover-${item.id}`} className="gear-drifter-hover-layer" href={turntable.modelSrc}
                    width={turntable.width} height={turntable.height} mask={`url(#${prefix}-${item.id})`}
                    data-material={item.id} data-hovered={hovered === item.id && focused !== item.id} />)}
                  {available.map((item) => <image key={item.id} className="gear-drifter-color-layer" href={turntable.src}
                    width={turntable.width} height={turntable.height} mask={`url(#${prefix}-${item.id})`}
                    data-material={item.id} data-selected={focused === item.id} data-hovered={hovered === item.id} />)}
                  {Object.keys(view.regions).filter((id) => headFocused || !headDetails.includes(id))
                    .sort((a, b) => Number(headDetails.includes(a)) - Number(headDetails.includes(b))).map((id) => {
                    const item = regions.find((entry) => entry.id === id)!;
                    const shape = view.regions[id];
                    const path = shape.path;
                    return <g key={id} className="gear-outline" data-selected={focused === id} data-hovered={hovered === id}
                      onMouseEnter={() => setHovered(id)} onMouseLeave={() => setHovered(null)}>
                      {id === headParent ? headCover.map((detail) => <path key={detail} className="gear-outline-hit" d={view.regions[detail].path} fillRule="evenodd"
                        clipPath={`url(#${prefix}-hit-${detail})`} aria-hidden="true" data-equipment-halo={`drifter-${id}`} onClick={() => selectRegion(id)} />) : null}
                      <path className="gear-outline-hit" d={path} fillRule="evenodd" clipPath={`url(#${prefix}-hit-${id})`} role="button" tabIndex={0} aria-label={item.name[locale]}
                        aria-pressed={focused === id} data-equipment={`drifter-${id}`}
                        onClick={() => selectRegion(id)} onFocus={() => setHovered(id)} onBlur={() => setHovered(null)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); selectRegion(id); }
                        }}><title>{item.name[locale]}</title></path>
                      <path className="gear-outline-visible" d={path} vectorEffect="non-scaling-stroke" />
                    </g>;
                  })}
                </g>
              </svg>
            </div>
          </div>
          <GearOrbitRing layer="front" {...orbit} />
          {focused ? <button type="button" className="gear-focus-reset" onClick={resetFocus}>
            <Minimize2 size={14} aria-hidden="true" />{locale === "zh" ? "返回全景" : "Full view"}
          </button> : null}
        </div>
        <figcaption>
          {region ? <div className="gear-focus-card" role="region" aria-label={locale === "zh" ? "当前装备" : "Selected equipment"}>
            <strong aria-live="polite">{region.name[locale]}</strong>
            <button type="button" aria-haspopup="dialog" onClick={() => onDossier(`drifter-${region.id === "visor" ? "helmet" : region.id}`)}>{locale === "zh" ? "查看档案" : "View dossier"}<Expand size={13} aria-hidden="true" /></button>
          </div> : null}
          {/* The orbit ring at the feet turns the figure; the view name stays for screen readers only. */}
          <span className="sr-only" aria-live="polite">{view.name[locale]}</span>
        </figcaption>
      </figure>
      <GearStageFooter hint={<><Crosshair size={13} aria-hidden="true" />
        {mode === "evidence"
          ? (locale === "zh" ? "证物 10 件 · 点选证物查看四视角与档案" : "10 pieces of evidence · Select one for its four views and dossier")
          : (locale === "zh" ? "左右拖动切换视角 · 点击轮廓探索装备" : "Drag to rotate · Select an outline to explore")}</>}>
        <nav className="gear-index gear-drifter-index" hidden={mode === "evidence"} aria-label={locale === "zh" ? "流浪者部件" : "Drifter regions"} data-open={indexOpen}>
          <button type="button" className="gear-index-toggle" aria-expanded={indexOpen}
            aria-controls={`${prefix}-index`} onClick={() => setIndexOpen(!indexOpen)}>
            {locale === "zh" ? "装备目录" : "Equipment index"}
          </button>
          <div id={`${prefix}-index`} className="gear-drifter-index-items" hidden={!indexOpen}>
            {available.map((item) => <button key={item.id} type="button" aria-pressed={focused === item.id}
              onClick={() => selectRegion(item.id)}>{item.name[locale]}</button>)}
          </div>
        </nav>
        <button type="button" className="gear-person-compare" aria-haspopup="dialog" hidden={Boolean(focused)} onClick={onCompare}>{locale === "zh" ? "图片对照" : "Compare images"}</button>
        <button type="button" className="gear-form-dossier" aria-haspopup="dialog" hidden={Boolean(focused)} onClick={() => onDossier("drifter-kit")}>{locale === "zh" ? "查看档案" : "View dossier"}<Expand size={14} aria-hidden="true" /></button>
      </GearStageFooter>
    </section>
  );
}
