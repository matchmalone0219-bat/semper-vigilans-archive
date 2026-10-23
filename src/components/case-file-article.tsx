// One case file and the Arkham deleted scene, shared by /cases, the map's case-folder drawer and the Arkham place
// page (10-19), so the dossier text and layout live in one place. Callers supply the wrapper and the folder tab.
import type { CSSProperties, ReactNode } from "react";
import { ARKHAM_SCENE, type CaseFile } from "@/lib/cases";
import { ARKHAM_SCENE_EN, CASE_FILES_EN } from "@/lib/i18n";
import { CASE_CARD_MODELS } from "@/lib/case-cards";
import { CaseCardButton } from "@/components/case-card-viewer";
import "@/components/case-file.css";

/** The redweld folder: tab row, typed case sheet with the scene photo, and the evidence prints. */
const clue = (index: number) => String(index + 1).padStart(2, "0");

/** A placeholder for what the Riddler trail has not reached yet (the map's case folder unlocks it step by step). */
function Sealed({ at, isEn, short = false }: { at: number; isEn: boolean; short?: boolean }) {
  const when = isEn ? `unlocks at clue ${clue(at)}` : `追查到线索 ${clue(at)} 后解锁`;
  return <span className="cf-sealed">{short ? when : isEn ? `Sealed · ${when}` : `未解密 · ${when}`}</span>;
}

export function CaseFileBody({ file, isEn, tab, idPrefix = "", highlightId, evidenceLockedUntil, sheetLockedUntil = null, revelationLockedUntil = null }: {
  file: CaseFile;
  isEn: boolean;
  /** The numbered folder tab (a copy-link button on /cases, a plain label elsewhere). */
  tab: ReactNode;
  /** Prefix for element ids, so the drawer's copy never clashes with the page's anchors. */
  idPrefix?: string;
  highlightId?: string | null;
  /** On the trail: the step an exhibit unlocks at, or null once it is open. Absent: everything is open (/cases). */
  evidenceLockedUntil?: (evidenceId: string) => number | null;
  /**
   * On the trail: the step the case sheet (title, victim, briefing, still) opens at, or null. An exhibit found
   * before the trail reaches its case shows in the inventory while the sheet stays sealed.
   */
  sheetLockedUntil?: number | null;
  /** On the trail: the step the "revelations" section opens at, or null. */
  revelationLockedUntil?: number | null;
}) {
  const en = CASE_FILES_EN[file.id];
  const pick = (zh: string, value?: string) => (isEn && value ? value : zh);
  return (
    <>
      <div className="cf-tabs">
        {tab}
        <span className="cf-tab-kind" aria-hidden="true">{isEn ? "Case file" : "重案卷宗"}</span>
      </div>
      <div className="cf-folder">
        {sheetLockedUntil !== null ? (
          <div className="cf-sheet" data-sealed="">
            <span className="cf-stamp" aria-hidden="true">{isEn ? "Sealed" : "封存"}</span>
            <h3>{isEn ? "Case file sealed" : "案情未解密"}</h3>
            <p className="cf-title-en">{file.caseNo}</p>
            <p className="mt-4"><Sealed at={sheetLockedUntil} isEn={isEn} /></p>
          </div>
        ) : (<>
        <div className="cf-sheet">
          <span className="cf-stamp" aria-hidden="true">{isEn ? "Confidential" : "机密"}</span>
          <h3>{isEn ? file.titleEn : file.title}</h3>
          {isEn ? null : <p className="cf-title-en">{file.titleEn}</p>}
          <dl className="cf-fields">
            <dt>{isEn ? "Date" : "日期"}</dt><dd>{pick(file.date, en?.date)}</dd>
            <dt>{isEn ? "Place" : "地点"}</dt><dd>{pick(file.location, en?.location)}</dd>
            <dt>{isEn ? "Victim" : "受害者"}</dt><dd>{pick(file.victim, en?.victim)}<span>{pick(file.victimRole, en?.victimRole)}</span></dd>
          </dl>
          <section className="cf-section">
            <h4><span>01</span>{isEn ? "Case briefing" : "案情简述"}</h4>
            <p>{pick(file.summary, en?.summary)}</p>
          </section>
          <section className="cf-section">
            <h4><span>02</span>{isEn ? "Modus operandi & signatures" : "作案手段与作案特征"}</h4>
            <p>{pick(file.method, en?.method)}</p>
          </section>
          <section className="cf-section">
            <h4><span>03</span>{isEn ? "Forensic & historical revelations" : "司法与历史揭秘"}</h4>
            {revelationLockedUntil !== null ? <p><Sealed at={revelationLockedUntil} isEn={isEn} /></p> : <p>{pick(file.revelation, en?.revelation)}</p>}
          </section>
        </div>
        <figure className="archive-image cf-photo" style={{ "--cf-tilt": `${file.caseNo.charCodeAt(file.caseNo.length - 1) % 2 ? 1.2 : -1.4}deg` } as CSSProperties}>
          <img src={file.image} alt={file.imageAlt} />
          <figcaption>{isEn ? "Attached still" : `附图 · ${file.imageAlt.replace(/^剧照：/, "")}`}</figcaption>
        </figure>
        </>)}
        <section className="cf-evidence" aria-labelledby={`${idPrefix}${file.id}-evidence`}>
          <h4 id={`${idPrefix}${file.id}-evidence`}>
            {isEn ? `Key evidence inventory · ${file.evidences.length}` : `现场提取关键物证 · ${file.evidences.length} 件`}
          </h4>
          <ul>
            {file.evidences.map((ev, index) => {
              const enEv = en?.evidences[ev.id];
              const lockedUntil = evidenceLockedUntil?.(ev.id) ?? null;
              if (lockedUntil !== null) {
                // Sealed: the exhibit's letter is shown, nothing of what it is.
                return (
                  <li key={ev.id} id={`${idPrefix}${ev.id}`} data-sealed=""
                    className={`cf-exhibit cf-exhibit-sealed scroll-mt-28 ${highlightId === ev.id ? "ring-2 ring-blood ring-offset-2 ring-offset-bg" : ""}`}
                    style={{ "--cf-tilt": `${index % 2 ? 0.9 : -0.8}deg` } as CSSProperties}>
                    <div className="cf-exhibit-tag">
                      <span className="cf-exhibit-no">{isEn ? "Exhibit" : "证物"} {String.fromCharCode(65 + index)}</span>
                      <h5>{isEn ? "Sealed" : "未解密"}</h5>
                      <p><Sealed at={lockedUntil} isEn={isEn} short /></p>
                    </div>
                  </li>
                );
              }
              return (
                <li key={ev.id} id={`${idPrefix}${ev.id}`}
                  className={`cf-exhibit scroll-mt-28 ${highlightId === ev.id ? "ring-2 ring-blood ring-offset-2 ring-offset-bg shadow-[0_0_24px_rgba(196,22,28,0.6)]" : ""}`}
                  style={{ "--cf-tilt": `${index % 2 ? 0.9 : -0.8}deg` } as CSSProperties}>
                  {ev.image ? (
                    <div className="cf-exhibit-print">
                      <img src={ev.image} alt={ev.imageAlt ?? ev.name} loading="lazy" decoding="async" />
                      {CASE_CARD_MODELS[ev.id] ? (
                        <CaseCardButton model={CASE_CARD_MODELS[ev.id]} name={isEn ? ev.nameEn : ev.name}
                          poster={ev.image} posterAlt={ev.imageAlt ?? ev.name} isEn={isEn} />
                      ) : null}
                    </div>
                  ) : null}
                  <div className="cf-exhibit-tag">
                    <span className="cf-exhibit-no">
                      {isEn ? "Exhibit" : "证物"} {String.fromCharCode(65 + index)} · {pick(ev.type, enEv?.type)}
                    </span>
                    <h5>{isEn ? ev.nameEn : ev.name}</h5>
                    {isEn ? null : <p className="cf-exhibit-en">{ev.nameEn}</p>}
                    <p>{pick(ev.desc, enEv?.desc)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}

/** The Arkham interrogation: still, how it was released, overview and points. "wide" puts the still beside the text. */
export function ArkhamSceneBody({ isEn, layout = "wide", image = true }: { isEn: boolean; layout?: "wide" | "stacked"; image?: boolean }) {
  const scene = isEn ? ARKHAM_SCENE_EN : ARKHAM_SCENE;
  const release = (
    <p className="mt-3 text-xs leading-relaxed text-faint">
      {isEn
        ? `Scene Setting: ${ARKHAM_SCENE_EN.setting}. Officially released by Warner Bros. on rataalada.com following theatrical run.`
        : `场景设置：${ARKHAM_SCENE.setting}。华纳官方于电影上映后在病毒网站 rataalada.com 正式解密释出。`}
    </p>
  );
  const still = image ? (
    <img src="/media/places/arkham.jpg"
      alt={isEn ? "Arkham State Hospital: Inmate and Batman" : "阿卡姆州立医院：神秘囚犯背影与隔着铁丝防暴玻璃的蝙蝠侠"}
      className="aspect-[16/9] w-full object-cover" />
  ) : null;
  const text = (
    <>
      <p className="text-pretty text-sm leading-relaxed text-fg/90">{scene.overview}</p>
      <div className="mt-6 space-y-6">
        {scene.points.map((pt) => (
          <div key={pt.heading} className="border-t border-fg/10 pt-4">
            <h4 className="font-sans text-base font-black tracking-tight text-blood-text">{pt.heading}</h4>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">{pt.body}</p>
          </div>
        ))}
      </div>
    </>
  );
  if (layout === "stacked") {
    return (
      <div className="space-y-6">
        <div>{still}{release}</div>
        <div>{text}</div>
      </div>
    );
  }
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">{still}{release}</div>
      <div className="lg:col-span-7">{text}</div>
    </div>
  );
}
