import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { STATUS_LABEL } from "@/lib/relations";
import { PEOPLE } from "@/lib/people";
import { pageTitle } from "@/lib/film";
import { useI18n } from "@/lib/i18n";
import { personFile } from "@/lib/person-file-view";
import { PersonDossierModal } from "@/components/person-dossier";
import { PeopleCabinet } from "@/components/people-cabinet";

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
  // Every person opens as a paper file (the art-book dossier where there is one); #file-<id> deep-links to it.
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
                收录哥谭各派系核心角色的生平履历与出场档案，按阵营分抽屉存放。拉开抽屉、点开档案夹即可调阅；查看全景人物关系网络请前往{" "}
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
                Files on key figures across Gotham&apos;s factions, one drawer per faction. Open a drawer and pull a folder to read the file. For the full relationship map, visit{" "}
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

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <PeopleCabinet
          locale={locale}
          fileNumbers={FILE_NUMBERS}
          statusLabel={(p) => (locale === "zh" ? STATUS_LABEL[p.status] : t.meta.status[p.status])}
          onOpen={openFile}
        />
      </div>
      {openPerson ? (
        <PersonDossierModal
          person={openPerson}
          dossier={personFile(openPerson, locale)}
          fileNo={FILE_NUMBERS.get(openPerson.id) ?? "SV-PE"}
          locale={locale}
          onClose={closeFile}
          onOpenPerson={openFile}
        />
      ) : null}
    </main>
  );
}
