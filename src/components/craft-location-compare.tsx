import { useState } from "react";
import { cn } from "@/lib/cn";

export function CraftLocationCompare({
  realSrc,
  realAlt,
  filmSrc,
  filmAlt,
  placeName,
  isZh,
}: {
  realSrc: string;
  realAlt: string;
  filmSrc: string;
  filmAlt: string;
  placeName: string;
  isZh: boolean;
}) {
  const [split, setSplit] = useState(50);

  return (
    <div className="space-y-2">
      <div className="relative aspect-[16/9] w-full select-none overflow-hidden border border-fg/15 bg-elevated">
        {/* Base layer: Film / Gotham landmark */}
        <img
          src={filmSrc}
          alt={filmAlt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />

        {/* Top clipped layer: Real UK filming location */}
        <img
          src={realSrc}
          alt={realAlt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        />

        {/* Divider line & handle */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-px bg-fg/90 shadow-[0_0_8px_rgba(0,0,0,0.9)]"
          style={{ left: `${split}%` }}
          aria-hidden="true"
        >
          <span className="absolute top-1/2 left-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-fg/80 bg-bg/90 font-mono text-[10px] font-bold text-fg shadow-md">
            ↔
          </span>
        </div>

        {/* Corner labels */}
        <span className="pointer-events-none absolute top-2 left-2 z-10 border border-fg/20 bg-bg/85 px-2 py-0.5 font-mono text-[10px] tracking-wider text-fg uppercase">
          {isZh ? "现实取景" : "UK Location"}
        </span>
        <span className="pointer-events-none absolute top-2 right-2 z-10 border border-blood/60 bg-bg/85 px-2 py-0.5 font-mono text-[10px] tracking-wider text-blood-text uppercase">
          {isZh ? `成片 · ${placeName}` : `Film · ${placeName}`}
        </span>

        {/* Accessible full-frame drag slider */}
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label={
            isZh
              ? `拖动对比现实取景与影片场景：${placeName}`
              : `Drag to compare real location and film scene: ${placeName}`
          }
          className="absolute inset-0 z-20 size-full cursor-ew-resize opacity-0"
        />
      </div>

      {/* Quick preset buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <span className="text-faint">
          {isZh ? "左右拖动画面对比现实与成片" : "Drag across frame to compare"}
        </span>
        <div className="flex items-center gap-1.5">
          {(
            [
              { val: 100, zh: "看现实", en: "Real" },
              { val: 50, zh: "对半", en: "50 / 50" },
              { val: 0, zh: "看成片", en: "Film" },
            ] as const
          ).map((preset) => (
            <button
              key={preset.val}
              type="button"
              onClick={() => setSplit(preset.val)}
              aria-pressed={split === preset.val}
              className={cn(
                "border px-2 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
                split === preset.val
                  ? "border-blood bg-blood/15 font-semibold text-fg"
                  : "border-fg/15 bg-bg text-muted hover:border-fg/40 hover:text-fg",
              )}
            >
              {isZh ? preset.zh : preset.en}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
