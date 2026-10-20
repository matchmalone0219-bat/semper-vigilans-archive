import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createJiti } from "jiti";

const root = new URL("..", import.meta.url).pathname;
const jiti = createJiti(import.meta.url, { alias: { "@": `${root}src` } });
const { PERSON_DOSSIERS } = await jiti.import("../src/lib/person-dossiers.ts");
const { PEOPLE } = await jiti.import("../src/lib/people.ts");

test("person files cover the art book's character chapters and link out instead of retelling cases", () => {
  assert.deepEqual(Object.keys(PERSON_DOSSIERS).sort(), ["alfred", "bruce", "carmine", "edward", "gordon", "oz", "selina"]);
  for (const [id, file] of Object.entries(PERSON_DOSSIERS)) {
    assert.ok(PEOPLE.some((p) => p.id === id), `${id} is on the roster`);
    assert.match(file.source.url, /^https:\/\/alextoons\.com\/blog\//);
    assert.ok(file.sections.length > 0 && file.evidence.length > 0, id);
    for (const section of file.sections) {
      for (const quote of section.quotes ?? []) {
        assert.ok(quote.speaker.zh && quote.speaker.en, `${id}: every quote names its speaker`);
        assert.match(quote.text.en, /^“/, `${id}: quotes keep the original English wording`);
      }
    }
    for (const item of file.evidence) {
      assert.ok(existsSync(`${root}public${item.src}`) && existsSync(`${root}public${item.preview}`), item.src);
    }
  }
  assert.ok(PERSON_DOSSIERS.edward.links.some((link) => link.href === "/places#case-01-mitchell"), "the Riddler file points to the case files");
  assert.ok(PERSON_DOSSIERS.bruce.links.some((link) => link.href === "/gear#drifter-kit"), "Bruce links to the Drifter outfit");
});

test("the Drifter outfit links back to Bruce's file and carries the art-book account", async () => {
  const { TOOLS } = await jiti.import("../src/lib/gear-tools.ts");
  const drifter = TOOLS.find((item) => item.id === "drifter-kit");
  assert.deepEqual(drifter.related.map((link) => link.href), ["/people#file-bruce"]);
  assert.match(drifter.filmDetails[0].zh, /元年/);
  assert.match(drifter.designDetails[0].en, /dock workers in Manhattan/);
});
