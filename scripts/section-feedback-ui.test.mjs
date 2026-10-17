import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4203";
async function focused(locator) {
  await locator.page().waitForFunction(el => el === document.activeElement, await locator.elementHandle());
}
async function settle(locator) {
  await locator.page().waitForFunction(el => el.getAnimations().length === 0, await locator.elementHandle());
}

test("distinct feedback follows committed exploration, chronology, saves and filters", { timeout: 180000 }, async t => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4203", "--strictPort"], { cwd: root, stdio: "pipe", detached: true, env: { ...process.env, BROWSER: "none" } });
  let log = "", browser;
  for (const stream of [server.stdout, server.stderr]) stream.on("data", chunk => { log = (log + chunk).slice(-4000); });
  t.after(async () => { await browser?.close(); if (server.pid) { try { process.kill(-server.pid, "SIGKILL"); } catch { server.kill("SIGKILL"); } } });
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(log);
    if (log.includes(`Local:   ${base}/`)) { try { ready = (await fetch(base)).ok; } catch { /* Startup. */ } }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, log);
  browser = await chromium.launch({ headless: true });
  const newPage = async (width = 1280, locale = "zh", reducedMotion = "no-preference") => {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion });
    page.setDefaultTimeout(10000);
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.route("https://player.bilibili.com/**", route => route.fulfill({ contentType: "text/html", body: "<p>Video player</p>" }));
    await page.addInitScript(locale => {
      localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 }));
      window.feedbackMotions = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function(frames, options) {
        window.feedbackMotions.push({ target: this.className, frames, duration: options.duration });
        return animate.call(this, frames, options);
      };
    }, locale);
    return page;
  };

  for (const [width, locale, motion] of [[1280, "zh", "no-preference"], [390, "zh", "no-preference"], [320, "en", "reduce"]]) {
    const zh = locale === "zh";
    await t.test(`trail ${width}px ${locale}: direction, latest-only preview, focus and immediate dismissal`, async () => {
      const page = await newPage(width, locale, motion);
      await page.goto(`${base}/people/edward`, { waitUntil: "networkidle" });
      const explorer = page.locator(".archive-explorer");
      const toggle = explorer.locator(".archive-explorer-toggle");
      await toggle.click();
      await explorer.locator('[data-archive-node="case:case-05-flood"]').press("Enter");
      await explorer.locator('[data-archive-node="place:seawall"]').press("Enter");
      assert.equal(await explorer.locator(".archive-preview").count(), 1, "only the latest dossier is present");
      assert.equal(await explorer.locator(".archive-preview-link").getAttribute("href"), "/places/seawall");
      assert.equal(await explorer.locator(".archive-preview").getAttribute("data-direction"), "forward");
      await focused(explorer.locator(".archive-preview h3"));
      await explorer.locator(".archive-explorer-trail button").first().press("Enter");
      assert.equal(await explorer.locator(".archive-preview-link").getAttribute("href"), "/people/edward");
      assert.equal(await explorer.locator(".archive-preview").getAttribute("data-direction"), "back");
      assert.equal(await explorer.locator('[aria-current="step"]').count(), 1);
      const preview = explorer.locator(".archive-preview");
      assert.equal(await preview.evaluate(el => getComputedStyle(el).animationName), motion === "reduce" ? "none" : "archivePage");
      await settle(preview);
      assert.equal(await explorer.locator(".archive-preview").count(), 1);
      assert.equal(await explorer.locator(".archive-next-records").count(), 1);
      await page.keyboard.press("Escape");
      await focused(toggle);
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      await page.close();
    });

    await t.test(`chronology ${width}px ${locale}: ordered changes, locate confirmation and stable event position`, async () => {
      const page = await newPage(width, locale, motion);
      await page.goto(`${base}/recap#gotham-timeline`, { waitUntil: "networkidle" });
      const first = page.locator('[data-timeline-event="wayne-murders"]');
      await first.scrollIntoViewIfNeeded();
      const top = (await first.boundingBox()).y;
      await first.click();
      assert.ok(Math.abs((await first.boundingBox()).y - top) < 6);
      const panel = page.getByRole("region", { name: zh ? "事件关联资料" : "Event connections", exact: true });
      await panel.getByRole("button", { name: zh ? "下一事件" : "Next event", exact: true }).press("Enter");
      assert.equal(await panel.locator(".timeline-panel-body").getAttribute("data-direction"), "1");
      await panel.getByRole("button", { name: zh ? "上一事件" : "Previous event", exact: true }).press("Enter");
      assert.equal(await panel.locator(".timeline-panel-body").getAttribute("data-direction"), "-1");
      assert.equal(await page.locator('[data-timeline-event][aria-pressed="true"]').count(), 1);
      assert.equal(await first.getAttribute("aria-pressed"), "true");
      await focused(first);
      assert.equal(await panel.locator(".timeline-panel-body").evaluate(el => getComputedStyle(el).animationName), motion === "reduce" ? "none" : "timelineRecord");
      const prior = await page.evaluate(() => window.feedbackMotions.length);
      await panel.getByRole("button", { name: zh ? "定位事件" : "Locate event", exact: true }).click();
      await focused(first);
      assert.equal(await page.evaluate(() => window.feedbackMotions.length > 0), motion !== "reduce");
      if (motion !== "reduce") assert.ok(await page.evaluate(prior => window.feedbackMotions.length > prior, prior));
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowUp");
      await settle(panel.locator(".timeline-panel-body"));
      const selected = page.locator('[data-timeline-event][aria-pressed="true"]');
      const id = await selected.getAttribute("data-timeline-event");
      assert.equal(new URL(page.url()).hash, `#timeline-${id}`);
      assert.equal(await panel.locator("h4").innerText(), await selected.locator("strong").innerText());
      await page.close();
    });

    await t.test(`reading ${width}px ${locale}: drawer feedback, real save state, cancelled exit and reading landing`, async () => {
      const page = await newPage(width, locale, motion);
      await page.goto(`${base}/people/bruce#relations`, { waitUntil: "networkidle" });
      const trigger = page.getByRole("button", { name: zh ? "我的档案" : "My archive", exact: true });
      const before = await page.evaluate(() => scrollY);
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: zh ? "我的档案" : "My archive", exact: true });
      const panel = page.locator(".reading-archive-dialog");
      assert.equal(await panel.evaluate(el => getComputedStyle(el).animationName), motion === "reduce" ? "none" : width >= 640 ? "readingDrawerIn" : "readingDrawerUp");
      await settle(panel);
      const save = dialog.getByRole("button", { name: zh ? "收藏当前位置" : "Save position", exact: true });
      await save.click();
      const unsave = dialog.getByRole("button", { name: zh ? "取消收藏" : "Unsave position", exact: true });
      assert.equal(await unsave.getAttribute("aria-pressed"), "true");
      assert.match(await dialog.getByRole("status").innerText(), zh ? /已收藏/ : /Position saved/);
      assert.equal(await unsave.locator("svg").evaluate(el => getComputedStyle(el).animationName), motion === "reduce" ? "none" : "bookmarkSet");
      await page.keyboard.press("Escape");
      if (motion !== "reduce") {
        await panel.evaluate(el => el.getAnimations().forEach(animation => animation.cancel()));
        await page.keyboard.press("Escape");
        await page.keyboard.press("Enter");
      }
      await dialog.waitFor({ state: "detached" });
      await focused(trigger);
      assert.ok(Math.abs(await page.evaluate(() => scrollY) - before) < 2);
      await trigger.click();
      await settle(panel);
      await dialog.locator(".reading-archive-list a").first().click();
      await dialog.waitFor({ state: "detached" });
      await page.waitForFunction(() => document.querySelector("#site-main-content").contains(document.activeElement));
      if (motion !== "reduce") assert.ok(await page.evaluate(() => window.feedbackMotions.some(motion => motion.duration === 480)), "resumed content gets a landing confirmation");
      else assert.equal(await page.evaluate(() => window.feedbackMotions.length), 0);
      await trigger.click();
      await settle(panel);
      await dialog.getByRole("button", { name: zh ? "取消收藏" : "Unsave position", exact: true }).click();
      assert.equal(await dialog.locator(".reading-archive-list li").count(), 0);
      assert.match(await dialog.getByRole("status").innerText(), zh ? /已取消/ : /Removed/);
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached" });
      await page.close();
    });
  }

  for (const [width, locale, motion] of [[1280, "zh", "no-preference"], [320, "en", "reduce"]]) {
    await t.test(`filters ${width}px ${locale}: immediate counts, persistent records and interrupted result feedback`, async () => {
      const page = await newPage(width, locale, motion);
      const zh = locale === "zh";
      await page.goto(`${base}/interviews`, { waitUntil: "networkidle" });
      const group = page.getByRole("group", { name: zh ? "按作品筛选" : "Filter by project", exact: true });
      const record = page.locator('main li[id]').filter({ hasText: zh ? "《新蝙蝠侠2》" : "The Batman: Part II" }).first();
      const id = await record.getAttribute("id");
      await record.evaluate(el => { window.originalQuote = el; });
      await group.getByRole("button", { name: zh ? "第二部" : "Part II", exact: true }).press("Enter");
      assert.equal(await page.locator(`#${id}`).evaluate(el => el === window.originalQuote), true, "remaining records retain their DOM identity");
      assert.equal(await page.locator('main [role="status"]').innerText().then(text => parseInt(text)), await page.locator('main li[id]').count());
      const filterMotions = await page.evaluate(() => window.feedbackMotions.filter(motion => typeof motion.target === "string" && motion.target.includes("archive-filter-results")));
      assert.equal(filterMotions.length > 0, motion !== "reduce");
      await group.getByRole("button", { name: zh ? "第一部" : "The Batman", exact: true }).press("Enter");
      await group.getByRole("button", { name: zh ? "第二部" : "Part II", exact: true }).press("Enter");
      await settle(page.locator(".archive-filter-results"));
      assert.equal(new URL(page.url()).searchParams.get("work"), "part2");
      assert.equal(await page.locator('main [role="status"]').innerText().then(text => parseInt(text)), await page.locator('main li[id]').count());
      await page.goto(`${base}/merch`, { waitUntil: "networkidle" });
      const input = page.getByRole("textbox", { name: zh ? "检索藏品" : "Search collectibles", exact: true });
      await input.fill("no-such-record-feedback");
      await focused(input);
      assert.match(await page.locator('main [role="status"]').innerText(), /(?:匹配|Matching)\s*0/);
      await input.fill("hot");
      await page.getByRole("button", { name: "Hot Toys", exact: true }).press("Enter");
      await input.fill("no-such-record-feedback");
      await input.fill("hot");
      await settle(page.locator(".archive-filter-results"));
      assert.equal(new URL(page.url()).searchParams.get("q"), "hot");
      assert.equal(new URL(page.url()).searchParams.get("maker"), "Hot Toys");
      assert.equal(await page.locator('main [role="status"]').innerText().then(text => parseInt(text.match(/\d+/)[0])), await page.locator('.archive-filter-results li[id]').count());
      await focused(input);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.close();
    });
  }
});
