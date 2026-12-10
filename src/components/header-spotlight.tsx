import { useEffect } from "react";

const SPOTLIGHT_SELECTOR = "main:not(.crt-page) > header, [data-spotlight-stage]";

/**
 * Restrained desktop-only darkroom flashlight glow on the homepage hero and
 * inner-page headers. Uses delegated pointer tracking with rAF throttling so
 * it stays idle while scrolling or reading outside headers.
 */
export function HeaderSpotlight() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let activeEl: HTMLElement | null = null;
    let rafId = 0;
    let clientX = 0;
    let clientY = 0;

    const clearActive = () => {
      if (activeEl) {
        delete activeEl.dataset.spot;
        activeEl = null;
      }
    };

    const paint = () => {
      rafId = 0;
      if (!activeEl || !activeEl.isConnected) {
        clearActive();
        return;
      }
      const rect = activeEl.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        clearActive();
        return;
      }
      activeEl.style.setProperty("--spot-x", `${(clientX - rect.left).toFixed(1)}px`);
      activeEl.style.setProperty("--spot-y", `${(clientY - rect.top).toFixed(1)}px`);
      activeEl.dataset.spot = "on";
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(SPOTLIGHT_SELECTOR) : null;
      if (target !== activeEl) {
        clearActive();
        activeEl = target;
      }
      if (!activeEl) return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(paint);
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) clearActive();
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("blur", clearActive);
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", clearActive);
      if (rafId) window.cancelAnimationFrame(rafId);
      clearActive();
    };
  }, []);

  return null;
}
