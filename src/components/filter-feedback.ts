import { useCallback, useLayoutEffect, useRef } from "react";
import "./exploration-feedback.css";

// Animate the committed results without remounting records or delaying filtering.
export function useFilterFeedback(selection: string) {
  const previous = useRef(selection);
  const status = useRef<HTMLElement | null>(null);
  const results = useRef<HTMLElement | null>(null);
  const motions = useRef<Animation[]>([]);
  const statusRef = useCallback((element: HTMLElement | null) => { status.current = element; }, []);
  const resultsRef = useCallback((element: HTMLElement | null) => { results.current = element; }, []);
  useLayoutEffect(() => {
    if (selection === previous.current) return;
    previous.current = selection;
    motions.current.forEach(animation => animation.cancel());
    motions.current = [];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (status.current) motions.current.push(status.current.animate([
      { color: "var(--color-fg)" }, { color: getComputedStyle(status.current).color },
    ], { duration: 240, easing: "ease-out" }));
    if (results.current) {
      motions.current.push(results.current.animate([
        { opacity: 0.65, transform: "translateY(4px)" }, { opacity: 1, transform: "none" },
      ], { duration: 170, easing: "ease-out" }));
      const items = [...results.current.querySelectorAll<HTMLElement>(":scope > li, :scope > article, :scope > section, :scope > div .archive-record, :scope > .archive-record")].slice(0, 6);
      items.forEach((item, index) => {
        motions.current.push(item.animate([
          { opacity: 0.4, transform: "translateY(7px)" },
          { opacity: 1, transform: "none" },
        ], {
          duration: 210,
          delay: index * 22,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        }));
      });
    }
    return () => { motions.current.forEach(animation => animation.cancel()); };
  }, [selection]);
  return { statusRef, resultsRef };
}
