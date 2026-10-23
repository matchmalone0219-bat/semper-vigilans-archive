// Section entrance (10-23, round 2 of the motion pass): content below the fold rises into place the first time it
// scrolls into view, once. Records (`.archive-record` on refined pages, or `data-reveal="rule"`) are filed: the rule
// above each is drawn left to right, then the entry rises beneath it. Other targets opt in with `data-reveal`.
//
// Nothing is hidden by the markup itself: this script hides only what is still below the viewport when it first
// sees it, so the first screen, pages without scripts and reduced motion all show everything at once. Looks are in
// scroll-reveal.css.
import { useEffect } from "react";
import "@/components/scroll-reveal.css";

const TARGETS = "main [data-reveal], main .archive-refined .archive-record, main.archive-refined .archive-record";
// An element counts as on screen once its top passes this share of the viewport's height.
const LINE = 0.92;
const STAGGER_MS = 60;
const MAX_STAGGER = 5;

export function ScrollReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const timers = new Set<number>();
    const observer = new IntersectionObserver((entries) => {
      // Entries arriving together (a row of cards) go in turn, top to bottom, left to right.
      const arriving = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
      arriving.forEach((entry, index) => {
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        const delay = Math.min(index, MAX_STAGGER) * STAGGER_MS;
        el.style.setProperty("--reveal-delay", `${delay}ms`);
        el.dataset.revealState = "in";
        // Settle afterwards, so a list that re-renders or reorders does not play the entrance again.
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          el.dataset.revealState = "done";
        }, delay + 900);
        timers.add(timer);
      });
    }, { rootMargin: `0px 0px -${Math.round((1 - LINE) * 100)}% 0px` });

    // Server-rendered route content is hydrated after this shell (routes load on their own), and React must find it
    // exactly as rendered: an element is left alone until React has taken it over (it then carries React's own
    // keys), and looked at again a moment later.
    const hydrated = (el: Element) => Object.keys(el).some((key) => key.startsWith("__reactFiber"));
    let retry = 0;
    let retries = 0;
    const scan = () => {
      const fold = window.innerHeight * LINE;
      let pending = false;
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (seen.has(el)) return;
        if (!hydrated(el)) {
          pending = true;
          return;
        }
        seen.add(el);
        if (el.closest('[role="dialog"]')) return;
        const box = el.getBoundingClientRect();
        // On screen, above it, or not laid out (closed details, hidden tab): leave it as it is.
        if (box.height === 0 || box.top < fold) return;
        el.dataset.revealState = "wait";
        observer.observe(el);
      });
      window.clearTimeout(retry);
      if (!pending) retries = 0;
      else if (retries++ < 100) retry = window.setTimeout(scan, 100);
    };

    // Routes and lists render after this mounts; look again whenever the page changes.
    let frame = 0;
    const mutations = new MutationObserver(() => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        scan();
      });
    });
    scan();
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(retry);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return null;
}
