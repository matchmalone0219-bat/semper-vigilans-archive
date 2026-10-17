import test from "node:test";
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@": resolve(root, "src") } });
const { parseInterviewFilters } = jiti(resolve(root, "src/lib/interview-filters.ts"));
const { parseMerchFilters, TOP_MAKERS } = jiti(resolve(root, "src/lib/merch-filters.ts"));
const { SPEAKERS } = jiti(resolve(root, "src/data/interviews.ts"));

test("interview URLs accept only existing project and speaker IDs", () => {
  for (const work of ["batman", "penguin", "part2"]) {
    for (const speaker of SPEAKERS) {
      assert.deepEqual(parseInterviewFilters({ work, speaker: speaker.id }), { work, speaker: speaker.id });
    }
  }
  for (const raw of [{}, { work: "all", speaker: "all" }, { work: [], speaker: {} }, { work: "unknown", speaker: "unknown" }]) {
    assert.deepEqual(parseInterviewFilters(raw), { work: undefined, speaker: undefined });
  }
});

test("collectible URLs preserve Unicode queries and supported makers, with a compact default", () => {
  for (const maker of TOP_MAKERS) {
    assert.deepEqual(parseMerchFilters({ q: "蝙蝠侠 & Batman", maker: maker.match, view: "grid" }), { q: "蝙蝠侠 & Batman", maker: maker.match, view: "grid" });
  }
  for (const raw of [{}, { q: "", maker: "all", view: "showcase" }, { q: [], maker: {}, view: {} }, { maker: "unknown", view: "unknown" }]) {
    assert.deepEqual(parseMerchFilters(raw), { q: undefined, maker: undefined, view: undefined });
  }
});
