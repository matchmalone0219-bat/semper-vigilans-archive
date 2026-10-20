import { useState } from "react";
import { X } from "lucide-react";
import { ArchiveModal } from "@/components/archive-modal";
import { Lightbox } from "@/components/lightbox";
import type { Person } from "@/lib/people";
import type { Bilingual, PersonDossier } from "@/lib/person-dossiers";
import { seededRandom } from "@/lib/paper-aging";
import { PEOPLE_EN } from "@/lib/i18n/people-en";
import { STATUS_LABEL } from "@/lib/relations";
import "./person-dossier.css";

const STAMPS: Record<Person["status"], Bilingual> = {
  alive: { zh: "在世", en: "Alive" },
  dead: { zh: "已故", en: "Deceased" },
  gone: { zh: "离开哥谭", en: "Left Gotham" },
  arkham: { zh: "已收押", en: "In custody" },
  rumor: { zh: "待定", en: "Unconfirmed" },
};

// Same record, same stains: the paper of each file is aged from its id.
function paperStyle(id: string): React.CSSProperties {
  const r = seededRandom(`person:${id}`);
  const pct = (min: number, max: number) => `${(min + r() * (max - min)).toFixed(1)}%`;
  return {
    "--pd-blot-x": pct(5, 95), "--pd-blot-y": pct(55, 98),
    "--pd-blot2-x": pct(10, 90), "--pd-blot2-y": pct(0, 30),
    "--pd-fox1": `${pct(8, 92)} ${pct(8, 92)}`, "--pd-fox2": `${pct(8, 92)} ${pct(8, 92)}`, "--pd-fox3": `${pct(8, 92)} ${pct(8, 92)}`,
    "--pd-ring-x": pct(15, 85), "--pd-ring-y": pct(60, 95), "--pd-ring-a": r() < 0.5 ? (0.12 + r() * 0.1).toFixed(2) : "0",
    "--pd-photo-tilt": `${(-3 + r() * 2).toFixed(2)}deg`,
    "--pd-stamp-tilt": `${(-12 + r() * 9).toFixed(1)}deg`,
  } as React.CSSProperties;
}

function nameStrip(person: Person) {
  const parts = (PEOPLE_EN[person.id]?.name ?? person.name).replace(/\(.*\)/, "").trim().split(/\s+/);
  if (parts.length < 2) return parts[0]?.toUpperCase() ?? "";
  return `${parts.at(-1)!.toUpperCase()}, ${parts[0]![0]}.`;
}

export function PersonDossierModal({
  person,
  dossier,
  fileNo,
  locale,
  onClose,
}: {
  person: Person;
  dossier: PersonDossier;
  fileNo: string;
  locale: "zh" | "en";
  onClose: () => void;
}) {
  const zh = locale === "zh";
  const t = (value: Bilingual) => value[locale];
  const en = PEOPLE_EN[person.id];
  const name = zh ? person.name : (en?.name ?? person.name);
  const actor = zh ? person.actor : (en?.actor ?? person.actor);
  const status = zh ? STATUS_LABEL[person.status] : STAMPS[person.status].en;
  const stamp = dossier.stamp ?? STAMPS[person.status];
  const [viewer, setViewer] = useState<number | null>(null);
  const titleId = `pd-title-${person.id}`;
  return (
    <ArchiveModal label={name} onClose={onClose}>
      <div className="pd-layer" style={paperStyle(person.id)}>
        <div className="pd-overlay" onClick={onClose} aria-hidden="true" />
        <div className="pd-folder-wrap" role="document" aria-labelledby={titleId}>
          <div className="pd-tabs" aria-hidden="true">
            <span className="pd-tab">{fileNo}</span>
            <span className="pd-tab pd-tab-kind">{zh ? "人物" : "PERSON"}</span>
          </div>
          <div className="pd-folder">
            <header className="pd-head">
              <div>
                <p className="pd-kicker">GOTHAM CITY POLICE DEPARTMENT · SUBJECT FILE</p>
                <h2 id={titleId}>{name}</h2>
                <p className="pd-sub">{t(dossier.alias)} · {en?.name ?? person.name}</p>
              </div>
              <button type="button" className="pd-close" data-modal-close onClick={onClose} aria-label={zh ? "返回人物名册" : "Back to the roster"}>
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <div className="pd-spread">
              <article className="pd-sheet">
                <span className="pd-hole" aria-hidden="true" style={{ top: 90 }} />
                <span className="pd-hole" aria-hidden="true" style={{ top: "50%" }} />
                <span className="pd-hole" aria-hidden="true" style={{ bottom: 90 }} />
                <div className="pd-id">
                  {person.portrait ? (
                    <figure className="pd-mugshot">
                      <svg className="pd-clip" viewBox="0 0 24 70" aria-hidden="true" focusable="false">
                        <path d="M8 22V58a7 7 0 0 0 14 0V12a10 10 0 0 0-20 0v46" fill="none" stroke="#4d5257" strokeWidth="2.8" strokeLinecap="round" />
                        <path d="M8 22V58a7 7 0 0 0 14 0V12a10 10 0 0 0-20 0v46" fill="none" stroke="#e8ebee" strokeWidth="1" strokeLinecap="round" transform="translate(-0.7 -0.7)" />
                      </svg>
                      <img src={person.portrait.src} alt={person.portrait.note ?? name} decoding="async" />
                      <figcaption>{nameStrip(person)}</figcaption>
                    </figure>
                  ) : null}
                  <dl className="pd-fields">
                    <dt>{zh ? "别名" : "Alias"}</dt><dd>{t(dossier.alias)}</dd>
                    {actor ? <><dt>{zh ? "饰演" : "Played by"}</dt><dd>{actor}</dd></> : null}
                    {dossier.occupation ? <><dt>{zh ? "职业" : "Occupation"}</dt><dd>{t(dossier.occupation)}</dd></> : null}
                    <dt>{zh ? "阵营" : "Faction"}</dt><dd>{person.factionLabel}</dd>
                    <dt>{zh ? "状态" : "Status"}</dt><dd>{status}</dd>
                  </dl>
                </div>
                <span className="pd-stamp" aria-hidden="true">{t(stamp)}</span>

                {dossier.sections.map((section, index) => (
                  <section key={section.heading.en} className="pd-section" aria-labelledby={`${titleId}-${index}`}>
                    <h3 id={`${titleId}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span>{t(section.heading)}</h3>
                    {section.paragraphs.map((paragraph) => <p key={paragraph.en}>{t(paragraph)}</p>)}
                    {section.quotes?.map((quote) => (
                      <blockquote key={quote.text.en}>
                        {t(quote.text)}
                        <cite>{t(quote.speaker)}</cite>
                      </blockquote>
                    ))}
                  </section>
                ))}

                <ul className="pd-links" aria-label={zh ? "交叉引用" : "Cross references"}>
                  {dossier.links.map((link) => (
                    <li key={link.href + link.label.en}><a href={`${import.meta.env.BASE_URL}${link.href.slice(1)}`}>→ {t(link.label)}</a></li>
                  ))}
                  <li><a href={`${import.meta.env.BASE_URL}people/${person.id}`}>→ {zh ? "完整人物页：出场、关系与地点" : "Full person page: appearances, relations, places"}</a></li>
                </ul>

                <footer className="pd-source">
                  <span>{zh ? "参考来源" : "Source"}</span>
                  <a href={dossier.source.url} target="_blank" rel="noopener noreferrer">{dossier.source.title}</a>
                </footer>
              </article>

              <section className="pd-evidence" aria-labelledby={`${titleId}-evidence`}>
                <h3 id={`${titleId}-evidence`}>{zh ? `证物 · 设定集 ${dossier.evidence.length} 件` : `Evidence · ${dossier.evidence.length} from the art book`}</h3>
                {dossier.evidence.map((item, index) => {
                  const r = seededRandom(`${person.id}#${index}`);
                  const style = { "--pd-tilt": `${((0.5 + r() * 1.4) * (r() < 0.5 ? -1 : 1)).toFixed(2)}deg`, "--pd-tape-x": `${(32 + r() * 36).toFixed(1)}%`, "--pd-tape-tilt": `${(-6 + r() * 12).toFixed(1)}deg` } as React.CSSProperties;
                  return (
                    <figure key={item.src} className="pd-print" style={style}>
                      <button type="button" className="pd-print-photo" onClick={() => setViewer(index)} aria-label={`${zh ? "查看原图" : "View original"} · ${t(item.title)}`}>
                        <img src={item.preview} alt={t(item.title)} loading="lazy" decoding="async" />
                      </button>
                      <figcaption>
                        <span className="pd-print-label">{zh ? "证物" : "Item"} {String.fromCharCode(65 + index)} · {t(item.stage)}</span>
                        <span>{t(item.caption)}</span>
                      </figcaption>
                    </figure>
                  );
                })}
              </section>
            </div>
          </div>
        </div>
        {viewer !== null ? (
          <Lightbox
            locale={locale}
            items={dossier.evidence.map((item) => ({ src: item.src, title: t(item.title), caption: t(item.caption), source: dossier.source.title }))}
            index={viewer}
            onClose={() => setViewer(null)}
            onIndex={setViewer}
          />
        ) : null}
      </div>
    </ArchiveModal>
  );
}
