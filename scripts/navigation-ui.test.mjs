import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4192";

async function focused(locator) {
  await locator.page().waitForFunction(el => el === document.activeElement, await locator.elementHandle(), { timeout: 5000 });
}

test("mobile navigation and long-page keyboard controls", { timeout: 120000 }, async t => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4192", "--strictPort"], {
    cwd: root, stdio: "pipe", detached: true, env: { ...process.env, BROWSER: "none" },
  });
  let log = "";
  for (const stream of [server.stdout, server.stderr]) stream.on("data", chunk => { log = (log + chunk).slice(-4000); });
  let browser;
  t.after(async () => {
    await browser?.close();
    if (server.pid) {
      try { process.kill(-server.pid, "SIGKILL"); }
      catch { server.kill("SIGKILL"); }
    }
  });
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(log);
    if (log.includes(`Local:   ${base}/`)) {
      try { ready = (await fetch(base)).ok; } catch { /* Preview is starting. */ }
    }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, log);
  browser = await chromium.launch({ headless: true });
  const newPage = async (width = 390, locale = "zh") => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce" }));
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.addInitScript(locale => localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 })), locale);
    page.setDefaultTimeout(10000);
    return page;
  };

  for (const [width, locale] of [[390, "zh"], [320, "en"]]) {
    await t.test(`${width}px ${locale} menu shows primary links and expands one group at a time`, async () => {
      const page = await newPage(width, locale);
      await page.goto(base, { waitUntil: "networkidle" });
      const trigger = page.getByRole("button", { name: locale === "zh" ? "打开菜单" : "Open menu", exact: true });
      await trigger.click();
      const menu = page.getByRole("dialog", { name: locale === "zh" ? "站点导航" : "Site navigation", exact: true });
      const close = menu.getByRole("button", { name: locale === "zh" ? "关闭菜单" : "Close menu", exact: true });
      await focused(close);
      const nav = menu.getByRole("navigation");
      assert.equal(await nav.locator('a:visible').count(), 4, "home menu starts with four primary destinations");
      const groups = nav.locator('button[aria-expanded]');
      await groups.nth(0).click();
      assert.equal(await groups.nth(0).getAttribute("aria-expanded"), "true");
      await groups.nth(1).click();
      assert.equal(await groups.nth(0).getAttribute("aria-expanded"), "false");
      assert.equal(await groups.nth(1).getAttribute("aria-expanded"), "true");
      assert.ok(await nav.locator('a:visible').count() < 20, "the complete 42-link catalog is not simultaneously expanded");
      for (const link of await nav.locator('a:visible').all()) {
        assert.ok((await link.boundingBox()).height >= 44, "mobile link target is at least 44px high");
      }
      for (const key of ["Tab", "Shift+Tab"]) {
        for (let i = 0; i < 18; i++) {
          await page.keyboard.press(key);
          assert.equal(await menu.evaluate(el => el.contains(document.activeElement)), true);
        }
      }
      await close.focus();
      const bounds = await close.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width && bounds.y >= 0);
      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "detached" });
      await focused(trigger);
      assert.equal(await page.evaluate(() => document.body.style.pointerEvents), "");
      await trigger.click();
      await menu.locator('nav a[href="/dossier"]').first().click();
      await page.waitForURL(url => url.pathname === "/dossier");
      await menu.waitFor({ state: "detached" });
      await page.close();
    });
  }

  await t.test("current section expands automatically; same-page links and desktop resize close the menu", async () => {
    const page = await newPage(390, "en");
    await page.goto(`${base}/craft`, { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: "Open menu", exact: true });
    await trigger.click();
    const menu = page.getByRole("dialog", { name: "Site navigation" });
    const panel = menu.locator("#mobile-nav-craft");
    assert.equal(await panel.isVisible(), true);
    assert.equal(await menu.locator('nav button[aria-expanded="true"]').count(), 1);
    await menu.locator('nav a[href="/craft"]').first().click();
    await menu.waitFor({ state: "detached" });
    await focused(trigger);
    await trigger.click();
    await menu.waitFor();
    await page.setViewportSize({ width: 1024, height: 844 });
    await menu.waitFor({ state: "detached" });
    await page.waitForFunction(() => document.body.style.pointerEvents !== "none");
    assert.equal(await page.locator("#site-main-content").getAttribute("aria-hidden"), null);
    await page.close();
  });

  await t.test("skip link bypasses navigation; hidden back-to-top is absent from keyboard and accessibility paths", async () => {
    const page = await newPage(1280, "en");
    await page.goto(`${base}/gallery`, { waitUntil: "networkidle" });
    assert.equal(await page.getByRole("button", { name: /^Back to top/ }).count(), 0);
    const hiddenTop = page.getByRole("button", { name: /^Back to top/, includeHidden: true });
    assert.equal(await hiddenTop.getAttribute("tabindex"), "-1");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content", exact: true });
    await focused(skip);
    assert.ok((await skip.boundingBox()).y >= 0, "keyboard focus reveals the skip link");
    await page.keyboard.press("Enter");
    await focused(page.locator("#site-main-content"));
    await page.keyboard.press("Tab");
    assert.equal(await page.locator("#site-main-content").evaluate(el => el.contains(document.activeElement)), true);
    await page.evaluate(() => window.scrollTo({ top: 800, behavior: "instant" }));
    const top = page.getByRole("button", { name: /^Back to top/ });
    await top.waitFor();
    await top.click();
    await page.waitForFunction(() => scrollY === 0);
    await focused(page.locator("#site-main-content"));
    await page.waitForFunction(() => document.querySelector('button[title^="Back to top"]')?.getAttribute("aria-hidden") === "true");
    await page.close();
  });

  await t.test("chapter centering changes only the horizontal scroller and honors reduced motion", async () => {
    const page = await newPage(390);
    await page.goto(`${base}/merch`, { waitUntil: "networkidle" });
    const nav = page.getByRole("navigation", { name: "周边品类章节", exact: true });
    const container = nav.locator(":scope > div");
    const before = await page.evaluate(() => {
      const target = document.getElementById("miniatures");
      window.scrollTo({ top: scrollY + target.getBoundingClientRect().top - innerHeight * 0.25, behavior: "instant" });
      return scrollY;
    });
    await page.waitForFunction(el => el.scrollLeft > 0, await container.elementHandle());
    assert.equal(await page.evaluate(() => scrollY), before, "automatic chapter centering does not move the reading position");
    const active = nav.locator('a[href="#miniatures"]');
    await page.waitForFunction(el => el.getAttribute("aria-current") === "true", await active.elementHandle());
    const bounds = await active.boundingBox();
    const scroller = await container.boundingBox();
    assert.ok(bounds.x >= scroller.x && bounds.x + bounds.width <= scroller.x + scroller.width && bounds.height >= 44);
    await page.close();
  });
});
