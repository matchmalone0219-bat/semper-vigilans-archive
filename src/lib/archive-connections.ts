import { WORKSHOP } from "@/lib/gear-workshop";
import { CASE_FILES } from "@/lib/cases";
import { PEOPLE, getPerson } from "@/lib/people";
import { PLACES, PLACE_MAP } from "@/lib/places";
import { SUIT_OVERVIEW, VEHICLES, LOADOUT } from "@/lib/gear-archive";
import { TOOLS } from "@/lib/gear-tools";
import { getLocalizedPerson } from "@/lib/i18n/people-en";
import { getLocalizedPlace } from "@/lib/i18n/places-en";
import { CASE_FILES_EN } from "@/lib/i18n/cases-en";

export type ArchiveKey = `${"person" | "place" | "case" | "gear"}:${string}`;
export type ArchivePreview = {
  key: ArchiveKey;
  kind: "person" | "place" | "case" | "gear";
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  image?: string;
};

// Participants and locations named in the existing case files and their evidence.
// A link denotes involvement, not a claim that a person committed the crime.
export const CASE_CONNECTIONS: Record<string, ArchiveKey[]> = {
  "case-01-mitchell": ["person:mitchell", "person:edward", "person:bruce", "person:gordon", "person:annika", "place:iceberg"],
  "case-02-savage": ["person:savage", "person:edward", "person:bruce", "person:gordon"],
  "case-03-colson": ["person:colson", "person:edward", "person:bruce", "person:carmine"],
  "case-04-annika": ["person:annika", "person:selina", "person:carmine", "person:mitchell", "place:iceberg"],
  "case-05-flood": ["person:edward", "person:bruce", "person:bella", "place:seawall", "place:gsg", "place:arkham", "gear:light-flare"],
};
const GEAR_CONNECTIONS: Record<string, ArchiveKey[]> = {
  suit: ["person:bruce", "place:cave"],
  "drifter-kit": ["person:bruce", "place:cave"],
  batcycle: ["person:bruce", "place:cave"],
  drifter: ["person:bruce", "place:cave"],
  "light-flare": ["person:bruce", "place:gsg", "case:case-05-flood"],
};
const gearRecords = [SUIT_OVERVIEW, ...LOADOUT, ...TOOLS, ...VEHICLES, ...WORKSHOP];

export function getArchivePreview(key: ArchiveKey, locale: "zh" | "en"): ArchivePreview | null {
  const [kind, id] = key.split(":");
  if (kind === "person") {
    const raw = getPerson(id);
    if (!raw) return null;
    const person = getLocalizedPerson(raw, locale);
    return { key, kind, id, title: person.name, subtitle: person.sub, summary: person.sections[0]?.body ?? person.bio[0] ?? "", image: person.stills[0] ?? person.portrait?.src };
  }
  if (kind === "place") {
    const raw = PLACE_MAP[id];
    if (!raw) return null;
    const place = getLocalizedPlace(raw, locale);
    return { key, kind, id, title: place.name, subtitle: place.also, summary: place.body[0] ?? "", image: place.image };
  }
  if (kind === "case") {
    const record = CASE_FILES.find(item => item.id === id);
    if (!record) return null;
    const en = CASE_FILES_EN[id];
    return { key, kind, id, title: locale === "en" ? record.titleEn : record.title, subtitle: locale === "en" ? en.location : record.location, summary: locale === "en" ? en.summary : record.summary, image: record.image };
  }
  if (kind === "gear") {
    const item = gearRecords.find(item => item.id === id);
    if (!item) return null;
    return { key, kind, id, title: item.name[locale], subtitle: item.category[locale], summary: item.summary[locale], image: item.plates[0]?.preview ?? item.plates[0]?.src };
  }
  return null;
}

export function connectedArchives(key: ArchiveKey): ArchiveKey[] {
  const result = new Set<ArchiveKey>();
  const connect = (a: ArchiveKey, b: ArchiveKey) => {
    if (a === key) result.add(b);
    if (b === key) result.add(a);
  };
  // Reuse both existing directions of character/location associations.
  for (const person of PEOPLE) for (const place of person.places) connect(`person:${person.id}`, `place:${place}`);
  for (const place of PLACES) for (const person of place.people) connect(`place:${place.id}`, `person:${person}`);
  for (const [id, links] of Object.entries(CASE_CONNECTIONS)) for (const link of links) connect(`case:${id}`, link);
  for (const [id, links] of Object.entries(GEAR_CONNECTIONS)) for (const link of links) connect(`gear:${id}`, link);
  result.delete(key);
  return [...result];
}
