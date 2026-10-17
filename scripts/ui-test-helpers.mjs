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
    const response = await goto(url, options);
    await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", undefined, { timeout });
    return response;
  };
  return page;
}
