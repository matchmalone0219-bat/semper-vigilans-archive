import { useEffect, useState } from "react";
import { FILM } from "@/data/film";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n";

type Remain = { days: number; hours: number; minutes: number; seconds: number };

const RELEASE = new Date(FILM.releaseIso).getTime();

function compute(): Remain {
  const diff = Math.max(0, RELEASE - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { days, hours, minutes, seconds };
}

export function Countdown({ className }: { className?: string }) {
  const [remain, setRemain] = useState<Remain | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    setRemain(compute());
    const id = window.setInterval(() => setRemain(compute()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const value = remain ?? { days: 0, hours: 0, minutes: 0, seconds: 0 };

  const units: { key: keyof Remain; label: string }[] = [
    { key: "days", label: t.home.countdown.days },
    { key: "hours", label: t.home.countdown.hours },
    { key: "minutes", label: t.home.countdown.minutes },
    { key: "seconds", label: t.home.countdown.seconds },
  ];

  // A set timecode: one line of figures, no boxes; the seconds run in red.
  return (
    <div className={cn("w-fit", className)} role="timer" aria-label={t.home.countdownLabel}>
      <p className="text-xs tracking-[0.2em] text-fg/70 uppercase">{t.home.countdownLabel}</p>
      <div className="mt-3 flex items-start gap-1.5 sm:gap-2.5" aria-hidden="true">
        {units.map((unit, index) => {
          const digits = String(value[unit.key]).padStart(2, "0");
          return (
            <div key={unit.key} className="flex items-start gap-1.5 sm:gap-2.5">
              {index ? <span className="tc-colon font-display text-4xl font-semibold leading-none text-fg/25 sm:text-6xl">:</span> : null}
              <div className="flex flex-col">
                <span
                  className={cn(
                    "inline-block overflow-hidden font-display text-5xl font-extrabold tabular-nums leading-none sm:text-7xl",
                    unit.key === "seconds" ? "text-blood-text" : "text-fg",
                  )}
                >
                  <span key={remain ? digits : "init"} className={remain ? "tc-digit" : "inline-block"}>
                    {digits}
                  </span>
                </span>
                <span className="mt-2 text-[10px] tracking-[0.28em] text-muted uppercase">{unit.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
