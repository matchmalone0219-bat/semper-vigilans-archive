// "Handle the card" (10-22): a button on an unlocked riddle-card exhibit that opens the card in 3D, sealed in its
// envelope. Played like a game, with no buttons: turn the envelope over, click the glowing point on the flap, the
// card slides out; a glowing point on its edge opens and closes it; a double click on empty space puts everything
// back. One short hint under the scene says what to do next. The viewer is a modal on document.body (the exhibit
// prints are rotated, which would trap a fixed overlay); it is marked data-nested-modal so the case-folder drawer underneath leaves Esc and Tab to it. The 3D code and textures load
// only once the viewer opens; until then, and if WebGL or a texture fails, the exhibit photo stands in.
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Rotate3d, X } from "lucide-react";
import type { CaseCardModel } from "@/lib/case-cards";
import type { CardPhase, HotspotKind } from "./case-card-model";

const CaseCardModelView = lazy(() => import("./case-card-model"));

type Props = { model: CaseCardModel; name: string; poster: string; posterAlt: string; isEn: boolean };

export function CaseCardButton(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="cf-card-handle" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Rotate3d className="size-3.5" aria-hidden="true" />
        {props.isEn ? "Handle the card" : "查看实物"}
      </button>
      {open ? createPortal(<CaseCardDialog {...props} onClose={() => setOpen(false)} />, document.body) : null}
    </>
  );
}

function CaseCardDialog({ model, name, poster, posterAlt, isEn, onClose }: Props & { onClose: () => void }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [cardOpen, setCardOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  // The card starts sealed in its envelope: turn to the back and click the flap's glowing point to take it out.
  const [phase, setPhase] = useState<CardPhase>("sealed");
  const [hotspot, setHotspot] = useState<HotspotKind | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  // Modal behaviour, ahead of any drawer underneath: Esc closes, Tab stays inside, the page does not scroll,
  // focus returns to the button that opened it.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close.current();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const focusable = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.current.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.current.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    closeButton.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      root.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const ready = state === "ready";
  const reset = isEn ? " · Double-click empty space to reset" : " · 双击空白处复位";
  const hint = !ready || phase === "unsealing" ? ""
    : phase === "sealed"
      ? hotspot === "unseal" ? (isEn ? "Click the glowing point on the flap" : "点击封口的亮点，取出贺卡") : (isEn ? "Drag to turn the envelope over" : "拖动翻转信封，找到背面的封口")
      : (hotspot === "open" ? (isEn ? "Click the glowing point on the edge to open the card" : "点击边缘的亮点，翻开贺卡")
        : hotspot === "close" ? (isEn ? "Click the glowing point on the edge to close the card" : "点击边缘的亮点，合上贺卡")
        : (isEn ? "Drag to turn the card back round" : "拖动把贺卡转回正面")) + reset;
  const labels: Record<HotspotKind, string> = isEn
    ? { unseal: "Open the flap", open: "Open the card", close: "Close the card" }
    : { unseal: "打开封口", open: "翻开贺卡", close: "合上贺卡" };
  return (
    <div data-nested-modal="" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-0 sm:p-6"
      onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={panel} role="dialog" aria-modal="true" aria-label={name}
        className="flex h-full w-full max-w-4xl flex-col border-fg/20 bg-bg shadow-2xl sm:h-[min(88vh,760px)] sm:border">
        <header className="flex items-center justify-between gap-3 border-b border-fg/15 px-4 py-3">
          <div className="min-w-0">
            <p className="font-mono text-2xs font-semibold tracking-[0.2em] text-blood-text uppercase">{isEn ? "Exhibit · in hand" : "证物实物"}</p>
            <h2 className="truncate text-sm font-black">{name}</h2>
          </div>
          <button ref={closeButton} type="button" onClick={onClose} aria-label={isEn ? "Close (Esc)" : "关闭 (Esc)"}
            className="flex h-9 shrink-0 items-center gap-1.5 border border-fg/20 px-2.5 text-xs font-semibold text-muted hover:border-fg/50 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood">
            <X className="size-4" aria-hidden="true" />
            <span>{isEn ? "Close" : "关闭"}</span>
          </button>
        </header>
        <div className="relative min-h-0 flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_60%_35%,#2a2620_0%,#0b0c0e_70%)]" data-model={state}>
          <img src={poster} alt={ready ? "" : posterAlt} draggable={false}
            className={`absolute inset-0 size-full object-contain p-6 transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`} />
          {state !== "failed" ? (
            <Suspense fallback={null}>
              <CaseCardModelView model={model} open={cardOpen} turned={false} resetKey={resetKey} unsealKey={0}
                hotspotLabels={labels} onHotspotChange={setHotspot} onHotspot={(kind) => setCardOpen(kind === "open")}
                onReset={() => { setCardOpen(false); setResetKey((k) => k + 1); }}
                onReady={() => setState("ready")} onFail={() => setState("failed")} onPhase={setPhase} />
            </Suspense>
          ) : null}
        </div>
        <footer className="flex flex-col gap-1 border-t border-fg/15 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-h-5 text-xs text-muted" aria-live="polite">{hint}</p>
          <p className="text-2xs text-faint">{isEn ? model.source.en : model.source.zh}</p>
        </footer>
      </div>
    </div>
  );
}
