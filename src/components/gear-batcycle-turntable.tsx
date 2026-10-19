import { useEffect, useRef, useState } from "react";
import { Crosshair, Minus, Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { GearStageBackdrop, GearStageBar, GearStageFooter } from "./gear-stage-frame";
import { GearOrbitRing } from "./gear-orbit-ring";
import {
  BATCYCLE_COPY,
  DRIFTER_BIKE_COPY,
  DRIFTER_BIKE_MEDIA,
  BATCYCLE_MEDIA,
  BATCYCLE_VIEWS as VIEWS,
  MOTORCYCLE_HEADINGS,
  MOTORCYCLE_ORBITS,
} from "@/lib/gear-batcycle-data";
import "./gear-batmobile.css";

export function GearBatcycleTurntable({
  onBack,
  backLabel,
  onChange,
  onDossier,
  dialogOpen,
  motorcycle = "batcycle",
}: {
  onBack: () => void;
  backLabel?: string;
  onChange: () => void;
  onDossier: () => void;
  dialogOpen: boolean;
  motorcycle?: "batcycle" | "drifter";
}) {
  const { locale } = useI18n();
  const isDrifter = motorcycle === "drifter";
  const COPY = isDrifter ? DRIFTER_BIKE_COPY : BATCYCLE_COPY;
  const media = isDrifter ? DRIFTER_BIKE_MEDIA : BATCYCLE_MEDIA;
  const root = useRef<HTMLElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    view: number;
    horizontal: boolean;
  } | null>(null);
  const [index, setIndex] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [colour, setColour] = useState(true);
  const mode = colour ? "color" : "clay";
  const [failed, setFailed] = useState(false);
  const view = VIEWS[index];
  const file = (id: string) =>
    `${media}/${id}-${mode}.webp`;
  const orbit = {
    ...MOTORCYCLE_ORBITS[motorcycle], headings: MOTORCYCLE_HEADINGS, index, onTurn: move, names: VIEWS.map((item) => item.name[locale]),
    labels: { group: locale === "zh" ? "机车视角" : "Motorcycle views", previous: COPY.previous[locale], next: COPY.next[locale] },
    hidden: zoom > 1,
  };
  function move(next: number) {
    setIndex(((next % VIEWS.length) + VIEWS.length) % VIEWS.length);
    setFailed(false);
  }
  function reset() {
    setZoom(1);
    move(1);
  }
  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    for (const delta of [-1, 1]) {
      const image = new Image();
      image.src = `${media}/${VIEWS[(index + delta + VIEWS.length) % VIEWS.length].id}-${mode}.webp`;
    }
  }, [index, media, mode]);
  return (
    <section
      ref={root}
      className={`gear-batmobile gear-batcycle${isDrifter ? " gear-drifter-bike" : ""}`}
      tabIndex={-1}
      data-form-view={motorcycle}
      data-view={view.id}
      aria-label={COPY.title[locale]}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !dialogOpen) {
          event.preventDefault();
          event.stopPropagation();
          onBack();
        }
      }}
    >
      <GearStageBackdrop />
      <GearStageBar
        onBack={onBack}
        backLabel={backLabel}
        title={COPY.title[locale]}
        subtitle={(failed ? COPY.reference : COPY.provenance)[locale]}
        action={<button type="button" className="gear-person-form-switch" onClick={onChange}>{COPY.change[locale]}</button>}
      />
      <div
        className="gear-batmobile-stage"
        tabIndex={0}
        role="group"
        aria-label={`${view.name[locale]} · ${COPY.hint[locale]}`}
        onKeyDown={(event) => {
          if (
            !["ArrowLeft", "ArrowRight", "Home"].includes(event.key) ||
            dialogOpen
          )
            return;
          event.preventDefault();
          if (event.key === "Home") reset();
          else move(index + (event.key === "ArrowRight" ? 1 : -1));
        }}
        onPointerDown={(event) => {
          if (event.isPrimary && event.button === 0)
            drag.current = {
              x: event.clientX,
              y: event.clientY,
              view: index,
              horizontal: false,
            };
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          const dx = event.clientX - start.x,
            dy = event.clientY - start.y;
          if (
            !start.horizontal &&
            Math.abs(dy) > 12 &&
            Math.abs(dy) > Math.abs(dx)
          ) {
            drag.current = null;
            return;
          }
          if (!start.horizontal) {
            if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
            start.horizontal = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          // The front follows the finger along the near side of the ring, as on the Batmobile.
          move(
            start.view +
              Math.trunc(
                dx / Math.max(44, event.currentTarget.clientWidth * 0.12),
              ),
          );
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div
          className="gear-batmobile-zoom"
          style={{ transform: `scale(${zoom})`, transformOrigin: "50% 55%" }}
        >
          {!failed ? <GearOrbitRing layer="back" {...orbit} /> : null}
          <img
            src={failed ? (isDrifter ? "/media/gear-archive/drifter-a.jpg" : "/media/gear-archive/batcycle-a.jpg") : file(view.id)}
            width={1600}
            height={1000}
            draggable={false}
            alt={`${COPY.title[locale]} · ${view.name[locale]} · ${(failed ? COPY.reference : COPY.provenance)[locale]}`}
            onError={() => setFailed(true)}
          />
          {!failed ? <GearOrbitRing layer="front" {...orbit} /> : null}
        </div>
      </div>
      <div
        className="gear-batmobile-views"
        style={{ flexWrap: "wrap" }}
        role="group"
        aria-label={locale === "zh" ? "视图工具" : "View tools"}
      >
        {/* The orbit ring on the stage turns the bike; the view name stays for screen readers only. */}
        <span className="sr-only" aria-live="polite">{view.name[locale]}</span>
        <button type="button" aria-label={COPY.reset[locale]} onClick={reset}>
          <Crosshair size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={zoom <= 1}
          aria-label={COPY.zoomOut[locale]}
          onClick={() => setZoom((value) => Math.max(1, value - 0.2))}
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={zoom >= 1.8}
          aria-label={COPY.zoomIn[locale]}
          onClick={() => setZoom((value) => Math.min(1.8, value + 0.2))}
        >
          <Plus size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-pressed={colour}
          style={{ width: "auto", padding: "0 10px" }}
          onClick={() => {
            setColour(!colour);
            setFailed(false);
          }}
        >
          {(colour ? COPY.clay : COPY.material)[locale]}
        </button>
      </div>
      <GearStageFooter hint={COPY.hint[locale]}>
        <button type="button" className="gear-form-dossier" aria-haspopup="dialog" onClick={onDossier}>
          {COPY.archive[locale]}
        </button>
      </GearStageFooter>
    </section>
  );
}
