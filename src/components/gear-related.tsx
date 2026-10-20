// The two related records below the Batcave. Each gets one gesture of its own instead of the stage frame:
// the Corvette is photographed by the press at City Hall (shutter, flash, three frames on a contact strip),
// the Bat-Signal is a 3D lamp whose lever strikes the light, with film stills of the beam on the clouds after it.
// "Open full record" still opens the archive dialog; #corvette and #signal keep opening it directly.
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Camera, Power } from "lucide-react";
import type { ArchiveGear, Bilingual } from "@/lib/gear-archive";
import { useI18n } from "@/lib/i18n";
import { CORVETTE_FRAMES, RELATED_COPY as COPY, SIGNAL_FRAMES, SIGNAL_POSTER } from "@/lib/gear-related-data";
import "./gear-related.css";

type PanelProps = { item: ArchiveGear; onRecord: (id: string) => void };

function useText() {
  const { locale } = useI18n();
  return { locale, text: (value: Bilingual) => value[locale] };
}

function PanelHeading({ item, title }: { item: ArchiveGear; title: string }) {
  const { text } = useText();
  return (
    <header className="gear-related-head">
      <p className="gear-eyebrow">{text(item.category)} · {title}</p>
      <h3>{text(item.name)}</h3>
    </header>
  );
}

function RecordButton({ item, onRecord }: PanelProps) {
  const { locale, text } = useText();
  return (
    <button type="button" className="gear-related-record" aria-haspopup="dialog"
      aria-label={`${text(COPY.openRecord)}${locale === "zh" ? "：" : ": "}${text(item.name)}`} onClick={() => onRecord(item.id)}>
      {text(COPY.openRecord)}
    </button>
  );
}

function FrameStrip({ frames, current, available, label, onPick }: {
  frames: { src: string; thumb?: string; position?: string }[];
  current: number;
  available: (index: number) => boolean;
  label: string;
  onPick: (index: number) => void;
}) {
  const { locale } = useText();
  return (
    <div className="gear-related-strip" role="group" aria-label={label}>
      {frames.map((entry, index) => (
        <button key={index} type="button" disabled={!available(index)} aria-pressed={current === index}
          aria-label={locale === "zh" ? `第 ${index + 1} 张` : `Frame ${index + 1}`} onClick={() => onPick(index)}>
          <img src={entry.thumb ?? entry.src} alt="" style={{ objectPosition: entry.position }} loading="lazy" />
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        </button>
      ))}
    </div>
  );
}

export function GearRelatedCorvette({ item, onRecord }: PanelProps) {
  const { text } = useText();
  const [frame, setFrame] = useState(-1);
  const [taken, setTaken] = useState<Set<number>>(() => new Set());
  const [flash, setFlash] = useState(0);
  const shown = CORVETTE_FRAMES[Math.max(frame, 0)]!;
  const fill = (copy: Bilingual, values: Record<string, number>) =>
    text(copy).replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));
  function shoot() {
    const next = (frame + 1) % CORVETTE_FRAMES.length;
    setFrame(next);
    setTaken((set) => new Set(set).add(next));
    setFlash((n) => n + 1);
  }
  return (
    <article className="gear-related-panel" data-related="corvette">
      <PanelHeading item={item} title={text(COPY.corvette.title)} />
      <div className="gear-related-stage gear-corvette-stage" data-shot={frame >= 0 ? "true" : "false"}>
        {CORVETTE_FRAMES.map((entry, index) => (
          <img key={index} src={entry.src} alt={index === Math.max(frame, 0) ? text(entry.caption) : ""}
            aria-hidden={index === Math.max(frame, 0) ? undefined : true}
            data-active={index === Math.max(frame, 0) ? "true" : "false"}
            style={{ objectPosition: entry.position }} loading="lazy" draggable={false} />
        ))}
        {frame >= 0 ? (
          <ul className="gear-corvette-spots" key={frame}>
            {shown.hotspots.map((spot) => (
              <li key={spot.label.en} style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                data-side={spot.x > 55 ? "left" : "right"}>
                <span>{text(spot.label)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="gear-related-overlay-hint">{text(COPY.corvette.hint)}</p>
        )}
        {flash ? <span className="gear-corvette-flash" key={flash} aria-hidden="true" /> : null}
        {shown.credit ? <span className="gear-related-credit">{text(shown.credit)}</span> : null}
      </div>
      <div className="gear-related-controls">
        <button type="button" className="gear-related-action" onClick={shoot}>
          <Camera size={15} aria-hidden="true" />
          {text(frame < 0 ? COPY.corvette.shutter : COPY.corvette.again)}
        </button>
        <FrameStrip frames={CORVETTE_FRAMES} current={frame} available={(index) => taken.has(index)}
          label={text(COPY.corvette.frames)} onPick={setFrame} />
      </div>
      <p className="gear-related-caption" aria-live="polite">
        {frame >= 0 ? text(shown.caption) : fill(COPY.corvette.taken, { n: 0, total: CORVETTE_FRAMES.length })}
      </p>
      <p className="gear-related-summary">{text(item.summary)}</p>
      <RecordButton item={item} onRecord={onRecord} />
    </article>
  );
}

// Frame 0 is the lamp itself in 3D (lazy-loaded once the panel nears the viewport): throw the lever or press the
// switch and the lens strikes behind the slats. Lit, "To the sky" pulls back to the beam on the clouds; the film
// stills (lamp face, night, dusk) stay on the strip, the sky frames unlocking once the lamp has been lit.
const SignalLamp = lazy(() => import("./gear-signal-lamp"));
const PULL_BACK_MS = 1300;

export function GearRelatedSignal({ item, onRecord }: PanelProps) {
  const { text } = useText();
  const [lit, setLit] = useState(false);
  const [struck, setStruck] = useState(false);
  const [frame, setFrame] = useState(0);
  const [pulling, setPulling] = useState(false);
  const [near, setNear] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const shown = SIGNAL_FRAMES[frame]!;
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    const el = stage.current;
    if (!el || near) return;
    // With Save-Data on, the 6 MB model waits for the reader to reach for the lamp (switch or a press on the stage).
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) {
      const want = () => setNear(true);
      el.addEventListener("pointerdown", want, { once: true });
      return () => el.removeEventListener("pointerdown", want);
    }
    const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setNear(true); }, { rootMargin: "400px 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);
  function toggle() {
    window.clearTimeout(timer.current); setPulling(false);
    setFrame(0);
    setNear(true);
    setLit((on) => !on);
    setStruck(true);
  }
  function pick(index: number) {
    window.clearTimeout(timer.current);
    const pull = index === 2 && frame === 0 && lit && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPulling(pull);
    setFrame(index);
    if (pull) timer.current = window.setTimeout(() => setPulling(false), PULL_BACK_MS);
  }
  const caption = frame === 0 ? text(lit ? COPY.signal.litCaption : COPY.signal.offCaption) : text(shown.caption);
  return (
    <article className="gear-related-panel" data-related="signal">
      <PanelHeading item={item} title={text(COPY.signal.title)} />
      <div ref={stage} className="gear-related-stage gear-signal-stage" data-lit={lit ? "true" : "false"}
        data-frame={frame} data-pulling={pulling ? "true" : "false"} data-model={modelReady ? "ready" : "loading"}>
        <div className="gear-signal-model" data-active={frame === 0 ? "true" : "false"} aria-hidden={frame === 0 ? undefined : true}>
          <img className="gear-signal-poster" src={SIGNAL_POSTER} alt="" draggable={false} />
          {near ? (
            <Suspense fallback={null}>
              <SignalLamp lit={lit} onToggle={toggle} onReady={() => setModelReady(true)}
                label={`${text(COPY.signal.modelLabel)} · ${text(lit ? COPY.signal.litCaption : COPY.signal.offCaption)}`} />
            </Suspense>
          ) : null}
        </div>
        {SIGNAL_FRAMES.map((entry, index) => index === 0 ? null : (
          <img key={entry.src} src={entry.src} alt={index === frame ? text(entry.caption) : ""}
            aria-hidden={index === frame ? undefined : true} data-frame={index}
            data-active={index === frame ? "true" : "false"} loading="lazy" draggable={false} />
        ))}
        {shown.credit ? <span className="gear-related-credit">{text(shown.credit)}</span> : null}
      </div>
      <div className="gear-related-controls">
        <button type="button" className="gear-related-action" aria-pressed={lit} onClick={toggle}>
          <Power size={15} aria-hidden="true" />
          {text(lit ? COPY.signal.off : COPY.signal.on)}
        </button>
        {lit && frame === 0 ? (
          <button type="button" className="gear-related-action" onClick={() => pick(2)}>{text(COPY.signal.toSky)}</button>
        ) : null}
        <FrameStrip frames={SIGNAL_FRAMES} current={frame} available={(index) => index < 2 || struck}
          label={text(COPY.signal.frames)} onPick={pick} />
      </div>
      <p className="gear-related-caption" aria-live="polite">
        {caption}
        {frame === 0 ? <span className="gear-related-caption-hint">{text(COPY.signal.dragHint)}</span> : null}
        {frame >= 2 ? <span className="gear-related-caption-hint">“{text(COPY.signal.quote)}”</span> : null}
      </p>
      <p className="gear-related-summary">{text(item.summary)}</p>
      <RecordButton item={item} onRecord={onRecord} />
    </article>
  );
}
