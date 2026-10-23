// The roster as a GCPD filing cabinet (10-23; the /people view since the user confirmed it).
// Each faction is a steel drawer. Pulling its front plate opens it: the folders stand up above the plate, an index
// card at the back carries the faction's name and note. Every person is a kraft folder with a staggered tab; pointing
// at one (or focusing it) lifts it out of the drawer to show the paper-clipped photo, name and status stamp, and a
// click opens the person's paper file (person-file-view.ts). On touch screens the first tap lifts the folder and the
// second opens it. Looks are in people-cabinet.css.
import { useId, useState, type CSSProperties, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { FACTIONS } from "@/lib/relations";
import { PEOPLE, type Person } from "@/lib/people";
import { FACTIONS_EN, PEOPLE_EN } from "@/lib/i18n/people-en";
import { PERSON_DOSSIERS } from "@/lib/person-dossiers";
import { seededRandom } from "@/lib/paper-aging";
import "@/components/people-cabinet.css";

const CLIP = "M8 22V58a7 7 0 0 0 14 0V12a10 10 0 0 0-20 0v46";

export function PeopleCabinet({
  locale,
  fileNumbers,
  statusLabel,
  onOpen,
}: {
  locale: "zh" | "en";
  fileNumbers: Map<string, string>;
  statusLabel: (person: Person) => string;
  onOpen: (id: string) => void;
}) {
  const zh = locale === "zh";
  const drawers = FACTIONS.map((faction) => ({ faction, members: PEOPLE.filter((p) => p.faction === faction.id) }))
    .filter((d) => d.members.length > 0);
  const [open, setOpen] = useState<Set<string>>(() => new Set(drawers.slice(0, 1).map((d) => d.faction.id)));
  const [lifted, setLifted] = useState<string | null>(null);
  const baseId = useId();

  const toggle = (id: string) => setOpen((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const pick = (event: MouseEvent, id: string) => {
    // A touch screen has no pointing: the first tap lifts the folder so its photo can be seen.
    if (window.matchMedia("(hover: none)").matches && lifted !== id) {
      event.preventDefault();
      setLifted(id);
      return;
    }
    event.preventDefault();
    onOpen(id);
  };

  return (
    <div className="pc-cabinet">
      {/* The top rail: whose records these are, and the way to the full relationship map in the film dossier. */}
      <div className="pc-rail">
        <span className="pc-rail-mark" aria-hidden="true">GCPD · RECORDS</span>
        <Link to="/dossier" hash="relations" className="pc-rail-link">
          {zh ? "关系网" : "Relationship map"} <span aria-hidden="true">→</span>
        </Link>
      </div>
      {drawers.map(({ faction, members }, d) => {
        const isOpen = open.has(faction.id);
        const wellId = `${baseId}-${faction.id}`;
        const label = zh ? faction.label : (FACTIONS_EN[faction.id]?.label ?? faction.label);
        const note = zh ? faction.note : (FACTIONS_EN[faction.id]?.note ?? faction.note);
        const no = String(d + 1).padStart(2, "0");
        return (
          <section key={faction.id} className="pc-drawer" data-open={isOpen || undefined} aria-label={label}
            style={{ "--n": members.length } as CSSProperties}>
            <button type="button" className="pc-front" aria-expanded={isOpen} aria-controls={wellId} onClick={() => toggle(faction.id)}>
              <span className="pc-holder">
                <span className="pc-card">
                  <span className="pc-card-no">{no}</span>
                  <span className="pc-card-label">{label}</span>
                  <span className="pc-card-count">{zh ? `${members.length} 份` : `${members.length} files`}</span>
                </span>
              </span>
              <span className="pc-pull" aria-hidden="true"><span className="pc-handle" /></span>
              <span className="sr-only">{isOpen ? (zh ? "合上抽屉" : "Close drawer") : (zh ? "拉开抽屉" : "Open drawer")}</span>
            </button>
            <div className="pc-well" id={wellId} inert={!isOpen}>
              <div className="pc-well-inner">
                <div className="pc-stack">
                  <div className="pc-guide" aria-hidden="true">
                    <span className="pc-guide-tab">{no} · INDEX</span>
                    <span className="pc-guide-label">{label}</span>
                    <span className="pc-guide-note">{note}</span>
                  </div>
                  <ol className="pc-folders">
                    {members.map((person, i) => (
                      <Folder key={person.id} person={person} index={i} zh={zh} fileNo={fileNumbers.get(person.id) ?? "SV-PE"}
                        status={statusLabel(person)} lifted={lifted === person.id} onPick={pick} />
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Folder({ person, index, zh, fileNo, status, lifted, onPick }: {
  person: Person; index: number; zh: boolean; fileNo: string; status: string; lifted: boolean;
  onPick: (event: MouseEvent, id: string) => void;
}) {
  const en = PEOPLE_EN[person.id];
  const name = zh ? person.name : (en?.name ?? person.name);
  const sub = zh ? person.sub : (en?.sub ?? person.sub);
  const actor = zh ? person.actor : (en?.actor ?? person.actor);
  const dossier = PERSON_DOSSIERS[person.id];
  // Same folder, same wear: tone and photo tilt come from the id.
  const r = seededRandom(`cabinet:${person.id}`);
  const style = {
    "--i": index, "--tab3": index % 3, "--tab2": index % 2, zIndex: index + 1,
    "--pc-shade": (r() * 0.14).toFixed(3), "--pc-tilt": `${(-3 + r() * 4).toFixed(2)}deg`,
  } as CSSProperties;
  const label = zh ? `打开人物档案：${name}` : `Open the file on ${name}`;
  const body = (
    <>
      <span className="pc-tab"><span className="pc-no">{fileNo}</span><span className="pc-tab-name">{name}</span></span>
      <span className="pc-cover">
        <span className="pc-photo">
          <svg className="pc-clip" viewBox="0 0 24 70" aria-hidden="true" focusable="false">
            <path d={CLIP} fill="none" stroke="#4d5257" strokeWidth="2.8" strokeLinecap="round" />
            <path d={CLIP} fill="none" stroke="#e8ebee" strokeWidth="1" strokeLinecap="round" transform="translate(-0.7 -0.7)" />
          </svg>
          {person.portrait
            ? <img src={person.portrait.src} alt="" loading="lazy" decoding="async" className={person.status === "dead" || person.status === "rumor" ? "pc-gray" : undefined} />
            : <span className="pc-nophoto">{zh ? "无照片" : "No photo"}</span>}
        </span>
        <span className="pc-id">
          <span className="pc-sub">{sub}</span>
          <span className="pc-name">{name}</span>
          {actor ? <span className="pc-actor">{actor}</span> : null}
          {dossier ? <span className="pc-mark">{zh ? `设定集档案 · 证物 ${dossier.evidence.length} 件` : `Art-book file · ${dossier.evidence.length} items`}</span> : null}
          <span className="pc-stamp" aria-hidden="true">{status}</span>
        </span>
      </span>
    </>
  );
  return (
    <li className="pc-slot" style={style}>
      <a href={`#file-${person.id}`} className="pc-folder" data-lifted={lifted || undefined} aria-haspopup="dialog" aria-label={label}
        onClick={(event) => onPick(event, person.id)}>{body}</a>
    </li>
  );
}
