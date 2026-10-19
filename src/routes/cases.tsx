import { ArchiveExplorer } from "@/components/archive-explorer";
import { useEffect, useState, type CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ARKHAM_SCENE, BRUCE_JOURNALS, CASE_FILES } from "@/lib/cases";
import { pageTitle } from "@/lib/film";
import { ChapterNav } from "@/components/chapter-nav";
import "@/components/case-file.css";
import {
  useI18n,
  CASE_FILES_EN,
  ARKHAM_SCENE_EN,
} from "@/lib/i18n";

export const Route = createFileRoute("/cases")({
  head: () => ({
    meta: [{ title: pageTitle("重案卷宗与现场物证") }],
  }),
  component: Cases,
});

function CaseNumberButton({ caseNo, id, isEn }: { caseNo: string; id: string; isEn: boolean }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={isEn ? "Click to copy permanent case anchor link" : "点击复制案卷永久锚点链接"}
      className="cf-tab"
    >
      <span>{caseNo}</span>
      <span className="cf-tab-copy">
        {copied ? (isEn ? "[COPIED]" : "[已复制锚点]") : isEn ? "[COPY LINK]" : "[复制链接]"}
      </span>
    </button>
  );
}

function Cases() {
  const { locale } = useI18n();
  const isEn = locale === "en";
  useEffect(() => {
    const forwardJournal = () => {
      const id = window.location.hash.slice(1);
      if (id === "journal" || BRUCE_JOURNALS.some((entry) => entry.id === id)) window.location.replace(`/gear#${id}`);
    };
    forwardJournal(); window.addEventListener("hashchange", forwardJournal);
    return () => window.removeEventListener("hashchange", forwardJournal);
  }, []);


  return (
    <main className="archive-refined cases-page">
      <header className="relative isolate overflow-hidden border-b border-fg/10">
        <img
          src="/media/still-lair.jpg"
          alt={isEn ? "Gotham Forensic Case Files & Evidence" : "哥谭重案卷宗与调查物证"}
          className="absolute inset-0 size-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/40" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-display text-sm font-semibold tracking-[0.36em] text-blood uppercase">
              GCPD FORENSIC ARCHIVE & DETECTIVE'S LOG
            </p>
            <span className="classified-stamp">CONFIDENTIAL / GCPD EYES ONLY</span>
          </div>
          <h1 className="mt-4 font-sans text-5xl font-black leading-none tracking-tight sm:text-7xl">
            {isEn ? "Forensic Cases & Evidence" : "重案卷宗与物证"}
          </h1>
          <p className="mt-3 font-display text-lg tracking-[0.12em] text-muted uppercase">
            {isEn
              ? "Five Case Evidence Lockers · Arkham Interrogation"
              : "五大凶案物证室 · 阿卡姆审讯纪要"}
          </p>
          <p className="mt-4 max-w-[42em] text-pretty leading-relaxed text-muted">
            {isEn
              ? "Crime scenes, evidence and the Arkham interrogation from The Batman."
              : "以严密法医物证与警局侦查卷宗视角，全面复盘第一部连环暗杀大案的现场线索、作案工具、录像密码与终局大坝决堤物证；并收录阿卡姆 5 分钟删减审讯解析。"}
          </p>
        </div>
      </header>
      <ChapterNav
        label={isEn ? "Case Dossier Sections" : "重案卷宗章节"}
        items={[
          {
            href: "#case-files",
            label: isEn ? "Five Case Files" : "五大凶案卷宗",
            count: CASE_FILES.length,
          },
          {
            href: "#arkham",
            label: isEn ? "Arkham Interrogation" : "阿卡姆审讯纪要",
          },
        ]}
      />

      <div className="mx-auto max-w-6xl space-y-24 px-4 py-16 sm:px-6 sm:py-24">
        {/* Section 01: Case Files */}
        <section id="case-files" className="scroll-mt-24">
          <div className="border-b border-blood/40 pb-4">
            <p className="font-display text-sm font-semibold tracking-[0.32em] text-blood uppercase">
              01 / Evidence Locker
            </p>
            <h2 className="mt-2 font-sans text-3xl font-black tracking-tight sm:text-4xl">
              {isEn ? "Five Homicide Forensic Case Files" : "五大重案现场物证卷宗"}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {isEn
                ? "Joint investigation archives between GCPD Homicide Division and the Vigilante. Arranged chronologically."
                : "哥谭市警察局 (GCPD) 重案组与义警联合侦查案件归档。按案发时间先后顺序编排。"}
            </p>
          </div>

          <div className="mt-10 space-y-16">
            {CASE_FILES.map((c) => {
              const enCase = CASE_FILES_EN[c.id];
              const title = isEn ? c.titleEn : c.title;
              const victim = isEn && enCase ? enCase.victim : c.victim;
              const victimRole = isEn && enCase ? enCase.victimRole : c.victimRole;
              const date = isEn && enCase ? enCase.date : c.date;
              const location = isEn && enCase ? enCase.location : c.location;
              const summary = isEn && enCase ? enCase.summary : c.summary;
              const method = isEn && enCase ? enCase.method : c.method;
              const revelation = isEn && enCase ? enCase.revelation : c.revelation;

              return (
                // Each case is a GCPD redweld file: numbered tab, typed case sheet with the scene photo
                // taped beside it, and the evidence inventory pinned underneath as tagged prints.
                <article key={c.id} id={c.id} className="archive-record cf-case scroll-mt-28">
                  <div className="cf-tabs">
                    <CaseNumberButton caseNo={c.caseNo} id={c.id} isEn={isEn} />
                    <span className="cf-tab-kind" aria-hidden="true">{isEn ? "Case file" : "重案卷宗"}</span>
                  </div>
                  <div className="cf-folder">
                    <div className="cf-sheet">
                      <span className="cf-stamp" aria-hidden="true">{isEn ? "Confidential" : "机密"}</span>
                      <h3>{title}</h3>
                      {isEn ? null : <p className="cf-title-en">{c.titleEn}</p>}
                      <dl className="cf-fields">
                        <dt>{isEn ? "Date" : "日期"}</dt><dd>{date}</dd>
                        <dt>{isEn ? "Place" : "地点"}</dt><dd>{location}</dd>
                        <dt>{isEn ? "Victim" : "受害者"}</dt><dd>{victim}<span>{victimRole}</span></dd>
                      </dl>
                      <section className="cf-section">
                        <h4><span>01</span>{isEn ? "Case briefing" : "案情简述"}</h4>
                        <p>{summary}</p>
                      </section>
                      <section className="cf-section">
                        <h4><span>02</span>{isEn ? "Modus operandi & signatures" : "作案手段与作案特征"}</h4>
                        <p>{method}</p>
                      </section>
                      <section className="cf-section">
                        <h4><span>03</span>{isEn ? "Forensic & historical revelations" : "司法与历史揭秘"}</h4>
                        <p>{revelation}</p>
                      </section>
                    </div>
                    <figure className="archive-image cf-photo" style={{ "--cf-tilt": `${c.caseNo.charCodeAt(c.caseNo.length - 1) % 2 ? 1.2 : -1.4}deg` } as CSSProperties}>
                      <img src={c.image} alt={c.imageAlt} />
                      <figcaption>{isEn ? "Attached still" : `附图 · ${c.imageAlt.replace(/^剧照：/, "")}`}</figcaption>
                    </figure>
                    <section className="cf-evidence" aria-labelledby={`${c.id}-evidence`}>
                      <h4 id={`${c.id}-evidence`}>
                        {isEn ? `Key evidence inventory · ${c.evidences.length}` : `现场提取关键物证 · ${c.evidences.length} 件`}
                      </h4>
                      <ul>
                        {c.evidences.map((ev, index) => {
                          const enEv = enCase?.evidences[ev.id];
                          const evName = isEn ? ev.nameEn : ev.name;
                          const evType = isEn && enEv ? enEv.type : ev.type;
                          const evDesc = isEn && enEv ? enEv.desc : ev.desc;
                          return (
                            <li key={ev.id} id={ev.id} className="cf-exhibit scroll-mt-28" style={{ "--cf-tilt": `${index % 2 ? 0.9 : -0.8}deg` } as CSSProperties}>
                              {ev.image ? (
                                <div className="cf-exhibit-print">
                                  <img src={ev.image} alt={ev.imageAlt ?? ev.name} loading="lazy" decoding="async" />
                                </div>
                              ) : null}
                              <div className="cf-exhibit-tag">
                                <span className="cf-exhibit-no">
                                  {isEn ? "Exhibit" : "证物"} {String.fromCharCode(65 + index)} · {evType}
                                </span>
                                <h5>{evName}</h5>
                                {isEn ? null : <p className="cf-exhibit-en">{ev.nameEn}</p>}
                                <p>{evDesc}</p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  </div>
                  <ArchiveExplorer origin={`case:${c.id}`} />
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 02: Arkham Deleted Scene */}
        <section id="arkham" className="scroll-mt-24 border-t border-fg/10 pt-16 sm:pt-24">
          <div className="border-b border-blood/40 pb-4">
            <p className="font-display text-sm font-semibold tracking-[0.32em] text-blood uppercase">
              02 / Arkham Dossier
            </p>
            <h2 className="mt-2 font-sans text-3xl font-black tracking-tight sm:text-4xl">
              {isEn ? ARKHAM_SCENE_EN.title : ARKHAM_SCENE.title}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {isEn ? ARKHAM_SCENE_EN.actors : `${ARKHAM_SCENE.titleEn} · ${ARKHAM_SCENE.actors}`}
            </p>
          </div>

          <div className="archive-record mt-8 pt-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <img
                  src="/media/places/arkham.jpg"
                  alt={isEn ? "Arkham State Hospital: Inmate and Batman" : "阿卡姆州立医院：神秘囚犯背影与隔着铁丝防暴玻璃的蝙蝠侠"}
                  className="aspect-[16/9] w-full object-cover"
                />
                <p className="mt-3 text-xs text-faint leading-relaxed">
                  {isEn
                    ? `Scene Setting: ${ARKHAM_SCENE_EN.setting}. Officially released by Warner Bros. on rataalada.com following theatrical run.`
                    : `场景设置：${ARKHAM_SCENE.setting}。华纳官方于电影上映后在病毒网站 rataalada.com 正式解密释出。`}
                </p>
              </div>
              <div className="lg:col-span-7">
                <p className="text-pretty text-sm leading-relaxed text-fg/90">
                  {isEn ? ARKHAM_SCENE_EN.overview : ARKHAM_SCENE.overview}
                </p>
                <div className="mt-6 space-y-6">
                  {(isEn ? ARKHAM_SCENE_EN.points : ARKHAM_SCENE.points).map((pt) => (
                    <div key={pt.heading} className="border-t border-fg/10 pt-4">
                      <h4 className="font-sans text-base font-black tracking-tight text-blood">
                        {pt.heading}
                      </h4>
                      <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                        {pt.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <p className="max-w-[42em] text-sm leading-relaxed text-faint">
          {isEn ? "To explore Gotham chronological history, visit " : "查阅哥谭历史发展全景，请前往 "}
          <Link to="/recap" className="text-muted underline-offset-4 hover:text-fg hover:underline">
            {isEn ? "Recap & Universe" : "前作与宇宙回顾"}
          </Link>
          {isEn ? "; to experience the interactive Riddler challenge, visit " : "；体验谜语人互动暗号挑战，请前往 "}
          <Link to="/rataalada" className="text-muted underline-offset-4 hover:text-fg hover:underline">
            {isEn ? "Riddler Terminal" : "暗号终端"}
          </Link>
          {isEn ? "." : "。"}
        </p>
      </div>
    </main>
  );
}
