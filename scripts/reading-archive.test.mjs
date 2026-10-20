import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";
import { resolve } from "node:path";
const jiti = createJiti(import.meta.url, { alias: { "@": resolve("src") } });
const { readingLabel, validReadingHref, parseReadingArchive, emptyReadingArchive, rememberReading, toggleSavedReading, SAVED_LIMIT, RECENT_LIMIT } = jiti(resolve("src/lib/reading-archive.ts"));
const position = (href, updated = 1) => ({ href, y: 550, anchor: "biography", offset: 125, updated });
test("reading archive rejects malformed storage, external links, invalid dossiers and unsafe positions", () => {
  for (const raw of [null, "{", "{}", '{"version":2}']) assert.deepEqual(parseReadingArchive(raw), emptyReadingArchive());
  for (const href of ["//example.com", "https://example.com", "/search?q=test", "/cases#case-01-mitchell", "/cases#journal-nov-06", "/people/unknown", "/places/missing", "/roots#javascript:alert(1)", "/roots\\example", "/recap\n", "/rataalada"]) assert.equal(validReadingHref(href), false, href);
  const raw = { version: 1, saved: [position("/people/bruce"), position("/people/bruce"), position("//example.com"), { ...position("/roots"), y: -1 }, { ...position("/recap"), offset: null }], recent: [position("/roots#cinema"), position("/roots#comics")] };
  const parsed = parseReadingArchive(JSON.stringify(raw));
  assert.equal(parsed.saved.length, 1);
  assert.equal(parsed.recent.length, 1);
  assert.equal(parsed.recent[0].href, "/roots#cinema");
});
test("saving toggles exact positions and recent reading keeps one latest position per page within limits", () => {
  let archive = emptyReadingArchive();
  const a = position("/roots#cinema");
  archive = toggleSavedReading(archive, a);
  archive = toggleSavedReading(archive, position("/roots#comics"));
  assert.equal(archive.saved.length, 2);
  archive = toggleSavedReading(archive, a);
  assert.equal(archive.saved.length, 1);
  archive = rememberReading(archive, a);
  archive = rememberReading(archive, position("/roots#comics", 2));
  assert.equal(archive.recent.length, 1);
  assert.equal(archive.recent[0].updated, 2);
  for (let i = 0; i < 90; i++) archive = toggleSavedReading(archive, position(`/roots#entry-${i}`));
  assert.equal(archive.saved.length, SAVED_LIMIT);
  for (let i = 0; i < 20; i++) archive = rememberReading(archive, position(`/people/person-${i}`));
  assert.equal(archive.recent.length, RECENT_LIMIT);
  assert.equal(archive.recent[0].href, "/people/person-19");
});
test("library labels reuse bilingual people, places, case, source work and timeline titles", () => {
  for (const href of ["/people/bruce#biography", "/places/cave", "/places#case-01-mitchell", "/gear#chest-blade", "/roots#cinema", "/recap#timeline-seawall-siege"]) {
    assert.ok(validReadingHref(href));
    const zh = readingLabel(href, "zh"), en = readingLabel(href, "en");
    assert.ok(zh.title && en.title && zh.page && en.page);
    assert.notEqual(zh.title, en.title, href);
  }
  assert.equal(readingLabel("/people/bruce", "en").title, "Bruce Wayne");
});

test("saved news, interview and collectible entries use their own source titles instead of identical page labels", () => {
  const { LOG } = jiti(resolve("src/data/film.ts"));
  const { INTERVIEWS } = jiti(resolve("src/data/interviews.ts"));
  const { MERCH } = jiti(resolve("src/lib/merch.ts"));
  for (const href of [`/dossier#${LOG[0].id}`, `/interviews#${INTERVIEWS[0].id}`, `/merch#${MERCH[0].items[0].id}`]) for (const locale of ["zh", "en"]) {
    const record = readingLabel(href, locale);
    assert.ok(record.chapter);
    assert.notEqual(record.title, record.page);
  }
});
