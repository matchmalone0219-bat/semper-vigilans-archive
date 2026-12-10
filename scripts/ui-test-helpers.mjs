// Shared helpers for the Playwright UI tests.

/**
 * Make every `page.goto()` also wait until React has taken over the document.
 *
 * Each UI test starts a fresh `vite dev` server. On a cold server the server-rendered
 * HTML (with real-looking buttons) arrives seconds before hydration finishes, and a
 * click or key press in that window is silently lost. The app sets
 * `<html data-hydrated="true">` from its root component once it is interactive.
 */
export function waitForHydrationOnGoto(page, timeout = 60000) {
  const goto = page.goto.bind(page);
  page.goto = async (url, options) => {
    // Cold Vite compilation can outlive the action timeout. Preserve the
    // caller's navigation lifecycle, including streamed SSR and lazy imports.
    const response = await goto(url, {
      ...options,
      timeout: options?.timeout ?? timeout,
    });
    await page.waitForFunction(() => {
      if (document.documentElement.dataset.hydrated !== "true") return false;
      // Persisted language is applied after the root first mounts. A query for
      // English navigation must not run against the initial Chinese SSR markup.
      try {
        const locale = JSON.parse(localStorage.getItem("sv_lang") ?? "null")?.state?.locale;
        if (locale === "en" || locale === "zh") {
          return document.documentElement.lang === (locale === "en" ? "en" : "zh-CN");
        }
      } catch { /* Storage can be deliberately blocked by recovery tests. */ }
      return true;
    }, undefined, { timeout });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    return response;
  };
  return page;
}

/** Measure final layout after finite entrance animations, keeping ambient loops running. */
export async function waitForLayoutMotion(locator) {
  await locator.evaluate(async (element) => {
    const finite = element.getAnimations().filter(animation => animation.effect?.getTiming().iterations !== Infinity);
    await Promise.all(finite.map(animation => animation.finished.catch(() => {})));
  });
}
