import { ArchiveExplorer } from "@/components/archive-explorer";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ARKHAM_SCENE, BRUCE_JOURNALS, CASE_FILES } from "@/lib/cases";
import { pageTitle } from "@/lib/film";
import { ChapterNav } from "@/components/chapter-nav";
import { ArkhamSceneBody, CaseFileBody } from "@/components/case-file-article";
import { useI18n, ARKHAM_SCENE_EN } from "@/lib/i18n";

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
          <div className="mt-6">
            <Link
              to="/places"
              className="inline-flex items-center gap-2 border border-blood bg-blood/15 px-4 py-2.5 font-mono text-xs font-semibold text-blood-text transition-colors hover:bg-blood hover:text-fg"
            >
              <span>{isEn ? "Track on Gotham Map & Case Board →" : "在哥谭地图『追查谜语人』案板中沉浸探案 →"}</span>
            </Link>
          </div>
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
            {CASE_FILES.map((c) => (
                // Each case is a GCPD redweld file: numbered tab, typed case sheet with the scene photo
                // taped beside it, and the evidence inventory pinned underneath as tagged prints.
                <article key={c.id} id={c.id} className="archive-record cf-case scroll-mt-28">
                  <CaseFileBody file={c} isEn={isEn} tab={<CaseNumberButton caseNo={c.caseNo} id={c.id} isEn={isEn} />} />
                  <ArchiveExplorer origin={`case:${c.id}`} />
                </article>
            ))}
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
            <ArkhamSceneBody isEn={isEn} />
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
