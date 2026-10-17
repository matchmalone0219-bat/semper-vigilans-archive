import test from "node:test";
import assert from "node:assert/strict";
import { resolve, dirname } from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@": resolve(root, "src") } });
const { connectedArchives, getArchivePreview, CASE_CONNECTIONS } = jiti(resolve(root, "src/lib/archive-connections.ts"));
const { PEOPLE } = jiti(resolve(root, "src/lib/people.ts"));
const { PLACES } = jiti(resolve(root, "src/lib/places.ts"));
const { CASE_FILES } = jiti(resolve(root, "src/lib/cases.ts"));
const { CASE_FILES_EN } = jiti(resolve(root, "src/lib/i18n/cases-en.ts"));

test("connected archives have valid bilingual destinations, local images and reciprocal connections", () => {
  const keys = [...PEOPLE.map(item => `person:${item.id}`), ...PLACES.map(item => `place:${item.id}`), ...CASE_FILES.map(item => `case:${item.id}`), ...["suit", "drifter-kit", "batcycle", "drifter", "light-flare"].map(id => `gear:${id}`)];
  for (const key of keys) {
    const neighbors = connectedArchives(key);
    assert.equal(new Set(neighbors).size, neighbors.length);
    assert.ok(!neighbors.includes(key));
    for (const neighbor of neighbors) {
      assert.ok(connectedArchives(neighbor).includes(key), `${key} → ${neighbor} has a return path`);
      for (const locale of ["zh", "en"]) {
        const preview = getArchivePreview(neighbor, locale);
        assert.ok(preview?.title && preview.summary, `${neighbor} has a ${locale} preview`);
        if (preview.image) assert.ok(existsSync(resolve(root, "public", preview.image.slice(1))));
      }
    }
  }
  assert.ok(connectedArchives("person:edward").includes("case:case-05-flood"));
  assert.ok(connectedArchives("case:case-05-flood").includes("place:seawall"));
  assert.ok(connectedArchives("place:cave").includes("gear:suit"));
  assert.ok(!CASE_CONNECTIONS["case-04-annika"].includes("person:edward"), "Annika's murderer is not conflated with the Riddler");
});

test("case previews reuse the original Chinese and English summaries without editorial replacement", () => {
  for (const record of CASE_FILES) {
    assert.equal(getArchivePreview(`case:${record.id}`, "zh").summary, record.summary);
    assert.equal(getArchivePreview(`case:${record.id}`, "en").summary, CASE_FILES_EN[record.id].summary);
  }
  assert.equal(getArchivePreview("person:missing", "zh"), null);
  assert.deepEqual(connectedArchives("place:missing"), []);
});
