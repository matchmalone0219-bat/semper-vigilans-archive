// Motorcycle bay: the Batcycle and the Drifter motorcycle side by side (or overlaid), turning together through the
// same eight views. Each bike opens its own turntable for a closer look; the inspection sheet lines up their records.
import { useEffect, useId, useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { ArchiveGear } from "@/lib/gear-archive";
import { GearStageBackdrop, GearStageBar, GearStageFooter } from "./gear-stage-frame";
import { GearOrbitRing } from "./gear-orbit-ring";
import {
  BATCYCLE_MEDIA,
  BATCYCLE_VIEWS as VIEWS,
  DRIFTER_BIKE_MEDIA,
  DRIFTER_OVERLAY_ALIGN,
  MOTORCYCLE_COMPARE_COPY as COPY,
  MOTORCYCLE_HEADINGS,
  MOTORCYCLE_ORBITS,
} from "@/lib/gear-batcycle-data";
import "./gear-batmobile.css";

type Bike = "batcycle" | "drifter";
const BIKES: Bike[] = ["batcycle", "drifter"];
const MEDIA: Record<Bike, string> = { batcycle: BATCYCLE_MEDIA, drifter: DRIFTER_BIKE_MEDIA };
const START_VIEW = 2; // left side: both silhouettes read best
// Moves the Drifter render so its tyre contacts sit on the Batcycle's (equal wheelbase), within the 8:5 overlay box.
function alignDrifter(view: string): React.CSSProperties | undefined {
  const align = DRIFTER_OVERLAY_ALIGN[view];
  if (!align) return undefined;
  return { transformOrigin: "0 0", transform: `translate(${align.x / 16}%, ${align.y / 10}%) scale(${align.scale})` };
}
const clip = (text: string) => (text.length > 64 ? `${text.slice(0, 62)}…` : text);

export function GearMotorcycleCompare({
  records,
  recordNumber,
  onBack,
  onInspect,
  onDossier,
  onCompare,
  dialogOpen,
}: {
  records: ArchiveGear[];
  recordNumber: (id: string) => string | undefined;
  onBack: () => void;
  onInspect: (bike: Bike) => void;
  onDossier: (bike: Bike) => void;
  onCompare: () => void;
  dialogOpen: boolean;
}) {
  const { locale } = useI18n();
  const root = useRef<HTMLElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const sheetButton = useRef<HTMLButtonElement>(null);
  const sheetId = useId();
  const [index, setIndex] = useState(START_VIEW);
  const [mode, setMode] = useState<"pair" | "overlay">("pair");
  const [split, setSplit] = useState(50);
  const [sheetOpen, setSheetOpen] = useState(false);
  const drag = useRef<{ x: number; y: number; view: number; horizontal: boolean } | null>(null);
  const view = VIEWS[index];
  const record = (bike: Bike) => records.find((item) => item.id === bike);
  const name = (bike: Bike) => record(bike)?.name[locale] ?? bike;
  const src = (bike: Bike, id: string = view.id) => `${MEDIA[bike]}/${id}-color.webp`;
  const move = (next: number) => setIndex(((next % VIEWS.length) + VIEWS.length) % VIEWS.length);
  // Both rings share the view: turning either one turns both bikes.
  const orbit = (bike: Bike) => ({
    ...MOTORCYCLE_ORBITS[bike], headings: MOTORCYCLE_HEADINGS, index, onTurn: move, names: VIEWS.map((item) => item.name[locale]),
    labels: { group: `${name(bike)} · ${COPY.views[locale]}`, previous: COPY.previous[locale], next: COPY.next[locale] },
  });

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    for (const delta of [-1, 1])
      for (const bike of BIKES) {
        const image = new Image();
        image.src = src(bike, VIEWS[(index + delta + VIEWS.length) % VIEWS.length].id);
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  function closeSheet() {
    setSheetOpen(false);
    requestAnimationFrame(() => sheetButton.current?.focus({ preventScroll: true }));
  }

  // Dragging anywhere on the stage turns both bikes; a mostly vertical drag is left to the page scroll.
  const turnHandlers = {
    onPointerDown: (event: React.PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button, [role=slider]")) return;
      drag.current = { x: event.clientX, y: event.clientY, view: index, horizontal: false };
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const start = drag.current;
      if (!start) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      if (!start.horizontal) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        start.horizontal = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      // The fronts follow the finger along the near side of their rings, as on the single-bike stage.
      move(start.view + Math.trunc(dx / Math.max(44, event.currentTarget.clientWidth * 0.08)));
    },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
    onLostPointerCapture: () => { drag.current = null; },
  };
  const rows: { key: keyof typeof COPY.rows; value: (bike: Bike) => React.ReactNode }[] = [
    { key: "code", value: (bike) => <span className="gear-moto-code">{recordNumber(bike)}</span> },
    { key: "category", value: (bike) => record(bike)?.category[locale] },
    { key: "summary", value: (bike) => record(bike)?.summary[locale] },
    { key: "film", value: (bike) => clip(record(bike)?.film[locale] ?? "") },
    { key: "design", value: (bike) => clip(record(bike)?.design[locale] ?? "") },
  ];

  return (
    <section
      ref={root}
      className="gear-batmobile gear-moto-compare"
      tabIndex={-1}
      data-form-view="compare"
      data-mode={mode}
      data-view={view.id}
      aria-label={COPY.title[locale]}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || dialogOpen) return;
        event.preventDefault();
        event.stopPropagation();
        if (sheetOpen) closeSheet();
        else onBack();
      }}
    >
      <GearStageBackdrop />
      <GearStageBar
        onBack={onBack}
        title={COPY.title[locale]}
        subtitle={COPY.subtitle[locale]}
        action={
          <div className="gear-moto-modes" role="group" aria-label={COPY.modes[locale]}>
            {(["pair", "overlay"] as const).map((item) => (
              <button key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)}>
                {COPY[item][locale]}
              </button>
            ))}
          </div>
        }
      />
      <div
        className="gear-batmobile-stage gear-moto-stage"
        tabIndex={0}
        role="group"
        aria-label={`${COPY[mode][locale]} · ${view.name[locale]} · ${COPY.hint[locale]}`}
        onKeyDown={(event) => {
          if (!["ArrowLeft", "ArrowRight", "Home"].includes(event.key) || dialogOpen) return;
          if ((event.target as Element).closest("[role=slider]")) return;
          event.preventDefault();
          if (event.key === "Home") move(START_VIEW);
          else move(index + (event.key === "ArrowRight" ? 1 : -1));
        }}
        {...turnHandlers}
      >
        {mode === "pair" ? (
          <div className="gear-moto-pair">
            {BIKES.map((bike) => (
              <figure key={bike} data-bike={bike}>
                <GearOrbitRing layer="back" {...orbit(bike)} />
                <img src={src(bike)} width={1600} height={1000} draggable={false} alt={`${name(bike)} · ${view.name[locale]}`} />
                <GearOrbitRing layer="front" {...orbit(bike)} />
                <figcaption>
                  <span className="gear-moto-code">{recordNumber(bike)}</span>
                  <span>{name(bike)}</span>
                  <button type="button" onClick={() => onInspect(bike)} aria-label={`${COPY.inspect[locale]} ${name(bike)}`}>
                    {COPY.inspect[locale]}
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div ref={overlay} className="gear-moto-overlay">
            {/* One ring for both: the Drifter's bike is aligned onto the Batcycle's tyre contacts. */}
            <GearOrbitRing layer="back" {...orbit("batcycle")} labels={{ ...orbit("batcycle").labels, group: COPY.views[locale] }} />
            <img src={src("drifter")} width={1600} height={1000} draggable={false} alt={`${name("drifter")} · ${view.name[locale]}`}
              style={alignDrifter(view.id)} />
            <img src={src("batcycle")} width={1600} height={1000} draggable={false} alt={`${name("batcycle")} · ${view.name[locale]}`}
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
            <GearOrbitRing layer="front" {...orbit("batcycle")} labels={{ ...orbit("batcycle").labels, group: COPY.views[locale] }} />
            <div
              className="gear-moto-split"
              role="slider"
              tabIndex={0}
              aria-label={COPY.divider[locale]}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(split)}
              style={{ left: `${split}%` }}
              onPointerDown={(event) => {
                event.stopPropagation();
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const box = overlay.current!.getBoundingClientRect();
                setSplit(Math.max(0, Math.min(100, ((event.clientX - box.left) / box.width) * 100)));
              }}
              onKeyDown={(event) => {
                const step = event.key === "ArrowLeft" ? -5 : event.key === "ArrowRight" ? 5 : 0;
                if (!step) return;
                event.preventDefault();
                setSplit((value) => Math.max(0, Math.min(100, value + step)));
              }}
            >
              <span aria-hidden="true" />
            </div>
            <span className="gear-moto-tag" data-side="left" aria-hidden="true">{name("batcycle")}</span>
            <span className="gear-moto-tag" data-side="right" aria-hidden="true">{name("drifter")}</span>
          </div>
        )}
      </div>
      {/* The rings on the stage turn both bikes; the view name stays for screen readers only. */}
      <span className="sr-only" aria-live="polite">{view.name[locale]}</span>
      {sheetOpen ? (
        <div id={sheetId} className="gear-moto-sheet" role="region" aria-label={COPY.sheet[locale]}>
          <button type="button" className="gear-moto-sheet-close" aria-label={COPY.closeSheet[locale]} onClick={closeSheet}>
            <X size={16} aria-hidden="true" />
          </button>
          <table>
            <caption>{COPY.sheet[locale]}</caption>
            <thead>
              <tr>
                <th scope="col">{COPY.item[locale]}</th>
                {BIKES.map((bike) => <th key={bike} scope="col">{name(bike)}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{COPY.rows[row.key][locale]}</th>
                  {BIKES.map((bike) => <td key={bike}>{row.value(bike)}</td>)}
                </tr>
              ))}
              <tr>
                <th scope="row">{COPY.rows.dossier[locale]}</th>
                {BIKES.map((bike) => (
                  <td key={bike}>
                    <button type="button" className="gear-moto-open" aria-haspopup="dialog" onClick={() => onDossier(bike)}
                      aria-label={`${COPY.open[locale]} · ${name(bike)}`}>
                      {COPY.open[locale]}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
      <GearStageFooter hint={mode === "overlay" ? COPY.overlayHint[locale] : COPY.hint[locale]}>
        <button type="button" className="gear-person-compare" aria-haspopup="dialog" onClick={onCompare}>
          {COPY.compare[locale]}
        </button>
        <button ref={sheetButton} type="button" className="gear-moto-sheet-toggle" aria-expanded={sheetOpen} aria-controls={sheetOpen ? sheetId : undefined}
          onClick={() => (sheetOpen ? closeSheet() : setSheetOpen(true))}>
          {COPY.sheet[locale]}
        </button>
      </GearStageFooter>
    </section>
  );
}
