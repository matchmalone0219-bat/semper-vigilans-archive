import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Crosshair } from "lucide-react";
import { GOTHAM } from "@/data/recap";
import { GOTHAM_ERAS_EN } from "@/lib/i18n/recap-en";
import { useI18n } from "@/lib/i18n";
import { getArchivePreview, type ArchivePreview } from "@/lib/archive-connections";
import { RecordLink } from "@/components/archive-explorer";
import { TIMELINE_EVENTS, localizeTimelineEvent, timelineEventFromHash, type TimelineEvent } from "@/lib/timeline-connections";

function EventSource({ event, className }: { event: TimelineEvent; className?: string }) {
  if (event.href) return <Link className={className} to={event.href} hash={event.hash}>{event.source}</Link>;
  if (event.recapId) return <a className={className} href={`#${event.recapId}`}>{event.source}</a>;
  return <span className={className}>{event.source}</span>;
}

function EventConnections({ event, onMove, onLocate, mobile, direction }: {
  event: TimelineEvent;
  onMove: (direction: number) => void;
  onLocate: () => void;
  mobile: boolean;
  direction: number;
}) {
  const { locale } = useI18n();
  const records = event.archives.map(key => getArchivePreview(key, locale)).filter((record): record is ArchivePreview => record !== null);
  const first = records[0];
  const index = TIMELINE_EVENTS.findIndex(item => item.id === event.id);
  const kindLabels = locale === "zh" ? { person: "人物", place: "地点", case: "案件", gear: "装备 · 2022" } : { person: "Character", place: "Location", case: "Case", gear: "Equipment · 2022" };
  return <section id={`timeline-panel-${mobile ? "mobile" : "desktop"}`} className="timeline-connections" aria-label={locale === "zh" ? "事件关联资料" : "Event connections"}>
    <div className="timeline-panel-controls">
      <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label={locale === "zh" ? "上一事件" : "Previous event"}><ArrowLeft size={16} aria-hidden="true" /></button>
      <button type="button" onClick={onLocate}><Crosshair size={16} aria-hidden="true" />{locale === "zh" ? "定位事件" : "Locate event"}</button>
      <button type="button" onClick={() => onMove(1)} disabled={index === TIMELINE_EVENTS.length - 1} aria-label={locale === "zh" ? "下一事件" : "Next event"}><ArrowRight size={16} aria-hidden="true" /></button>
    </div>
    <div key={event.id} className="timeline-panel-body" data-direction={direction}>
      <p className="text-xs text-blood">{event.when}</p>
      <h4 className="mt-2 font-sans text-xl font-black">{event.title}</h4>
      <p className="mt-3 text-sm text-muted">{locale === "zh" ? "所涉档案与作品资料" : "Connected dossiers and source material"}</p>
      {first ? <div className="timeline-primary mt-5"><RecordLink record={first}>
        {first.image ? <img src={first.image} alt="" loading="lazy" /> : null}
        <p className="mt-3 text-xs text-faint">{kindLabels[first.kind]}</p>
        <strong className="mt-1 block text-base">{first.title}</strong>
        <span className="mt-1 block text-sm text-muted">{first.subtitle}</span>
      </RecordLink></div> : null}
      <ul className="timeline-records mt-4">
        {records.slice(1).map(record => <li key={record.key}><RecordLink record={record}>
          {record.image ? <img src={record.image} alt="" loading="lazy" /> : null}
          <span><span className="block text-xs text-faint">{kindLabels[record.kind]}</span><strong className="mt-1 block text-sm">{record.title}</strong></span>
          <ArrowRight size={16} aria-hidden="true" />
        </RecordLink></li>)}
      </ul>
      <div className="timeline-source mt-5 border-t border-fg/10 pt-4">
        <p className="text-xs text-faint">{locale === "zh" ? "作品 / 原文资料" : "Work / source material"}</p>
        <EventSource event={event} className="mt-1 inline-flex min-h-11 items-center text-sm text-fg underline-offset-4 hover:underline" />
      </div>
    </div>
  </section>;
}

export function GothamTimeline() {
  const { locale } = useI18n();
  const navigate = useNavigate();
  const hash = useRouterState({ select: state => state.location.hash });
  const [selectedId, setSelectedId] = useState<string | null>(() => timelineEventFromHash(hash)?.id ?? null);
  const [ready, setReady] = useState(false);
  const previousSelection = useRef(selectedId);
  const direction = useRef(0);
  if (selectedId !== previousSelection.current) {
    const previous = TIMELINE_EVENTS.findIndex(event => event.id === previousSelection.current);
    const next = TIMELINE_EVENTS.findIndex(event => event.id === selectedId);
    direction.current = previous < 0 ? 0 : Math.sign(next - previous);
    previousSelection.current = selectedId;
  }
  const root = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const spineFillRef = useRef<HTMLSpanElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const readingPosition = useRef<{ id: string; top: number } | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const focusId = useRef<string | null>(null);
  useEffect(() => {
    if (ready) return;
    if (!timelineEventFromHash(hash)) {
      try {
        const saved = sessionStorage.getItem("sv_timeline_event");
        if (TIMELINE_EVENTS.some(event => event.id === saved)) setSelectedId(saved);
      } catch { /* Selection works without browser storage. */ }
    }
    setReady(true);
  }, [hash, ready]);
  useEffect(() => {
    const event = timelineEventFromHash(hash);
    if (event) setSelectedId(event.id);
  }, [hash]);
  useEffect(() => {
    if (!ready) return;
    try {
      if (selectedId) sessionStorage.setItem("sv_timeline_event", selectedId);
    } catch { /* Storage is optional. */ }
    if (focusId.current) {
      const target = buttons.current.get(focusId.current);
      focusId.current = null;
      target?.focus({ preventScroll: true });
      const box = target?.getBoundingClientRect();
      if (box && (box.top < 150 || box.bottom > innerHeight)) target?.scrollIntoView({ block: "center", behavior: "instant" });
    }
    fitSidebar();
  }, [selectedId, ready]);
  function fitSidebar() {
    const panel = sidebar.current;
    if (!panel || !root.current || getComputedStyle(panel).display === "none") return;
    const top = Number.parseFloat(getComputedStyle(panel).top);
    const available = Math.max(96, Math.min(innerHeight - top - 16, root.current.getBoundingClientRect().bottom - top));
    panel.style.setProperty("--timeline-panel-height", `${available}px`);
  }
  useLayoutEffect(() => {
    const position = readingPosition.current;
    if (position) {
      const target = buttons.current.get(position.id);
      if (target) window.scrollTo({ top: scrollY + target.getBoundingClientRect().top - position.top, behavior: "instant" });
      readingPosition.current = null;
    }
    fitSidebar();
    if (sidebar.current) sidebar.current.scrollTop = 0;
  }, [selectedId, locale]);
  useEffect(() => {
    window.addEventListener("resize", fitSidebar);
    return () => window.removeEventListener("resize", fitSidebar);
  }, []);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (spineFillRef.current) spineFillRef.current.style.transform = "scaleY(1)";
      return;
    }
    let rafId = 0;
    const updateSpine = () => {
      rafId = 0;
      const track = trackRef.current;
      const fill = spineFillRef.current;
      if (!track || !fill) return;
      const rect = track.getBoundingClientRect();
      const anchor = window.innerHeight * 0.45;
      const progress = Math.min(1, Math.max(0, (anchor - rect.top) / Math.max(1, rect.height)));
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateSpine);
    };
    updateSpine();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);
  const selected = TIMELINE_EVENTS.find(event => event.id === selectedId);
  const current = selected ? localizeTimelineEvent(selected, locale) : undefined;
  function select(id: string, moveFocus = false) {
    if (!moveFocus && id !== selectedId) {
      const target = buttons.current.get(id);
      if (target) readingPosition.current = { id, top: target.getBoundingClientRect().top };
    }
    if (hash !== `timeline-${id}`) void navigate({ to: "/recap", hash: `timeline-${id}`, replace: true, resetScroll: false, hashScrollIntoView: false });
    if (moveFocus) focusId.current = id;
    if (id === selectedId && moveFocus) {
      const target = buttons.current.get(id);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "center", behavior: "instant" });
      if (target && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        target.getAnimations().forEach(animation => animation.cancel());
        target.animate([{ backgroundColor: "color-mix(in srgb, var(--color-blood) 22%, var(--color-elevated))" }, { backgroundColor: "var(--color-elevated)" }], { duration: 360, easing: "ease-out" });
      }
      fitSidebar();
      focusId.current = null;
    } else setSelectedId(id);
  }
  function move(direction: number) {
    const index = TIMELINE_EVENTS.findIndex(event => event.id === selectedId);
    const next = TIMELINE_EVENTS[index + direction];
    if (next) select(next.id, true);
  }
  return <div ref={root} className="gotham-interactive-timeline mt-12">
    <div>
      <p className="mb-6 text-sm text-muted">{locale === "zh" ? "点选一个事件，查看涉及的人物、地点与档案。" : "Select an event to explore its characters, places and dossiers."}</p>
      <div ref={trackRef} className="timeline-track relative min-w-0 space-y-14 pl-4 sm:pl-7">
        <span aria-hidden="true" className="timeline-spine-rail">
          <span ref={spineFillRef} className="timeline-spine-fill" />
        </span>
        {GOTHAM.map((era, eraIndex) => {
          const en = GOTHAM_ERAS_EN[eraIndex];
          return <section key={era.era}>
            <div className="border-b border-blood/40 pb-3">
              <h3 className="font-sans text-2xl font-black tracking-tight">{locale === "zh" ? era.era : (en?.era ?? era.era)}</h3>
              <p className="mt-1 text-sm text-faint">{locale === "zh" ? era.note : (en?.note ?? era.note)}</p>
            </div>
            <ol>
              {TIMELINE_EVENTS.filter(event => event.eraIndex === eraIndex).map(raw => {
                const event = localizeTimelineEvent(raw, locale);
                const active = selectedId === event.id;
                return <li key={event.id} id={`timeline-${event.id}`} className="timeline-event" data-active={active}>
                  <button type="button" className="timeline-event-select" data-timeline-event={event.id} ref={element => {
                    if (element) buttons.current.set(event.id, element); else buttons.current.delete(event.id);
                  }} aria-label={`${event.when} · ${event.title}`} aria-pressed={active} aria-controls={active ? "timeline-panel-desktop timeline-panel-mobile" : "timeline-panel-desktop"} onClick={() => select(event.id)} onKeyDown={e => {
                    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
                    e.preventDefault();
                    const index = TIMELINE_EVENTS.findIndex(item => item.id === event.id);
                    const nextIndex = e.key === "Home" ? 0 : e.key === "End" ? TIMELINE_EVENTS.length - 1 : Math.max(0, Math.min(TIMELINE_EVENTS.length - 1, index + (e.key === "ArrowDown" ? 1 : -1)));
                    select(TIMELINE_EVENTS[nextIndex].id, true);
                  }}>
                    <span className="font-display text-sm font-semibold tracking-[0.12em] text-blood">{event.when}</span>
                    <span><strong className="block font-sans text-lg font-black tracking-tight">{event.title}</strong><span className="mt-2 block text-pretty leading-relaxed text-muted">{event.line}</span></span>
                  </button>
                  <div className="timeline-event-source"><EventSource event={event} className="inline-flex min-h-11 items-center text-xs text-faint underline-offset-4 hover:text-fg hover:underline" /></div>
                  {active && current ? <div className="timeline-mobile-panel"><EventConnections event={current} direction={direction.current} mobile onMove={move} onLocate={() => select(event.id, true)} /></div> : null}
                </li>;
              })}
            </ol>
          </section>;
        })}
      </div>
    </div>
    <aside ref={sidebar} className="timeline-desktop-panel">
      {current ? <EventConnections event={current} direction={direction.current} mobile={false} onMove={move} onLocate={() => select(current.id, true)} /> : <div id="timeline-panel-desktop" className="py-6"><h3 className="text-lg font-bold">{locale === "zh" ? "沿着事件探索哥谭" : "Explore Gotham through its events"}</h3><p className="mt-3 text-sm leading-relaxed text-muted">{locale === "zh" ? "选择左侧事件，这里会展示所涉档案与作品资料。" : "Select an event to see its connected dossiers and source material here."}</p></div>}
    </aside>
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{current ? (locale === "zh" ? `已选择：${current.title}` : `Selected: ${current.title}`) : ""}</p>
  </div>;
}
