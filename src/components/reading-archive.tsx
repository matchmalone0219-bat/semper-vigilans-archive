import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { Bookmark, BookOpen, ArrowRight, X } from "lucide-react";
import "./exploration-feedback.css";
import { ArchiveModal } from "@/components/archive-modal";
import { searchLinkProps } from "@/lib/search-state";
import { useI18n } from "@/lib/i18n";
import { READING_STORAGE_KEY, emptyReadingArchive, parseReadingArchive, readingLabel, validReadingHref, rememberReading, toggleSavedReading, type ReadingPosition } from "@/lib/reading-archive";

export function ReadingArchiveButton() {
  const { locale } = useI18n();
  const navigate = useNavigate();
  const router = useRouter();
  const location = useRouterState({ select: state => state.location });
  const status = useRouterState({ select: state => state.status });
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelMotion = useRef<Animation | null>(null);
  const closeTimer = useRef<number | null>(null);
  const closeRequested = useRef(false);
  const [tab, setTab] = useState<"saved" | "recent">("saved");
  const [, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [current, setCurrent] = useState<ReadingPosition | null>(null);
  const archive = useRef(emptyReadingArchive());
  const activeLocation = useRef(location);
  const pending = useRef<ReadingPosition | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const interacted = useRef(false);
  const zh = locale === "zh";
  const label = zh ? "我的档案" : "My archive";
  function motionAllowed() { return !window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function panelOffset() { return window.matchMedia("(min-width: 640px)").matches ? "translateX(36px)" : "translateY(18px)"; }
  function finishClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(false);
  }
  function closeArchive() {
    if (closeRequested.current) return;
    closeRequested.current = true;
    if (!motionAllowed() || !panelRef.current) { finishClose(); return; }
    setClosing(true);
    const style = getComputedStyle(panelRef.current);
    const from = { transform: style.transform, opacity: style.opacity };
    panelMotion.current?.cancel();
    panelMotion.current = panelRef.current.animate([from, { transform: panelOffset(), opacity: 0 }], { duration: 180, easing: "ease-in" });
    panelMotion.current.finished.then(finishClose).catch(() => {});
    closeTimer.current = window.setTimeout(finishClose, 220);
  }
  useEffect(() => () => {
    panelMotion.current?.cancel();
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);
  const persist = useCallback(() => {
    try {
      localStorage.setItem(READING_STORAGE_KEY, JSON.stringify({ version: 1, ...archive.current }));
      return true;
    } catch { return false; }
  }, []);
  const capture = useCallback((): ReadingPosition | null => {
    const route = activeLocation.current;
    const path = route.pathname;
    if (!validReadingHref(path) || pending.current || document.querySelector('[role="dialog"][aria-modal="true"], dialog[open]')) return null;
    const candidates = [...document.querySelectorAll<HTMLElement>("#site-main-content section[id], #site-main-content article[id], #site-main-content li[id]")]
      .filter(element => element.getClientRects().length && element.getBoundingClientRect().height > 0 && element.getBoundingClientRect().top <= 170)
      .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);
    const target = path === "/gear" ? undefined : candidates[0];
    const anchor = target?.id ?? "";
    const hash = path === "/gear" ? route.hash : anchor;
    const href = `${path}${route.searchStr}${hash ? `#${hash}` : ""}`;
    if (!validReadingHref(href)) return null;
    return { href, anchor, y: scrollY, offset: target ? 144 - target.getBoundingClientRect().top : 0, updated: Date.now() };
  }, []);
  const track = useCallback(() => {
    const position = capture();
    if (!position) return;
    const path = new URL(position.href, "https://archive.local").pathname;
    if (!interacted.current && archive.current.recent.some(entry => new URL(entry.href, "https://archive.local").pathname === path)) return;
    archive.current = rememberReading(archive.current, position);
    persist();
  }, [capture, persist]);
  useEffect(() => {
    archive.current = parseReadingArchive(localStorageSafeRead());
    const unsubscribe = router.subscribe("onBeforeLoad", event => {
      if (pending.current && event.toLocation.pathname !== new URL(pending.current.href, "https://archive.local").pathname) pending.current = null;
      track();
    });
    const onStorage = (event: StorageEvent) => {
      if (event.key === READING_STORAGE_KEY || event.key === null) {
        archive.current = parseReadingArchive(event.newValue);
        setRevision(value => value + 1);
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pagehide", track);
    return () => { unsubscribe(); window.removeEventListener("storage", onStorage); window.removeEventListener("pagehide", track); };
  }, [router, track]);
  useEffect(() => {
    if (status !== "idle") return;
    if (activeLocation.current.pathname !== location.pathname) interacted.current = false;
    activeLocation.current = location;
    let timer = window.setTimeout(track, 600);
    const onScroll = () => { clearTimeout(timer); timer = window.setTimeout(track, 600); };
    const onRead = (event: Event) => {
      if (document.querySelector('[role="dialog"][aria-modal="true"], dialog[open]')) return;
      if (event.type === "pointerdown" && !(event.target as HTMLElement)?.closest("#site-main-content")) return;
      if (event instanceof KeyboardEvent && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) return;
      interacted.current = true;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    for (const event of ["pointerdown", "wheel", "touchmove", "keydown"]) window.addEventListener(event, onRead, { passive: true });
    return () => {
      clearTimeout(timer); window.removeEventListener("scroll", onScroll);
      for (const event of ["pointerdown", "wheel", "touchmove", "keydown"]) window.removeEventListener(event, onRead);
    };
  }, [location, status, track]);
  useEffect(() => {
    const position = pending.current;
    if (!position || status !== "idle" || location.pathname !== new URL(position.href, "https://archive.local").pathname) return;
    let frame = 0, attempts = 0, done = false;
    function restore() {
      const target = position!.anchor ? document.getElementById(position!.anchor) : null;
      if (position!.anchor && (!target?.getClientRects().length || getComputedStyle(target).opacity === "0")) {
        if (++attempts < 180) frame = requestAnimationFrame(restore);
        else {
          window.scrollTo({ top: position!.y, behavior: "instant" });
          pending.current = null;
        }
        return;
      }
      // Let the ordinary deep-link resolver open disclosures before restoring the offset.
      if (++attempts < 3) { frame = requestAnimationFrame(restore); return; }
      window.scrollTo({ top: target ? scrollY + target.getBoundingClientRect().top - 144 + position!.offset : position!.y, behavior: "instant" });
      const focusTarget = target?.querySelector<HTMLElement>("h2,h3,h4,[data-timeline-event]") ?? target ?? document.querySelector<HTMLElement>("#site-main-content h1");
      if (focusTarget) {
        const previousTabIndex = focusTarget.getAttribute("tabindex");
        focusTarget.tabIndex = -1;
        focusTarget.focus({ preventScroll: true });
        if (motionAllowed()) focusTarget.animate([{ backgroundColor: "color-mix(in srgb, var(--color-blood) 18%, transparent)" }, { backgroundColor: getComputedStyle(focusTarget).backgroundColor }], { duration: 480, easing: "ease-out" });
        focusTarget.addEventListener("blur", () => {
          if (previousTabIndex === null) focusTarget.removeAttribute("tabindex");
          else focusTarget.setAttribute("tabindex", previousTabIndex);
        }, { once: true });
      }
      pending.current = null;
      done = true;
    }
    frame = requestAnimationFrame(restore);
    return () => { cancelAnimationFrame(frame); if (done) pending.current = null; };
  }, [location, status]);
  function openArchive() {
    closeRequested.current = false;
    setClosing(false);
    track();
    setCurrent(capture());
    setNotice("");
    setRevision(value => value + 1);
    setOpen(true);
  }
  function resume(position: ReadingPosition) {
    pending.current = position;
    setOpen(false);
    const url = new URL(position.href, "https://archive.local");
    void navigate({ ...searchLinkProps(`${url.pathname}${url.hash}`), search: Object.fromEntries(url.searchParams), hashScrollIntoView: true }).catch(() => { pending.current = null; });
  }
  const saved = current ? archive.current.saved.some(entry => entry.href === current.href) : false;
  const entries = archive.current[tab];
  return <>
    <button type="button" className="reading-archive-trigger" aria-label={label} title={label} aria-haspopup="dialog" aria-expanded={open} onClick={openArchive}><Bookmark size={18} aria-hidden="true" /></button>
    {open ? <ArchiveModal label={label} onClose={closeArchive}>
      <div ref={panelRef} data-closing={closing} onClickCapture={event => { if (closing) { event.preventDefault(); event.stopPropagation(); } }} onKeyDown={event => { if (closing && event.key !== "Tab") { event.preventDefault(); event.stopPropagation(); } }} className="reading-archive-dialog fixed inset-0 z-[110] flex flex-col bg-bg sm:inset-x-auto sm:right-0 sm:w-[min(520px,100vw)]">
        <header className="flex shrink-0 items-center justify-between border-b border-fg/15 px-5 py-3">
          <h2 ref={heading} tabIndex={-1} className="font-sans text-xl font-black outline-none">{label}</h2>
          <button type="button" data-modal-close className="reading-archive-control" aria-label={zh ? "关闭我的档案" : "Close my archive"} onClick={closeArchive}><X size={20} aria-hidden="true" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8">
          <p className="py-4 text-sm text-muted">{zh ? "收藏与阅读记录保存在此浏览器。" : "Saved items and reading history stay in this browser."}</p>
          {current ? <section className="border-y border-fg/15 py-4" aria-label={zh ? "当前位置" : "Current position"}>
            <p className="text-xs text-faint">{zh ? "当前位置" : "Current position"}</p>
            <h3 className="mt-2 font-bold">{readingLabel(current.href, locale).title}</h3>
            <button type="button" className="reading-save-button mt-2" aria-pressed={saved} onClick={() => {
              archive.current = toggleSavedReading(archive.current, current);
              const success = persist();
              setRevision(value => value + 1);
              setNotice(success ? (zh ? (saved ? "已取消收藏" : "已收藏当前位置") : (saved ? "Removed from saved items" : "Position saved")) : (zh ? "已记录本次会话；当前浏览器环境无法持久保存。" : "Recorded for this session; persistent storage is unavailable in this browser."));
            }}><Bookmark size={16} aria-hidden="true" fill={saved ? "currentColor" : "none"} />{zh ? (saved ? "取消收藏" : "收藏当前位置") : (saved ? "Unsave position" : "Save position")}</button>
          </section> : null}
          <div className="reading-archive-tabs my-5">
            <button type="button" aria-pressed={tab === "saved"} onClick={() => setTab("saved")}>{zh ? "已收藏" : "Saved"} <span>{archive.current.saved.length}</span></button>
            <button type="button" aria-pressed={tab === "recent"} onClick={() => setTab("recent")}><BookOpen size={16} aria-hidden="true" />{zh ? "继续阅读" : "Continue reading"} <span>{archive.current.recent.length}</span></button>
          </div>
          <p role="status" aria-live="polite" className="reading-archive-notice text-sm text-muted">{notice}</p>
          <div key={tab} className="reading-archive-entries">
          {entries.length ? <ul className="reading-archive-list mt-3">{entries.map(position => {
            const record = readingLabel(position.href, locale);
            const url = new URL(position.href, "https://archive.local");
            return <li key={position.href}>
              <Link {...searchLinkProps(`${url.pathname}${url.hash}`)} search={Object.fromEntries(url.searchParams)} onClick={event => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault(); resume(position);
              }} className="reading-archive-link">
                <span><strong className="block text-sm">{record.title}</strong><span className="mt-1 block text-xs text-faint">{record.page}{record.chapter ? (zh ? " · 已记住阅读位置" : " · Reading position saved") : ""}</span></span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              {tab === "saved" ? <button type="button" className="reading-archive-control" aria-label={zh ? `移除收藏：${record.title}` : `Remove saved item: ${record.title}`} onClick={event => {
                const row = event.currentTarget.closest("li");
                const next = row?.nextElementSibling?.querySelector<HTMLButtonElement>("button") ?? row?.previousElementSibling?.querySelector<HTMLButtonElement>("button");
                archive.current.saved = archive.current.saved.filter(entry => entry.href !== position.href);
                const success = persist(); setRevision(value => value + 1);
                setNotice(success ? (zh ? "已移除收藏" : "Saved item removed") : (zh ? "已记录本次会话；当前浏览器环境无法持久保存。" : "Recorded for this session; persistent storage is unavailable in this browser."));
                requestAnimationFrame(() => (next?.isConnected ? next : heading.current)?.focus({ preventScroll: true }));
              }}><X size={16} aria-hidden="true" /></button> : null}
            </li>;
          })}</ul> : <p className="py-8 text-sm leading-relaxed text-muted">{tab === "saved" ? (zh ? "浏览任意档案时，点击“收藏”可将该章节保存于此。" : "Save chapters or sections while browsing dossiers to revisit them here.") : (zh ? "浏览档案后，可以在这里接着读。" : "Browse a dossier, then return here to keep reading.")}</p>}
          </div>
          {tab === "recent" && entries.length ? <button type="button" className="reading-save-button mt-5" onClick={() => {
            archive.current.recent = []; const success = persist(); setRevision(value => value + 1);
            setNotice(success ? (zh ? "已清除阅读记录" : "Reading history cleared") : (zh ? "已记录本次会话；当前浏览器环境无法持久保存。" : "Recorded for this session; persistent storage is unavailable in this browser."));
            heading.current?.focus({ preventScroll: true });
          }}>{zh ? "清除阅读记录" : "Clear reading history"}</button> : null}
        </div>
      </div>
    </ArchiveModal> : null}
  </>;
}
function localStorageSafeRead() {
  try { return localStorage.getItem(READING_STORAGE_KEY); } catch { return null; }
}
