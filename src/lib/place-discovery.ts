import { useEffect, useState } from "react";
import { clampTrailStep } from "@/lib/riddler-trail";

// Progress on the Gotham map, kept in this browser only (no account), as the Batcave keeps gear-discovery:
// which map places have been opened, and how far along the Riddler trail the visitor has got.
const FOUND_KEY = "sv_places_found";
const TRAIL_KEY = "sv_riddler_trail";
const CHANGE_EVENT = "sv-places-progress";

type Progress = { found: Set<string>; trail: number };

function read(): Progress {
  try {
    const found = JSON.parse(localStorage.getItem(FOUND_KEY) ?? "[]") as unknown;
    const trail = Number(localStorage.getItem(TRAIL_KEY) ?? "0");
    return {
      found: new Set(Array.isArray(found) ? found.filter((id): id is string => typeof id === "string") : []),
      // Progress saved under an older, longer trail (or edited by hand) is kept inside the current one.
      trail: Number.isInteger(trail) ? clampTrailStep(trail) : 0,
    };
  } catch {
    return { found: new Set(), trail: 0 };
  }
}

// Remembered for this visit when storage is blocked.
let memory: Progress | null = null;

function save(next: Progress) {
  memory = next;
  try {
    localStorage.setItem(FOUND_KEY, JSON.stringify([...next.found]));
    localStorage.setItem(TRAIL_KEY, String(next.trail));
  } catch {
    /* storage blocked: keep the in-memory copy */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function markPlaceFound(id: string) {
  const current = memory ?? read();
  if (current.found.has(id)) return;
  save({ ...current, found: new Set([...current.found, id]) });
}

/** Records the furthest trail step reached (0-based); never moves backwards. */
export function reachTrailStep(index: number) {
  const current = memory ?? read();
  const next = clampTrailStep(index);
  if (next <= current.trail) return;
  save({ ...current, trail: next });
}

export function resetTrail() {
  save({ ...(memory ?? read()), trail: 0 });
}

/** Empty during server render and the first client paint, then the stored progress. */
export function usePlaceProgress(): Progress {
  const [progress, setProgress] = useState<Progress>(() => ({ found: new Set(), trail: 0 }));
  useEffect(() => {
    const sync = () => {
      const next = memory ?? read();
      setProgress({ found: new Set(next.found), trail: next.trail });
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === FOUND_KEY || event.key === TRAIL_KEY) { memory = null; sync(); }
    };
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return progress;
}
