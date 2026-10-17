import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export type CaveWheelItem = {
  id: string;
  label: string;
  code: string;
  sub: string;
  image?: string;
  unseen?: boolean;
};

// Selection wheel used as the Batcave catalogue: point, use arrow / number keys, or tap a sector.
// Committing hands the item back; the scene then flies to it and locks on.
export function GearCaveWheel({ items, hold, idle, locale, onCommit, onClose }: {
  items: CaveWheelItem[];
  /** Opened by holding Q: releasing Q commits the current sector. */
  hold: boolean;
  idle: ReactNode;
  locale: "zh" | "en";
  onCommit: (id: string) => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGSVGElement>(null);
  const [index, setIndex] = useState(-1);
  const [size, setSize] = useState({ R: 0, r: 0 });
  const n = items.length;
  const step = (Math.PI * 2) / n;
  const { R, r } = size;
  const selected = index >= 0 ? items[index] : null;

  useLayoutEffect(() => {
    const box = root.current?.parentElement?.getBoundingClientRect();
    if (!box) return;
    const outer = Math.max(120, Math.min(190, box.height / 2 - 16, box.width / 2 - 16));
    setSize({ R: outer, r: Math.round(outer * 0.43) });
    root.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    function key(event: KeyboardEvent) {
      const k = event.key;
      if (k === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); return; }
      if (k === "Tab") { event.preventDefault(); return; }
      if (k === "ArrowRight" || k === "ArrowDown") { event.preventDefault(); setIndex((i) => (Math.max(i, -1) + 1) % n); return; }
      if (k === "ArrowLeft" || k === "ArrowUp") { event.preventDefault(); setIndex((i) => ((i < 0 ? 0 : i) - 1 + n) % n); return; }
      if (/^[1-9]$/.test(k) && Number(k) <= n) { event.preventDefault(); setIndex(Number(k) - 1); return; }
      if ((k === "Enter" || k === " ") && index >= 0) { event.preventDefault(); onCommit(items[index].id); }
    }
    function release(event: KeyboardEvent) {
      if (!hold || event.key.toLowerCase() !== "q") return;
      if (index >= 0) onCommit(items[index].id); else onClose();
    }
    function point(event: PointerEvent) {
      const box = ring.current?.getBoundingClientRect();
      if (!box || event.pointerType === "touch") return;
      const dx = event.clientX - (box.left + box.width / 2), dy = event.clientY - (box.top + box.height / 2);
      if (Math.hypot(dx, dy) < r * 0.7) return;
      const angle = (Math.atan2(dy, dx) + Math.PI / 2 + step / 2 + Math.PI * 4) % (Math.PI * 2);
      setIndex(Math.floor(angle / step) % n);
    }
    window.addEventListener("keydown", key, true);
    window.addEventListener("keyup", release, true);
    window.addEventListener("pointermove", point);
    return () => {
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("keyup", release, true);
      window.removeEventListener("pointermove", point);
    };
  }, [hold, index, items, n, step, r, onCommit, onClose]);

  const sector = (i: number) => {
    const a0 = -Math.PI / 2 + i * step - step / 2 + 0.012, a1 = a0 + step - 0.024;
    const p = (radius: number, a: number) => `${(R + radius * Math.cos(a)).toFixed(2)} ${(R + radius * Math.sin(a)).toFixed(2)}`;
    const large = step > Math.PI ? 1 : 0;
    return `M${p(r, a0)} L${p(R, a0)} A${R} ${R} 0 ${large} 1 ${p(R, a1)} L${p(r, a1)} A${r} ${r} 0 ${large} 0 ${p(r, a0)} Z`;
  };

  return (
    <div className="gear-cave-wheel-scrim" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={root} className="gear-cave-wheel" role="listbox" tabIndex={-1}
        aria-label={locale === "zh" ? "装备目录轮盘" : "Equipment wheel"}
        aria-activedescendant={selected ? `cave-wheel-${selected.id}` : undefined}
        style={{ width: R * 2, height: R * 2 }}>
        {R ? (
          <>
            <svg ref={ring} width={R * 2} height={R * 2} viewBox={`0 0 ${R * 2} ${R * 2}`}>
              {items.map((item, i) => (
                <path key={item.id} id={`cave-wheel-${item.id}`} role="option" aria-selected={i === index}
                  aria-label={item.label}
                  aria-description={item.unseen ? (locale === "zh" ? "未调阅" : "Not yet opened") : undefined}
                  d={sector(i)} data-selected={i === index}
                  onPointerEnter={() => setIndex(i)} onClick={() => onCommit(item.id)} />
              ))}
            </svg>
            {items.map((item, i) => {
              const a = -Math.PI / 2 + i * step, mid = (R + r) / 2;
              return (
                <span key={item.id} className="gear-cave-wheel-label" data-selected={i === index} aria-hidden="true"
                  style={{ left: R + mid * Math.cos(a), top: R + mid * Math.sin(a), maxWidth: Math.min(96, (R - r) * 0.95) }}>
                  <b>{i + 1}{item.unseen ? <i /> : null}</b>
                  {item.label.length > 6 && locale === "zh" ? `${item.label.slice(0, 5)}…` : item.label}
                </span>
              );
            })}
            <button type="button" className="gear-cave-wheel-center" tabIndex={-1} style={{ width: r * 2 - 12, height: r * 2 - 12 }}
              aria-label={selected ? selected.label : locale === "zh" ? "关闭目录" : "Close"}
              onClick={() => (selected ? onCommit(selected.id) : onClose())}>
              {selected ? (
                <>
                  {selected.image ? <img src={selected.image} alt="" /> : null}
                  <span className="gear-cave-code">{selected.code}</span>
                  <strong>{selected.label}</strong>
                  <small>{selected.sub}</small>
                </>
              ) : idle}
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
