import { useEffect, useRef, useState } from "react";
import { Play, Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";

type MotifId = "batman-theme" | "catwoman" | "ave-maria";

type NoteEvent = {
  label: string;
  freq: number;
  start: number;
  dur: number;
  droneFreq?: number;
};

type MotifSpec = {
  id: MotifId;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  wave: OscillatorType;
  cutoff: number;
  attack: number;
  gain: number;
  totalSec: number;
  notes: readonly NoteEvent[];
};

const MOTIFS: readonly MotifSpec[] = [
  {
    id: "batman-theme",
    titleZh: "蝙蝠侠四音符主题",
    titleEn: "The Batman 4-Note Ostinato",
    subtitleZh: "B♭ → G 低沉下沉音型 · 低音铜管与重钢琴质感",
    subtitleEn: "B♭ → G descending ostinato · low brass & piano weight",
    wave: "sawtooth",
    cutoff: 420,
    attack: 0.04,
    gain: 0.16,
    totalSec: 4.8,
    notes: [
      { label: "B♭2", freq: 116.54, start: 0.0, dur: 0.55, droneFreq: 58.27 },
      { label: "B♭2", freq: 116.54, start: 0.65, dur: 0.55, droneFreq: 58.27 },
      { label: "B♭2", freq: 116.54, start: 1.3, dur: 0.45, droneFreq: 58.27 },
      { label: "G2", freq: 98.0, start: 1.85, dur: 1.05, droneFreq: 49.0 },
      { label: "B♭2", freq: 116.54, start: 3.1, dur: 0.5, droneFreq: 58.27 },
      { label: "G2", freq: 98.0, start: 3.7, dur: 1.0, droneFreq: 49.0 },
    ],
  },
  {
    id: "catwoman",
    titleZh: "猫女黑色电影主题",
    titleEn: "Catwoman Noir Motif",
    subtitleZh: "半音阶下行慢板弦乐 · 1970s 黑色电影语感",
    subtitleEn: "Chromatic slow strings · 1970s noir phrasing",
    wave: "triangle",
    cutoff: 1200,
    attack: 0.16,
    gain: 0.14,
    totalSec: 5.2,
    notes: [
      { label: "F4", freq: 349.23, start: 0.0, dur: 0.85, droneFreq: 110.0 },
      { label: "E4", freq: 329.63, start: 0.9, dur: 0.85, droneFreq: 110.0 },
      { label: "D4", freq: 293.66, start: 1.8, dur: 0.85, droneFreq: 98.0 },
      { label: "C♯4", freq: 277.18, start: 2.7, dur: 0.9, droneFreq: 98.0 },
      { label: "D4", freq: 293.66, start: 3.65, dur: 0.65, droneFreq: 87.31 },
      { label: "A3", freq: 220.0, start: 4.35, dur: 0.8, droneFreq: 87.31 },
    ],
  },
  {
    id: "ave-maria",
    titleZh: "《圣母颂》黑暗变奏",
    titleEn: "Ave Maria (Dark Variation)",
    subtitleZh: "清冷钢片琴高音线叠加暗低音持续弦乐",
    subtitleEn: "Cold celesta upper line over dark low string drone",
    wave: "sine",
    cutoff: 2200,
    attack: 0.02,
    gain: 0.13,
    totalSec: 5.0,
    notes: [
      { label: "B♭4", freq: 466.16, start: 0.0, dur: 0.95, droneFreq: 116.54 },
      { label: "A4", freq: 440.0, start: 1.0, dur: 0.55, droneFreq: 116.54 },
      { label: "B♭4", freq: 466.16, start: 1.6, dur: 0.65, droneFreq: 116.54 },
      { label: "D5", freq: 587.33, start: 2.35, dur: 0.95, droneFreq: 110.0 },
      { label: "C5", freq: 523.25, start: 3.4, dur: 1.4, droneFreq: 116.54 },
    ],
  },
];

export function CraftMotifPlayer({ isZh }: { isZh: boolean }) {
  const [playingId, setPlayingId] = useState<MotifId | null>(null);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const ctxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);

  function stopPlayback() {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    setPlayingId(null);
    setActiveStep(-1);
  }

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  function playMotif(motif: MotifSpec) {
    if (playingId === motif.id) {
      stopPlayback();
      return;
    }
    stopPlayback();

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ctxRef.current = ctx;
    const now = ctx.currentTime + 0.05;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, now);
    master.connect(ctx.destination);

    motif.notes.forEach((note, idx) => {
      const t0 = now + note.start;
      const t1 = t0 + note.dur;

      // Primary voice
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = motif.wave;
      osc.frequency.setValueAtTime(note.freq, t0);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(motif.cutoff, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(motif.gain, t0 + motif.attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.12);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t1 + 0.15);

      // Subtle low drone/sub layer
      if (note.droneFreq) {
        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = "triangle";
        sub.frequency.setValueAtTime(note.droneFreq, t0);
        subGain.gain.setValueAtTime(0.0001, t0);
        subGain.gain.linearRampToValueAtTime(motif.gain * 0.45, t0 + 0.08);
        subGain.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.16);
        sub.connect(subGain);
        subGain.connect(master);
        sub.start(t0);
        sub.stop(t1 + 0.18);
      }

      const stepTimer = window.setTimeout(() => {
        setActiveStep(idx);
      }, Math.round(note.start * 1000));
      timersRef.current.push(stepTimer);
    });

    setPlayingId(motif.id);
    setActiveStep(0);

    const endTimer = window.setTimeout(() => {
      stopPlayback();
    }, Math.round((motif.totalSec + 0.25) * 1000));
    timersRef.current.push(endTimer);
  }

  return (
    <div className="mt-8 border border-fg/15 bg-surface/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fg/10 pb-3">
        <div className="flex items-center gap-2">
          <Volume2 className="size-4 text-blood" aria-hidden="true" />
          <p className="font-display text-xs font-semibold tracking-[0.2em] text-fg uppercase">
            {isZh ? "三大原创主题 · 音型动机试听" : "Three Core Motifs · Interactive Pitch Study"}
          </p>
        </div>
        <p className="font-mono text-[11px] text-faint">
          {isZh ? "Web Audio 合成音型演示 · 点击发声" : "Synthesized motif study · click to audition"}
        </p>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {MOTIFS.map((motif) => {
          const isPlaying = playingId === motif.id;
          return (
            <div
              key={motif.id}
              className={cn(
                "flex flex-col justify-between border p-3.5 transition-colors",
                isPlaying
                  ? "border-blood/70 bg-blood/10"
                  : "border-fg/12 bg-bg/60 hover:border-fg/25",
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-sans text-sm font-black tracking-tight text-fg">
                      {isZh ? motif.titleZh : motif.titleEn}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {isZh ? motif.subtitleZh : motif.subtitleEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playMotif(motif)}
                    aria-pressed={isPlaying}
                    aria-label={
                      isPlaying
                        ? isZh
                          ? `停止 ${motif.titleZh}`
                          : `Stop ${motif.titleEn}`
                        : isZh
                          ? `试听 ${motif.titleZh}`
                          : `Play ${motif.titleEn}`
                    }
                    className={cn(
                      "inline-flex min-h-9 shrink-0 items-center gap-1.5 border px-2.5 font-mono text-[11px] font-semibold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
                      isPlaying
                        ? "border-blood bg-blood text-fg"
                        : "border-fg/25 bg-bg text-fg hover:border-blood hover:text-blood-text",
                    )}
                  >
                    {isPlaying ? <Square className="size-3" aria-hidden="true" /> : <Play className="size-3" aria-hidden="true" />}
                    <span>{isPlaying ? (isZh ? "停止" : "Stop") : isZh ? "试听" : "Play"}</span>
                  </button>
                </div>

                {/* Live note-step strip */}
                <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
                  {motif.notes.map((note, idx) => {
                    const lit = isPlaying && activeStep === idx;
                    return (
                      <span
                        key={`${note.label}-${idx}`}
                        className={cn(
                          "border px-1.5 py-0.5 font-mono text-[10px] tracking-wider transition-colors",
                          lit
                            ? "border-blood bg-blood text-fg font-bold"
                            : "border-fg/15 bg-surface/60 text-muted",
                        )}
                      >
                        {note.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 border-t border-fg/10 pt-2 text-right">
                <a
                  href={`#${motif.id}`}
                  className="font-mono text-[11px] text-faint underline-offset-4 hover:text-fg hover:underline"
                >
                  {isZh ? "阅读下方解析 ↓" : "Read analysis ↓"}
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
