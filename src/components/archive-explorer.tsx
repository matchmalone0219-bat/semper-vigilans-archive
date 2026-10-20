import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import { connectedArchives, getArchivePreview, type ArchiveKey, type ArchivePreview } from "@/lib/archive-connections";
import { useI18n } from "@/lib/i18n";
import "./exploration-feedback.css";

export function RecordLink({ record, children }: { record: ArchivePreview; children: React.ReactNode }) {
  const className = "archive-preview-link";
  if (record.kind === "person") return <Link className={className} to="/people/$id" params={{ id: record.id }}>{children}</Link>;
  if (record.kind === "place") return <Link className={className} to="/places/$id" params={{ id: record.id }}>{children}</Link>;
  if (record.kind === "case") return <Link className={className} to="/places" hash={record.id}>{children}</Link>;
  return <Link className={className} to="/gear" hash={record.id}>{children}</Link>;
}

export function ArchiveExplorer({ origin }: { origin: ArchiveKey }) {
  const { locale } = useI18n();
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const focusPreview = useRef(false);
  const [open, setOpen] = useState(false);
  const [trail, setTrail] = useState<ArchiveKey[]>([origin]);
  const [direction, setDirection] = useState<"open" | "forward" | "back">("open");
  const [ready, setReady] = useState(false);
  const storageKey = `sv_explore:${origin}`;
  useLayoutEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (saved?.trail?.[0] === origin && saved.trail.length <= 80 && saved.trail.every((key: ArchiveKey, index: number) => getArchivePreview(key, "zh") && (!index || connectedArchives(saved.trail[index - 1]).includes(key)))) {
        setTrail(saved.trail);
        setOpen(saved.open === true);
      }
    } catch { /* Exploration still works without browser storage. */ }
    setReady(true);
  }, [origin, storageKey]);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify({ open, trail })); }
    catch { /* Storage is optional. */ }
  }, [open, trail, ready, storageKey]);

  useEffect(() => {
    if (!focusPreview.current) return;
    focusPreview.current = false;
    previewHeading.current?.focus({ preventScroll: true });
  }, [trail]);

  const currentKey = trail[trail.length - 1];
  const current = getArchivePreview(currentKey, locale);
  if (!current || !connectedArchives(origin).length) return null;
  const labels = locale === "zh" ? { person: "人物", place: "地点", case: "案件", gear: "装备" } : { person: "Character", place: "Location", case: "Case", gear: "Equipment" };
  const neighbors = connectedArchives(currentKey).map(key => getArchivePreview(key, locale)).filter((item): item is ArchivePreview => item !== null);
  function follow(key: ArchiveKey) {
    setDirection(trail.includes(key) ? "back" : "forward");
    focusPreview.current = true;
    setTrail(previous => {
      const index = previous.indexOf(key);
      return index >= 0 ? previous.slice(0, index + 1) : [...previous, key];
    });
  }
  return (
    <section className="archive-explorer" data-direction={direction} aria-label={locale === "zh" ? "关联档案探索" : "Connected archive explorer"}>
      <button ref={trigger} type="button" className="archive-explorer-toggle" aria-expanded={open} aria-controls={panelId} onClick={() => { setDirection("open"); setOpen(value => !value); }}>
        <span><strong>{locale === "zh" ? "沿线探索" : "Follow the connections"}</strong><span className="block text-sm text-muted">{locale === "zh" ? "从人物、案件与地点，继续走进同一段故事。" : "Explore the characters, cases and places behind this story."}</span></span>
        <ChevronDown size={20} aria-hidden="true" className={open ? "rotate-180" : undefined} />
      </button>
      {open ? <div id={panelId} className="archive-explorer-content" onKeyDown={event => {
        if (event.key === "Escape") { event.stopPropagation(); setOpen(false); trigger.current?.focus({ preventScroll: true }); }
      }}>
        <nav className="archive-explorer-trail" aria-label={locale === "zh" ? "探索路径" : "Exploration path"}>
          {trail.map((key, index) => <span key={key}>
            {index ? <ChevronRight size={14} aria-hidden="true" /> : null}
            <button type="button" aria-current={index === trail.length - 1 ? "step" : undefined} onClick={() => follow(key)}>{getArchivePreview(key, locale)?.title}</button>
          </span>)}
        </nav>
        <div className="archive-explorer-grid">
          <div key={currentKey} className="archive-preview" data-direction={direction} aria-live="polite" aria-atomic="true">
            <RecordLink record={current}>
              {current.image ? <img src={current.image} alt="" loading="lazy" /> : null}
              <div className="archive-preview-copy">
                <p className="text-sm text-blood">{labels[current.kind]}</p>
                <h3 ref={previewHeading} tabIndex={-1} className="mt-2 font-sans text-2xl font-black outline-none">{current.title}</h3>
                <p className="mt-1 text-sm text-faint">{current.subtitle}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted">{current.summary}</p>
                <span className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm">{locale === "zh" ? "打开完整档案" : "Open full dossier"}<ArrowUpRight size={16} aria-hidden="true" /></span>
              </div>
            </RecordLink>
          </div>
          <div key={`next:${currentKey}`} className="archive-next-records">
            <h3 className="py-3 font-semibold">{locale === "zh" ? "关联线索" : "Connected leads"}</h3>
            <ul className="archive-connections">
              {neighbors.map(record => <li key={record.key}><button type="button" data-archive-node={record.key} onClick={() => follow(record.key)}>
                <span><span className="block text-xs text-faint">{labels[record.kind]}</span><strong className="mt-1 block text-sm">{record.title}</strong><span className="mt-1 block text-xs text-muted">{record.subtitle}</span></span><ChevronRight size={16} aria-hidden="true" />
              </button></li>)}
            </ul>
          </div>
        </div>
      </div> : <div id={panelId} hidden />}
    </section>
  );
}
