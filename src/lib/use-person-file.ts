// The person paper file opened over a page (10-23): #file-<id> in the address opens it, so it can be linked to and
// the browser's Back steps from one file to the one before. Used by the roster (filing cabinet) and the
// relationship map pages.
import { useEffect, useState } from "react";
import { PEOPLE } from "@/lib/people";

export function usePersonFile() {
  const [openId, setOpenId] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(window.location.hash.replace(/^#file-/, ""));
      setOpenId(window.location.hash.startsWith("#file-") && PEOPLE.some((p) => p.id === id) ? id : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const openFile = (id: string) => {
    window.history.pushState(null, "", `#file-${id}`);
    setOpenId(id);
  };
  const closeFile = () => {
    if (window.location.hash.startsWith("#file-")) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setOpenId(null);
  };
  const openPerson = openId ? (PEOPLE.find((p) => p.id === openId) ?? null) : null;
  return { openPerson, openFile, closeFile };
}

// Catalogue number printed on each person file tab.
export const FILE_NUMBERS = new Map(PEOPLE.map((p, index) => [p.id, `SV-PE-${String(index + 1).padStart(3, "0")}`]));
