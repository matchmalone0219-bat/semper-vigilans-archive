import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FACTIONS, STATUS_LABEL } from "@/lib/relations";
import { PEOPLE } from "@/lib/people";
import { cn } from "@/lib/cn";
import { pageTitle } from "@/lib/film";
import { useI18n } from "@/lib/i18n";
import { FACTIONS_EN, PEOPLE_EN } from "@/lib/i18n/people-en";
import { PERSON_DOSSIERS } from "@/lib/person-dossiers";
import { PersonDossierModal } from "@/components/person-dossier";

// Catalogue number printed on each person file tab.
const FILE_NUMBERS = new Map(PEOPLE.map((p, index) => [p.id, `SV-PE-${String(index + 1).padStart(3, "0")}`]));

export const Route = createFileRoute("/people/")({
  head: () => ({
    meta: [{ title: pageTitle("人物名册") }],
  }),
  component: PeopleIndex,
});

function PeopleIndex() {
  const { locale, t } = useI18n();
  // People with an art-book file open it as a case-file dialog; #file-<id> deep-links to it.
  const [openId, setOpenId] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(window.location.hash.replace(/^#file-/, ""));
      setOpenId(window.location.hash.startsWith("#file-") && PERSON_DOSSIERS[id] ? id : null);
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
  const openPerson = openId ? PEOPLE.find((p) => p.id === openId) : null;

  return (
    <main className="archive-refined people-page">
      <header className="relative isolate overflow-hidden border-b border-fg/10">
        <img
          src="/media/rooftop.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/40" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="font-display text-sm font-semibold tracking-[0.36em] text-blood uppercase">
            Files / People
          </p>
          <h1 className="mt-3 font-sans text-5xl font-black tracking-tight sm:text-6xl">
            {locale === "zh" ? "人物" : "Character Archive"}
          </h1>
          <p className="mt-4 max-w-[42em] text-pretty leading-relaxed text-muted">
            {locale === "zh" ? (
              <>
                收录哥谭各派系核心角色的生平履历与出场档案。点击角色卡片可查看详细生平背景与出场记录；查看全景人物关系网络请前往{" "}
                <Link
                  to="/dossier"
                  hash="relations"
                  className="text-fg underline-offset-4 hover:underline"
                >
                  电影档案 · 人物关系
                </Link>
                。
              </>
            ) : (
              <>
                Comprehensive dossiers of key figures across Gotham&apos;s factions. Select any card to review full biographical records and appearances. For the tactical relationship map, visit{" "}
                <Link
                  to="/dossier"
                  hash="relations"
                  className="text-fg underline-offset-4 hover:underline"
                >
                  Dossier · Character Network
                </Link>
                .
              </>
            )}
          </p>
        </div>
      </header>

      {FACTIONS.map((faction) => {
        const members = PEOPLE.filter((p) => p.faction === faction.id);
        const enFaction = FACTIONS_EN[faction.id];
        return (
          <section key={faction.id} className="border-t border-fg/10">
            <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
              <h2 data-reveal className="font-display text-sm font-semibold tracking-[0.28em] text-blood uppercase">
                {locale === "zh" ? faction.label : (enFaction?.label ?? faction.label)}
              </h2>
              <p data-reveal className="mt-2 max-w-[42em] text-pretty text-sm text-muted">
                {locale === "zh" ? faction.note : (enFaction?.note ?? faction.note)}
              </p>
              <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((p) => {
                  const enPerson = PEOPLE_EN[p.id];
                  const pName = locale === "zh" ? p.name : (enPerson?.name ?? p.name);
                  const pSub = locale === "zh" ? p.sub : (enPerson?.sub ?? p.sub);
                  const pActor = locale === "zh" ? p.actor : (enPerson?.actor ?? p.actor);
                  const pStatus = locale === "zh" ? STATUS_LABEL[p.status] : t.meta.status[p.status];

                  return (
                    <li key={p.id} className="archive-record min-w-0">
                      <RosterEntry
                        id={p.id}
                        hasFile={Boolean(PERSON_DOSSIERS[p.id])}
                        onOpen={openFile}
                        label={locale === "zh" ? `打开人物档案：${pName}` : `Open the file on ${pName}`}
                      >
                        {p.portrait ? (
                          <img
                            src={p.portrait.src}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className={cn(
                              "size-20 shrink-0 object-cover sm:size-24",
                              (p.status === "dead" || p.status === "rumor") && "grayscale",
                            )}
                          />
                        ) : null}
                        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                          <p className="font-display text-xs font-semibold tracking-[0.12em] text-faint uppercase">
                            {pSub}
                          </p>
                          <h3 className="mt-1 font-sans text-2xl font-black tracking-tight">
                            {pName}
                          </h3>
                          {pActor ? <p className="mt-1 text-sm text-muted">{pActor}</p> : null}
                          <p className="mt-2 text-xs leading-relaxed text-muted">{pStatus}</p>
                          {PERSON_DOSSIERS[p.id] ? (
                            <p className="mt-1 font-mono text-xs tracking-[0.12em] text-blood uppercase">
                              {locale === "zh" ? "设定集档案" : "Art-book file"}
                            </p>
                          ) : null}
                        </span>
                      </RosterEntry>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        );
      })}
      {openPerson && PERSON_DOSSIERS[openPerson.id] ? (
        <PersonDossierModal
          person={openPerson}
          dossier={PERSON_DOSSIERS[openPerson.id]!}
          fileNo={FILE_NUMBERS.get(openPerson.id) ?? "SV-PE"}
          locale={locale}
          onClose={closeFile}
        />
      ) : null}
    </main>
  );
}

function RosterEntry({ id, hasFile, onOpen, label, children }: { id: string; hasFile: boolean; onOpen: (id: string) => void; label: string; children: React.ReactNode }) {
  const className = "archive-row-link flex h-full w-full items-start gap-4 py-6 text-left sm:gap-5";
  return hasFile ? (
    <a href={`#file-${id}`} className={className} aria-haspopup="dialog" aria-label={label} onClick={(event) => { event.preventDefault(); onOpen(id); }}>
      {children}
    </a>
  ) : (
    <Link to="/people/$id" params={{ id }} className={className}>
      {children}
    </Link>
  );
}
