import { useEffect, useRef } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { isElementCommitted } from "@/lib/dom-hydrated";

/** Resolve anchors after lazy routes and controlled disclosures have rendered. */
export function HashTarget() {
  const router = useRouter();
  const restoringHistory = useRef(false);
  useEffect(() => router.history.subscribe(({ action }) => {
    restoringHistory.current = action.type === "BACK" || action.type === "FORWARD" || action.type === "GO";
  }), [router]);
  const { pathname, hash, status, hashScroll } = useRouterState({
    select: (state) => ({ pathname: state.location.pathname, hash: state.location.hash, status: state.status, hashScroll: state.location.state.__hashScrollIntoViewOptions }),
  });

  useEffect(() => {
    if (!hash || status !== "idle" || hashScroll === false) return;
    let frame = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let retries = 0;
    let completed = false;
    let highlighted: HTMLElement | null = null;
    let clearHighlight: ReturnType<typeof setTimeout> | undefined;

    const locate = () => {
      frame = 0;
      if (completed) return;
      const target = document.getElementById(hash);
      if (!target) return;
      if (!isElementCommitted(target)) {
        if (retries++ < 100) retryTimer = setTimeout(schedule, 50);
        return;
      }
      if (target.closest("[data-manual-hash-scroll]")) {
        completed = true;
        observer.disconnect();
        document.removeEventListener("transitionend", schedule, true);
        return;
      }
      const details = target.closest("details");
      if (details && !details.open) {
        details.open = true;
        return;
      }
      // Controlled disclosures update their content visibility after the toggle.
      const content = details?.querySelector(":scope > div");
      if (content && getComputedStyle(content).opacity !== "1") return;
      if (!target.getClientRects().length || target.getBoundingClientRect().height === 0) return;
      completed = true;
      observer.disconnect();
      document.removeEventListener("transitionend", schedule, true);
      // The router restores the reading position on history traversal.
      if (!restoringHistory.current) target.scrollIntoView({ block: "start", behavior: "auto" });
      target.classList.add("ring-2", "ring-blood");
      highlighted = target;
      clearHighlight = setTimeout(() => target.classList.remove("ring-2", "ring-blood"), 2500);
    };
    const schedule = () => {
      if (!completed && !frame) frame = requestAnimationFrame(locate);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "class", "style"] });
    document.addEventListener("transitionend", schedule, true);
    schedule();
    return () => {
      completed = true;
      observer.disconnect();
      document.removeEventListener("transitionend", schedule, true);
      cancelAnimationFrame(frame);
      clearTimeout(retryTimer);
      clearTimeout(clearHighlight);
      highlighted?.classList.remove("ring-2", "ring-blood");
    };
  }, [pathname, hash, status, hashScroll]);

  return null;
}
