import { useEffect, useState } from "react";

// Which equipment records this browser has opened in the Batcave. Kept locally; no account involved.
const STORAGE_KEY = "sv_gear_viewed";
const CHANGE_EVENT = "sv-gear-viewed";

function readViewed(): Set<string> {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
    return new Set(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

// Remembered for this visit when storage is blocked.
let memory: Set<string> | null = null;

export function markGearViewed(id: string) {
  const viewed = memory ?? readViewed();
  if (viewed.has(id)) return;
  viewed.add(id);
  memory = viewed;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...viewed]));
  } catch {
    /* storage blocked: keep the in-memory copy */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Empty during server render and the first client paint, then the stored set. */
export function useGearViewed(): Set<string> {
  const [viewed, setViewed] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const sync = () => setViewed(new Set(memory ?? readViewed()));
    const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) { memory = null; sync(); } };
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return viewed;
}
