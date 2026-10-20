// The two related records below the Batcave. Each gets one gesture of its own instead of the stage frame:
// the Corvette is photographed by the press at City Hall (shutter, flash, three frames on a contact strip),
// the Bat-Signal is a 3D lamp whose lever strikes the light, with film stills of the beam on the clouds after it.
// "Open full record" still opens the archive dialog; #corvette and #signal keep opening it directly.
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Camera, Eye, EyeOff, Power } from "lucide-react";
import type { ArchiveGear, Bilingual } from "@/lib/gear-archive";
import { useI18n } from "@/lib/i18n";
import { CORVETTE_FRAMES, RELATED_COPY as COPY, SIGNAL_FRAMES, SIGNAL_POSTER } from "@/lib/gear-related-data";
import "./gear-related.css";

type PanelProps = { item: ArchiveGear; onRecord: (id: string) => void };

// Native lazy images may load far below the fold; these full-resolution plates wait until their panel is visible.
function useVisiblePanel() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return { ref, visible };
}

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

function FrameStrip({ frames, current, available, label, onPick, loadImages }: {
  frames: { src: string; thumb?: string; position?: string }[];
  current: number;
  available: (index: number) => boolean;
  label: string;
  onPick: (index: number) => void;
  loadImages: boolean;
}) {
  const { locale } = useText();
  return (
    <div className="gear-related-strip" role="group" aria-label={label}>
      {frames.map((entry, index) => (
        <button key={index} type="button" disabled={!available(index)} aria-pressed={current === index}
          aria-label={locale === "zh" ? `第 ${index + 1} 张` : `Frame ${index + 1}`} onClick={() => onPick(index)}>
          <img src={loadImages ? entry.thumb ?? entry.src : undefined} alt="" style={{ objectPosition: entry.position }} loading="lazy" />
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        </button>
      ))}
    </div>
  );
}

// Synthesised mechanical single-lens-reflex shutter and flash capacitor sound (zero external audio files).
function useShutterSound() {
  const ctx = useRef<AudioContext | null>(null);
  return useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const audio = ctx.current ?? new AudioCtx();
      ctx.current = audio;
      if (audio.state === "suspended") {
        void audio.resume();
      }
      const t = audio.currentTime;

      // 1. Initial mechanical shutter mirror flip / trigger click (sharp transient)
      const clickOsc = audio.createOscillator();
      clickOsc.type = "triangle";
      clickOsc.frequency.setValueAtTime(1400, t);
      clickOsc.frequency.exponentialRampToValueAtTime(120, t + 0.035);

      const clickGain = audio.createGain();
      clickGain.gain.setValueAtTime(0.35, t);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      clickOsc.connect(clickGain);
      clickGain.connect(audio.destination);
      clickOsc.start(t);
      clickOsc.stop(t + 0.04);

      // 2. Main mechanical curtain slap (burst of filtered noise)
      const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.08), audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = audio.createBufferSource();
      noise.buffer = buffer;

      const bandpass = audio.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(1600, t + 0.02);
      bandpass.Q.setValueAtTime(1.8, t + 0.02);

      const noiseGain = audio.createGain();
      noiseGain.gain.setValueAtTime(0.001, t);
      noiseGain.gain.setValueAtTime(0.4, t + 0.025);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

      noise.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(audio.destination);
      noise.start(t + 0.02);

      // 3. High-voltage flash capacitor pop / subtle whine
      const popOsc = audio.createOscillator();
      popOsc.type = "sine";
      popOsc.frequency.setValueAtTime(650, t + 0.015);
      popOsc.frequency.exponentialRampToValueAtTime(1900, t + 0.18);

      const popGain = audio.createGain();
      popGain.gain.setValueAtTime(0.001, t);
      popGain.gain.setValueAtTime(0.06, t + 0.02);
      popGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      popOsc.connect(popGain);
      popGain.connect(audio.destination);
      popOsc.start(t + 0.015);
      popOsc.stop(t + 0.22);
    } catch {
      // AudioContext unavailable or autoplay blocked
    }
  }, []);
}

function CorvetteViewfinder({ frame, total, text }: { frame: number; total: number; text: (v: Bilingual) => string }) {
  return (
    <div className="gear-corvette-viewfinder" aria-hidden="true" data-mode={frame >= 0 ? "captured" : "aiming"}>
      <span className="gear-vf-bracket gear-vf-tl" />
      <span className="gear-vf-bracket gear-vf-tr" />
      <span className="gear-vf-bracket gear-vf-bl" />
      <span className="gear-vf-bracket gear-vf-br" />

      <div className="gear-vf-crosshair">
        <span className="gear-vf-ring" />
        <span className="gear-vf-cross-h" />
        <span className="gear-vf-cross-v" />
      </div>

      <div className="gear-vf-bar gear-vf-top">
        <span className="gear-vf-tag">{text(COPY.corvette.viewfinder.pool)}</span>
        <span className="gear-vf-rec">
          <span className="gear-vf-rec-dot" />
          35MM NEG
        </span>
      </div>

      <div className="gear-vf-bar gear-vf-bottom">
        <span className="gear-vf-telemetry">{text(COPY.corvette.viewfinder.telemetry)}</span>
        <span className="gear-vf-exp">
          {frame >= 0 ? `EXP 0${frame + 1} / 0${total}` : `STANDBY`}
        </span>
      </div>
    </div>
  );
}

export function GearRelatedCorvette({ item, onRecord }: PanelProps) {
  const { text } = useText();
  const { ref, visible } = useVisiblePanel();
  const [frame, setFrame] = useState(-1);
  const [taken, setTaken] = useState<Set<number>>(() => new Set());
  const [flash, setFlash] = useState(0);
  const [showMarkers, setShowMarkers] = useState(true);
  const [activeSpot, setActiveSpot] = useState<number | null>(null);
  const playShutter = useShutterSound();

  const shown = CORVETTE_FRAMES[Math.max(frame, 0)]!;
  const fill = (copy: Bilingual, values: Record<string, number>) =>
    text(copy).replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));

  function shoot() {
    playShutter();
    const next = (frame + 1) % CORVETTE_FRAMES.length;
    setFrame(next);
    setTaken((set) => new Set(set).add(next));
    setFlash((n) => n + 1);
    setActiveSpot(null);
  }

  function pickFrame(index: number) {
    playShutter();
    setFrame(index);
    setActiveSpot(null);
  }

  return (
    <article ref={ref} className="gear-related-panel" data-related="corvette">
      <PanelHeading item={item} title={text(COPY.corvette.title)} />
      <div className="gear-related-stage gear-corvette-stage" data-shot={frame >= 0 ? "true" : "false"}>
        {CORVETTE_FRAMES.map((entry, index) => (
          <img key={index} src={visible && (index === Math.max(frame, 0) || taken.has(index)) ? entry.src : undefined} alt={index === Math.max(frame, 0) ? text(entry.caption) : ""}
            aria-hidden={index === Math.max(frame, 0) ? undefined : true}
            data-active={index === Math.max(frame, 0) ? "true" : "false"}
            style={{ objectPosition: entry.position }} loading="lazy" draggable={false} />
        ))}

        <CorvetteViewfinder frame={frame} total={CORVETTE_FRAMES.length} text={text} />

        {frame >= 0 ? (
          <ul className="gear-corvette-spots" key={frame} data-visible={showMarkers ? "true" : "false"}>
            {shown.hotspots.map((spot, i) => {
              const isOpen = activeSpot === i;
              return (
                <li key={spot.label.en} style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  data-side={spot.x > 55 ? "left" : "right"}
                  data-active={isOpen ? "true" : "false"}>
                  <button type="button" className="gear-corvette-pin"
                    aria-label={text(spot.label)}
                    aria-expanded={isOpen}
                    onClick={() => setActiveSpot((curr) => (curr === i ? null : i))}
                    onMouseEnter={() => setActiveSpot(i)}>
                    <span className="gear-corvette-pin-core" />
                    <span className="gear-corvette-pin-ring" />
                  </button>
                  <div className="gear-corvette-spot-card" role="tooltip">
                    <span>{text(spot.label)}</span>
                    {spot.detail ? <p>{text(spot.detail)}</p> : null}
                  </div>
                </li>
              );
            })}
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
        {frame >= 0 ? (
          <button type="button" className="gear-related-action gear-corvette-toggle-btn"
            onClick={() => setShowMarkers((m) => !m)}
            aria-pressed={!showMarkers}
            title={text(showMarkers ? COPY.corvette.cleanView : COPY.corvette.showMarkers)}>
            {showMarkers ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
            {text(showMarkers ? COPY.corvette.cleanView : COPY.corvette.showMarkers)}
          </button>
        ) : null}
        <FrameStrip frames={CORVETTE_FRAMES} current={frame} available={(index) => taken.has(index)}
          label={text(COPY.corvette.frames)} onPick={pickFrame} loadImages={visible} />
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
const PULL_BACK_MS = 2000;

export function GearRelatedSignal({ item, onRecord }: PanelProps) {
  const { text } = useText();
  const { ref, visible } = useVisiblePanel();
  const [lit, setLit] = useState(false);
  const litRef = useRef(lit);
  litRef.current = lit;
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
    const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setNear(true); });
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);
  function pick(index: number, fromLitTrigger = false) {
    window.clearTimeout(timer.current);
    const pull = index === 2 && (frame === 0 || fromLitTrigger) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPulling(pull);
    setFrame(index);
    if (pull) timer.current = window.setTimeout(() => setPulling(false), PULL_BACK_MS);
  }
  function toggle() {
    window.clearTimeout(timer.current);
    setPulling(false);
    setNear(true);
    setStruck(true);
    const nextLit = !litRef.current;
    setLit(nextLit);
    if (!nextLit) {
      setFrame(0);
    } else {
      setFrame(0);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Allow the viewer to register the mechanical strike and fully ignited 3D beam before smoothly pulling back to the sky
      timer.current = window.setTimeout(() => {
        pick(2, true);
      }, reduced ? 400 : 2200);
    }
  }
  const caption = frame === 0 ? text(lit ? COPY.signal.litCaption : COPY.signal.offCaption) : text(shown.caption);
  return (
    <article ref={ref} className="gear-related-panel" data-related="signal">
      <PanelHeading item={item} title={text(COPY.signal.title)} />
      <div ref={stage} className="gear-related-stage gear-signal-stage" data-lit={lit ? "true" : "false"}
        data-frame={frame} data-pulling={pulling ? "true" : "false"} data-model={modelReady ? "ready" : "loading"}>
        <div className="gear-signal-model" data-active={frame === 0 ? "true" : "false"} aria-hidden={frame === 0 ? undefined : true}>
          <img className="gear-signal-poster" src={visible ? SIGNAL_POSTER : undefined} alt="" draggable={false} />
          {near ? (
            <Suspense fallback={null}>
              <SignalLamp lit={lit} onToggle={toggle} onReady={() => setModelReady(true)}
                label={`${text(COPY.signal.modelLabel)} · ${text(lit ? COPY.signal.litCaption : COPY.signal.offCaption)}`} />
            </Suspense>
          ) : null}
        </div>
        {SIGNAL_FRAMES.map((entry, index) => index === 0 ? null : (
          <img key={entry.src} src={visible && index === frame ? entry.src : undefined} alt={index === frame ? text(entry.caption) : ""}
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
          label={text(COPY.signal.frames)} onPick={pick} loadImages={visible} />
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
