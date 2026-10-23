// What a person's paper file shows (10-23): the art-book dossier where there is one; for everyone else a record
// file made from the roster's own entry, its biography, appearances, places and stills, so every folder in the
// cabinet opens the same kind of file.
import { PERSON_DOSSIERS, type Bilingual, type DossierLink, type PersonDossier } from "@/lib/person-dossiers";
import type { Person } from "@/lib/people";
import { PEOPLE_EN } from "@/lib/i18n/people-en";
import { PLACE_MAP } from "@/lib/places";
import { getLocalizedPlace } from "@/lib/i18n/places-en";

export type PersonFileView = Omit<PersonDossier, "source"> & {
  /** Art-book dossiers carry their source and count their evidence as art-book items. */
  artBook: boolean;
  /** Label for the alias row (record files put the person's role there). */
  aliasLabel?: Bilingual;
  source?: PersonDossier["source"];
};

const b = (zh: string, en: string): Bilingual => ({ zh, en });

export function personFile(person: Person, locale: "zh" | "en"): PersonFileView {
  const dossier = PERSON_DOSSIERS[person.id];
  if (dossier) return { ...dossier, artBook: true };

  // Chinese and English entries are written separately and do not always pair up section by section, so a record
  // file is built for the language on screen; both halves of each text hold that language.
  const en = PEOPLE_EN[person.id];
  const zh = locale === "zh";
  const one = (text: string): Bilingual => ({ zh: text, en: text });
  const name = zh ? person.name : (en?.name ?? person.name);
  const sections = (zh ? person.sections : (en?.sections ?? person.sections))
    .map((s) => ({ heading: one(s.heading), paragraphs: [one(s.body)] }));
  const appearances = zh ? person.appearances : (en?.appearances ?? person.appearances);
  if (appearances.length) {
    sections.push({
      heading: b("出场记录", "Appearances"),
      paragraphs: appearances.map((a) => one(zh ? `${a.work}：${a.note}` : `${a.work}: ${a.note}`)),
    });
  }
  const links: DossierLink[] = person.places.flatMap((id) => {
    const place = PLACE_MAP[id];
    if (!place) return [];
    const placeName = getLocalizedPlace(place, locale).name;
    return [{ label: one(zh ? `见 地点：${placeName}` : `See the location: ${placeName}`), href: `/places/${id}` }];
  });
  return {
    id: person.id,
    artBook: false,
    alias: one(zh ? person.sub : (en?.sub ?? person.sub)),
    aliasLabel: b("身份", "Role"),
    sections,
    links,
    evidence: person.stills.map((src, i) => ({
      src,
      preview: src,
      title: one(zh ? `${name} · 剧照 ${i + 1}` : `${name} · still ${i + 1}`),
      caption: one(name),
      stage: b("影片剧照", "Film still"),
    })),
  };
}
