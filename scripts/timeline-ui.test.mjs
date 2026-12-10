import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4196";
const jiti = createJiti(import.meta.url, { alias: { "@": resolve(root, "src") } });
const { TIMELINE_EVENTS, localizeTimelineEvent } = jiti(resolve(root, "src/lib/timeline-connections.ts"));
const { getArchivePreview } = jiti(resolve(root, "src/lib/archive-connections.ts"));
const hrefFor = key => { const [kind, id] = key.split(":"); return kind === "person" ? `/people/${id}` : kind === "place" ? `/places/${id}` : kind === "case" ? `/places#${id}` : `/gear#${id}`; };
const noOverflow = async page => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "no horizontal overflow");

test("timeline event selection links its original stories to the correct dossiers", { timeout: 120000 }, async t => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4196", "--strictPort"], { cwd: root, stdio: "pipe", detached: true, env: { ...process.env, BROWSER: "none" } });
  let log = "", browser;
  for (const stream of [server.stdout, server.stderr]) stream.on("data", chunk => { log = (log + chunk).slice(-4000); });
  t.after(async () => { await browser?.close(); try { process.kill(-server.pid, "SIGKILL"); } catch { server.kill("SIGKILL"); } });
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(log);
    if (log.includes(`Local:   ${base}/`)) { try { ready = (await fetch(base)).ok; } catch { /* not ready yet */ } }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, log);
  browser = await chromium.launch({ headless: true });
  const newPage = async (width, locale, reducedMotion = "reduce") => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width, height: 844 }, reducedMotion }));
    page.setDefaultTimeout(10000);
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.route("https://player.bilibili.com/**", route => route.fulfill({ contentType: "text/html", body: "<p>Video player</p>" }));
    await page.addInitScript(locale => localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 })), locale);
    return page;
  };
  const selectedPanel = (page, locale) => page.getByRole("region", { name: locale === "zh" ? "事件关联资料" : "Event connections", exact: true });
  for (const [width, locale] of [[1280, "zh"], [390, "zh"], [320, "en"]]) {
    await t.test(`${width}px ${locale}: seven eras, original records, changing relations, keyboard, refresh and return`, async () => {
      const page = await newPage(width, locale);
      await page.goto(`${base}/recap#gotham-timeline`, { waitUntil: "networkidle" });
      assert.equal(await page.locator(".gotham-interactive-timeline > div > .space-y-14 > section").count(), 7);
      assert.equal(await page.locator("[data-timeline-event]").count(), TIMELINE_EVENTS.length);
      for (const raw of TIMELINE_EVENTS) {
        const event = localizeTimelineEvent(raw, locale);
        const button = page.locator(`[data-timeline-event="${event.id}"]`);
        const text = await button.innerText();
        assert.ok(text.includes(event.when) && text.includes(event.title) && text.includes(event.line), `${event.id}: original event text`);
        const source = page.locator(`#timeline-${event.id} > .timeline-event-source`);
        assert.equal((await source.innerText()).trim(), event.source);
        if (event.href || event.recapId) assert.equal(await source.locator("a").getAttribute("href"), event.href ? `${event.href}#${event.hash}` : `#${event.recapId}`);
      }
      for (const id of ["wayne-murders", "wayne-terminus", "year-one-patrol", "year-one-issue-3", "seawall-siege", "flood-rescue", "crown-point-war", "victor-murder", "part-two-cast", "london-protests", "part-two-release"]) {
        const raw = TIMELINE_EVENTS.find(event => event.id === id);
        const event = localizeTimelineEvent(raw, locale);
        await page.evaluate(id => { const el = document.querySelector(`[data-timeline-event="${id}"]`); window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - 180, behavior: "instant" }); }, id);
        const button = page.locator(`[data-timeline-event="${id}"]`);
        const beforeY = (await button.boundingBox()).y;
        await button.click();
        await page.waitForURL(url => url.hash === `#timeline-${id}`);
        await page.waitForFunction(id => document.querySelector(`[data-timeline-event="${id}"]`)?.getAttribute("aria-pressed") === "true", id);
        assert.ok(Math.abs((await button.boundingBox()).y - beforeY) < 6, `${id}: selection preserves the visible event position (${beforeY} → ${(await button.boundingBox()).y})`);
        const panel = selectedPanel(page, locale);
        assert.equal(await panel.count(), 1, "only the responsive panel is exposed to accessibility");
        assert.equal(await panel.locator("h4").innerText(), event.title);
        const links = panel.locator(".archive-preview-link");
        assert.equal(await links.count(), event.archives.length);
        for (const key of event.archives) {
          const record = getArchivePreview(key, locale);
          const link = panel.locator(`a[href="${hrefFor(key)}"]`);
          assert.equal(await link.count(), 1);
          assert.ok((await link.innerText()).includes(record.title));
          assert.ok((await link.boundingBox()).height >= 44);
        }
        if (width === 1280) {
          const aside = await page.locator(".timeline-desktop-panel").boundingBox();
          assert.ok(aside.y >= 140 && aside.height <= 684, `${id}: ${JSON.stringify(aside)}`);
          assert.ok(aside.x > (await button.boundingBox()).x + (await button.boundingBox()).width);
        } else assert.ok(await panel.evaluate(el => !!el.closest('.timeline-event[data-active="true"]')));
        await noOverflow(page);
      }
      let panel = selectedPanel(page, locale);
      assert.equal(await panel.getByRole("button", { name: locale === "zh" ? "下一事件" : "Next event", exact: true }).isDisabled(), true);
      assert.equal(await panel.locator(".timeline-panel-body").evaluate(el => getComputedStyle(el).animationName), "none");
      const last = page.locator('[data-timeline-event="part-two-release"]');
      await last.focus();
      await page.keyboard.press("Home");
      await page.waitForURL(url => url.hash === `#timeline-${TIMELINE_EVENTS[0].id}`);
      await page.waitForFunction(() => document.activeElement?.getAttribute("data-timeline-event") === "arkham-family");
      panel = selectedPanel(page, locale);
      assert.equal(await panel.getByRole("button", { name: locale === "zh" ? "上一事件" : "Previous event", exact: true }).isDisabled(), true);
      await page.keyboard.press("ArrowDown");
      await page.waitForURL(url => url.hash === "#timeline-edward-orphanage");
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-timeline-event")), "edward-orphanage");
      await page.goto(`${base}/recap#timeline-flood-rescue`, { waitUntil: "networkidle" });
      panel = selectedPanel(page, locale);
      assert.ok(await panel.locator('a[href="/gear#chest-blade"]').isVisible());
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator('[data-timeline-event="flood-rescue"]').getAttribute("aria-pressed"), "true");
      const destination = panel.locator('a[href="/places/gsg"]');
      await destination.scrollIntoViewIfNeeded();
      const savedScroll = await page.evaluate(() => scrollY);
      await destination.click();
      await page.waitForURL(url => url.pathname === "/places/gsg");
      await page.goBack({ waitUntil: "networkidle" });
      await page.waitForFunction(() => document.querySelector('[data-timeline-event="flood-rescue"]')?.getAttribute("aria-pressed") === "true");
      await page.waitForFunction(y => Math.abs(scrollY - y) < 5, savedScroll);
      await page.goForward({ waitUntil: "networkidle" });
      await page.waitForURL(url => url.pathname === "/places/gsg");
      await page.goBack({ waitUntil: "networkidle" });
      await page.waitForFunction(y => Math.abs(scrollY - y) < 5, savedScroll);
      const source = page.locator("#timeline-flood-rescue > .timeline-event-source a");
      const sourceHash = await source.getAttribute("href");
      await source.click();
      await page.waitForURL(url => url.hash === sourceHash);
      await page.waitForFunction(id => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top >= 130 && top < 200;
      }, sourceHash.slice(1));
      await noOverflow(page);
      await page.close();
    });
  }
  await t.test("new casting source stays readable with blocked storage and normal motion", async () => {
    const page = await newPage(320, "en", "no-preference");
    await page.addInitScript(() => Object.defineProperty(window, "sessionStorage", { get() { throw new Error("blocked"); } }));
    await page.goto(`${base}/recap#timeline-part-two-cast`, { waitUntil: "networkidle" });
    const panel = selectedPanel(page, "en");
    assert.equal(await panel.locator(".archive-preview-link").count(), 0);
    assert.equal(await panel.locator(".timeline-source a").getAttribute("href"), "/dossier#log-2026-05-14");
    assert.equal(await panel.locator(".timeline-panel-body").evaluate(el => getComputedStyle(el).animationName), "timelineRecord");
    await panel.getByRole("button", { name: "Next event", exact: true }).click();
    await page.waitForURL(url => url.hash === "#timeline-stan-interview");
    assert.equal(await selectedPanel(page, "en").locator(".timeline-source a").getAttribute("href"), "/interviews#stan-variety-godfather");
    await noOverflow(page);
    await page.close();
  });
});
