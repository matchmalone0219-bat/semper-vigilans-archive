import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";
const jiti = createJiti(import.meta.url);
const { isElementCommitted } = await jiti.import("../src/lib/dom-hydrated.ts");

function elementWithBoundary({
  activeRoot = true,
  dehydrated = false,
  staleAlternate = false,
} = {}) {
  const root = {},
    otherRoot = {};
  root.alternate = otherRoot;
  otherRoot.alternate = root;
  root.stateNode = { current: activeRoot ? root : otherRoot };
  const boundary = {
    return: root,
    memoizedState: dehydrated ? { dehydrated: {} } : null,
    alternate: { memoizedState: staleAlternate ? { dehydrated: {} } : null },
  };
  return { __reactFiberTest: { return: boundary } };
}

test("SSR markup stays untouched before its route commits", () => {
  assert.equal(isElementCommitted({}), false);
  assert.equal(isElementCommitted(elementWithBoundary({ dehydrated: true })), false);
});

test("hydrated route children remain committed across a root buffer switch", () => {
  assert.equal(isElementCommitted(elementWithBoundary()), true);
  // Observed after refreshing a lazy route: the live child list is reused, but
  // return pointers reach the old root and its alternate still remembers SSR.
  assert.equal(
    isElementCommitted(elementWithBoundary({ activeRoot: false, staleAlternate: true })),
    true,
  );
});

test("a pending boundary is not made ready by a hydrated alternate", () => {
  assert.equal(
    isElementCommitted(elementWithBoundary({ activeRoot: false, dehydrated: true })),
    false,
  );
});
