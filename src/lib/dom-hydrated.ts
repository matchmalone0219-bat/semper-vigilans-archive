type FiberLike = {
  return?: FiberLike | null;
  alternate?: FiberLike | null;
  memoizedState?: { dehydrated?: unknown } | null;
  stateNode?: { current?: FiberLike | null } | null;
};

/**
 * Returns true once React has finished hydrating and committing `el` into the
 * active root tree. Prevents root-level DOM observers (ScrollReveal, HashTarget)
 * from mutating attributes on SSR elements while lazy routes are still hydrating,
 * while remaining true across subsequent double-buffered React commits.
 */
export function isElementCommitted(el: Element): boolean {
  const fiberKey = Object.keys(el).find((key) => key.startsWith("__reactFiber"));
  if (!fiberKey) return false;
  let fiber = (el as unknown as Record<string, unknown>)[fiberKey] as FiberLike | null | undefined;
  if (!fiber) return false;

  let selfDehydrated = false;
  while (fiber.return) {
    if (fiber.memoizedState?.dehydrated != null) selfDehydrated = true;
    fiber = fiber.return;
  }

  const currentRoot = fiber.stateNode?.current;
  if (!currentRoot) {
    return document.documentElement.dataset.hydrated === "true";
  }
  if (currentRoot === fiber) {
    return !selfDehydrated;
  }
  if (currentRoot.alternate === fiber) {
    // React can reuse a committed child list while its return pointers still
    // reach the other root buffer. Inspect the DOM-attached path above: the
    // alternate Suspense boundary may retain its old SSR dehydration marker.
    return !selfDehydrated;
  }
  return false;
}
