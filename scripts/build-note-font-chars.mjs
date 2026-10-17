// Collects every character drawn in the handwritten "SV Note" face (gear note slips,
// gear cross-references, person-file cross-references) into src/assets/fonts/long-cang-note-chars.txt.
// Then rebuild the subset:
//   pyftsubset LongCang-Regular.ttf --text-file=src/assets/fonts/long-cang-note-chars.txt \
//     --flavor=woff2 --layout-features='*' --output-file=src/assets/fonts/long-cang-note-subset.woff2
import { writeFileSync } from "node:fs";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const archive = await jiti.import("../src/lib/gear-archive.ts");
const tools = await jiti.import("../src/lib/gear-tools.ts");
const body = await jiti.import("../src/lib/gear-body-records.ts");
const people = await jiti.import("../src/lib/person-dossiers.ts");

const texts = [];
const gear = [archive.SUIT_OVERVIEW, ...archive.LOADOUT, ...archive.VEHICLES, ...tools.TOOLS, ...Object.values(body.BODY_PART_RECORDS)];
for (const record of gear) {
  for (const plate of record.plates) if (plate.annotation) texts.push(plate.annotation.text.zh, plate.annotation.text.en);
  for (const link of record.related ?? []) texts.push(link.label.zh, link.label.en);
}
for (const dossier of Object.values(people.PERSON_DOSSIERS)) for (const link of dossier.links) texts.push(link.label.zh, link.label.en);
// Workbench paper tags: each tagged piece's name and category, plus the tag stamp.
const workshop = await jiti.import("../src/lib/gear-workshop.ts");
const bench = await jiti.import("../src/lib/gear-workbench-data.ts");
for (const record of [bench.WORKBENCH_JOURNAL, ...tools.TOOLS, ...workshop.WORKSHOP]) {
  if (bench.WORKBENCH_TAGS[record.id]) texts.push(record.name.zh, record.name.en, record.category.zh, record.category.en);
}
texts.push(bench.WORKBENCH_COPY.inspected.zh, bench.WORKBENCH_COPY.inspected.en);
// Fixed strings rendered in the hand by person-dossier.tsx.
texts.push("→ 完整人物页：出场、关系与地点", "Full person page: appearances, relations, places");

const chars = new Set(texts.join(""));
for (let c = 32; c < 127; c++) chars.add(String.fromCharCode(c));
for (const c of "，。、；：？！“”‘’（）《》—…·→") chars.add(c);
writeFileSync(new URL("../src/assets/fonts/long-cang-note-chars.txt", import.meta.url), [...chars].sort().join("") + "\n");
console.log(`${chars.size} characters`);
