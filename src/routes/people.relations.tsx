// The character network on its own page (10-23): the map at the height of the screen; a person opens as their paper
// file over it (#file-<id>), whose relations can be followed from file to file. The film dossier keeps a short entry
// that points here.
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/film";
import { useI18n } from "@/lib/i18n";
import { personFile } from "@/lib/person-file-view";
import { FILE_NUMBERS, usePersonFile } from "@/lib/use-person-file";
import { RelationMap } from "@/components/relation-map";
import { PersonDossierModal } from "@/components/person-dossier";

export const Route = createFileRoute("/people/relations")({
  head: () => ({
    meta: [{ title: pageTitle("人物关系网") }],
  }),
  component: RelationsPage,
});

function RelationsPage() {
  const { locale } = useI18n();
  const zh = locale === "zh";
  const { openPerson, openFile, closeFile } = usePersonFile();

  return (
    <main className="archive-refined relations-page">
      <header className="border-b border-fg/10">
        <div className="mx-auto max-w-6xl px-4 pt-24 pb-6 sm:px-6 sm:pt-28">
          <p className="font-display text-sm font-semibold tracking-[0.36em] text-blood uppercase">Files / Network</p>
          <h1 className="mt-3 font-sans text-4xl font-black tracking-tight sm:text-5xl">{zh ? "人物关系网" : "Character Network"}</h1>
          <p className="mt-3 max-w-[42em] text-pretty text-sm leading-relaxed text-muted">
            {zh ? (
              <>
                血缘、同盟、雇佣与敌对关系汇成一张网。拖动、缩放（手机上双指）查看，点关系连线看来龙去脉；点人物调阅其档案，档案里的关系可以一份接一份翻下去。按阵营查阅请回到{" "}
                <Link to="/people" className="text-fg underline-offset-4 hover:underline">人物名册</Link>。
              </>
            ) : (
              <>
                Blood, alliance, employment and enmity in one network. Drag and zoom (pinch on a phone), select a line to read
                how two people are tied, select a person to pull their file and follow its relations from file to file. To
                browse by faction, return to the{" "}
                <Link to="/people" className="text-fg underline-offset-4 hover:underline">character roster</Link>.
              </>
            )}
          </p>
        </div>
      </header>
      <section id="relations" className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-label={zh ? "人物关系网" : "Character Network"}>
        <h2 className="sr-only">{zh ? "交互式人物关系图谱" : "Interactive Character Network"}</h2>
        <RelationMap page onOpenFile={openFile} />
      </section>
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
