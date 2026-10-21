import test from "node:test";
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { createJiti } from "jiti";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@": resolve(root, "src") } });
const { GOTHAM, RECAPS } = jiti(resolve(root, "src/data/recap.ts"));
const { GOTHAM_ERAS_EN } = jiti(resolve(root, "src/lib/i18n/recap-en.ts"));
const { TIMELINE_CONNECTIONS, TIMELINE_EVENTS, localizeTimelineEvent, timelineEventFromHash } = jiti(resolve(root, "src/lib/timeline-connections.ts"));
const { LOG } = jiti(resolve(root, "src/data/film.ts"));
const { INTERVIEWS } = jiti(resolve(root, "src/data/interviews.ts"));
const { getArchivePreview } = jiti(resolve(root, "src/lib/archive-connections.ts"));

test("every timeline event keeps its original chronology, words, source and stable unique anchor", () => {
  const beats = GOTHAM.flatMap(era => era.beats);
  assert.equal(TIMELINE_EVENTS.length, beats.length);
  assert.equal(Object.keys(TIMELINE_CONNECTIONS).length, beats.length);
  assert.equal(new Set(TIMELINE_EVENTS.map(event => event.id)).size, beats.length);
  for (let index = 0; index < beats.length; index++) {
    const event = TIMELINE_EVENTS[index];
    assert.equal(TIMELINE_CONNECTIONS[beats[index].title]?.id, event.id);
    for (const [field, value] of Object.entries(beats[index])) assert.deepEqual(event[field], value);
    assert.match(event.id, /^[a-z0-9-]+$/);
    assert.equal(timelineEventFromHash(`#timeline-${event.id}`), event);
    const localized = localizeTimelineEvent(event, "en");
    for (const [field, value] of Object.entries(GOTHAM_ERAS_EN[event.eraIndex].beats[event.beatIndex])) assert.equal(localized[field], value);
    assert.equal(localized.id, event.id);
    assert.deepEqual(localized.archives, event.archives);
  }
  assert.equal(timelineEventFromHash("gotham-timeline"), undefined);
  assert.equal(timelineEventFromHash("timeline-missing"), undefined);
});

test("each localized timeline era has exactly one translation per event", () => {
  assert.equal(Object.keys(GOTHAM_ERAS_EN).length, GOTHAM.length);
  for (const [index, era] of GOTHAM.entries()) {
    assert.equal(GOTHAM_ERAS_EN[index].beats.length, era.beats.length, `era ${index}: translation order must preserve event-to-source pairing`);
  }
});

test("timeline relations use existing bilingual dossiers and local imagery without guessing unpublished roles or equipment versions", () => {
  for (const event of TIMELINE_EVENTS) {
    assert.equal(new Set(event.archives).size, event.archives.length);
    for (const key of event.archives) for (const locale of ["zh", "en"]) {
      const record = getArchivePreview(key, locale);
      assert.ok(record?.title && record.summary, `${event.id}: ${key} ${locale}`);
      if (record.image) assert.ok(existsSync(resolve(root, "public", record.image.slice(1))), record.image);
    }
    if (event.eraIndex === 6) assert.ok(!event.archives.some(key => key.startsWith("gear:")), "Part II shoots do not reuse 2022 gear as sequel equipment");
  }
  assert.deepEqual(TIMELINE_EVENTS.find(event => event.id === "part-two-cast").archives, []);
  assert.ok(TIMELINE_EVENTS.find(event => event.id === "flood-rescue").archives.includes("gear:chest-blade"));
  assert.ok(TIMELINE_EVENTS.find(event => event.id === "seawall-siege").archives.includes("case:case-05-flood"));
});

test("each event source reaches an existing work, production log or interview record", () => {
  for (const event of TIMELINE_EVENTS) {
    if (event.recapId) assert.ok(RECAPS.some(work => work.id === event.recapId));
    if (event.href === "/dossier") assert.ok(LOG.some(log => log.id === event.hash), event.hash);
    if (event.href === "/interviews") assert.ok(INTERVIEWS.some(interview => interview.id === event.hash), event.hash);
  }
});
