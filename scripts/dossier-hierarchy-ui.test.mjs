import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4193";
const jiti = createJiti(import.meta.url, { alias: { "@": resolve(root, "src") } });
const { FACTS, FILM, LOG, PLOT } = jiti(resolve(root, "src/data/film.ts"));
const { getLocalizedFact, getLocalizedPlot } = jiti(resolve(root, "src/lib/i18n/dossier-en.ts"));
const { ROOTS, CINEMA_ROOTS, RIDDLE_LORE } = jiti(resolve(root, "src/lib/roots.ts"));
const { RECAPS } = jiti(resolve(root, "src/data/recap.ts"));
const sections = ["facts", "plot", "cast", "relations", "places", "craft", "log", "social", "predecessor", "features", "drama"];

async function belowDirectory(page, selector, nav) {
  await page.waitForFunction(({ selector, label }) => {
    const target = document.querySelector(selector);
    const directory = document.querySelector(`nav[aria-label="${label}"]`);
    if (!target || !directory) return false;
    const top = target.getBoundingClientRect().top;
    return top >= directory.getBoundingClientRect().bottom && top < innerHeight * 0.75;
  }, { selector, label: await nav.getAttribute("aria-label") }, { timeout: 10000 });
}

test("dossier separates sequel records from the 2022 film and keeps chapter access", { timeout: 120000 }, async t => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4193", "--strictPort"], {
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
  const newPage = async (width = 1200, locale = "zh") => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: "reduce" }));
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.route("https://player.bilibili.com/**", route => route.fulfill({ contentType: "text/html", body: "<p>Video player</p>" }));
    await page.addInitScript(locale => localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 })), locale);
    page.setDefaultTimeout(10000);
    return page;
  };

  for (const [width, locale] of [[1200, "zh"], [390, "zh"], [320, "en"]]) {
    await t.test(`${width}px ${locale}: readable first screen, complete attributed facts, ordered chapter links`, async () => {
      const page = await newPage(width, locale);
      await page.goto(`${base}/dossier`, { waitUntil: "networkidle" });
      const nav = page.getByRole("navigation", { name: locale === "zh" ? "电影档案章节" : "Dossier Chapters", exact: true });
      await nav.waitFor({ state: "visible" });
      assert.deepEqual(await nav.locator("a").evaluateAll(links => links.map(link => link.hash.slice(1))), sections);
      assert.deepEqual(await page.locator("main > div > section[id]").evaluateAll(items => items.map(item => item.id)), sections);
      const geometry = await page.evaluate(() => ({
        headingY: document.querySelector("#facts h2").getBoundingClientRect().top,
        firstRowY: document.querySelector("#facts dt").getBoundingClientRect().top,
        overflow: document.documentElement.scrollWidth - innerWidth,
      }));
      assert.ok(geometry.firstRowY < (width === 1200 ? 650 : 780), JSON.stringify(geometry));
      assert.ok(geometry.overflow <= 1, JSON.stringify(geometry));
      for (const heading of await page.locator("main h1, main section[id] > h2").all()) {
        const box = await heading.boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width + 1, "chapter heading stays in the viewport");
      }
      assert.equal(await page.locator("#facts dt").count(), 10);
      assert.equal(await page.locator("#predecessor dt").count(), 3);
      assert.match(await page.locator("#predecessor h2").innerText(), /2022/);
      assert.match(await page.locator("#features h2").innerText(), locale === "zh" ? /前作/ : /2022/);
      assert.match(await page.locator("#drama h2").innerText(), locale === "zh" ? /前作/ : /2022/);
      for (const raw of FACTS) {
        const fact = getLocalizedFact(raw, locale);
        const section = page.locator(raw.film === "predecessor" ? "#predecessor" : "#facts");
        assert.ok((await section.innerText()).includes(fact.value), `${fact.label}: the full record remains readable in its film's chapter`);
        if (raw.sourceUrl) assert.equal(await section.locator(`a[href="${raw.sourceUrl}"]`).count(), 1);
      }
      assert.doesNotMatch(await page.locator("#facts").innerText(), /770,836|BAFTA|Vengeance In The Making/);
      assert.match(await page.locator("#predecessor").innerText(), locale === "zh" ? /3 项大奖提名/ : /3 Academy Awards/);
      assert.match(await page.locator("#predecessor").innerText(), locale === "zh" ? /4 项提名/ : /4 BAFTA nominations/);
      const status = page.getByRole("link", { name: locale === "zh" ? "查看制作动态" : "Read the production update", exact: true });
      await status.click();
      // The status link follows FILM.status, the single source for the current production stage.
      await page.waitForURL(url => url.hash === `#${FILM.status.logId}`);
      const update = page.locator(`#${FILM.status.logId}`);
      await belowDirectory(page, `#${FILM.status.logId}`, nav);
      assert.ok((await update.innerText()).includes(locale === "zh" ? "索德伯格" : "Soderbergh"));
      assert.equal(await update.locator(`a[href="${LOG.find(entry => entry.id === FILM.status.logId).sourceUrl}"]`).count(), 1);
      for (const id of ["predecessor", "features", "drama", "facts"]) {
        const link = nav.locator(`a[href="#${id}"]`);
        assert.ok((await link.boundingBox()).height >= 44);
        await link.click();
        await page.waitForURL(url => url.hash === `#${id}`);
        await belowDirectory(page, `#${id} h2`, nav);
        assert.equal(await link.getAttribute("aria-current"), "true");
      }
      await page.close();
    });
  }

  await t.test("plot certainty remains explicit, sources and debunking evidence survive simpler records", async () => {
    const page = await newPage(390, "en");
    await page.goto(`${base}/dossier#plot`, { waitUntil: "networkidle" });
    const plot = page.locator("#plot");
    assert.equal(await plot.locator("li[id]").count(), PLOT.length);
    assert.doesNotMatch(await plot.innerText(), /FILE \/\//);
    const filters = plot.locator("button[aria-pressed]");
    assert.equal(await filters.count(), 5);
    for (const filter of await filters.all()) assert.ok((await filter.boundingBox()).height >= 44);
    await plot.getByRole("button", { name: /Debunked/ }).click();
    assert.equal(await plot.locator('button[aria-pressed="true"]').count(), 1);
    const debunked = PLOT.filter(item => item.tag === "debunked");
    assert.equal(await plot.locator("li[id]").count(), debunked.length);
    for (const raw of debunked) {
      const item = getLocalizedPlot(raw, "en");
      const record = page.locator(`#${item.id}`);
      const text = await record.innerText();
      assert.ok(text.includes(item.text));
      assert.ok(text.includes(item.debunkedNote));
      assert.match(text, /DEBUNKED/i);
      for (const url of [item.sourceUrl, item.debunkedSourceUrl].filter(Boolean)) {
        assert.ok(await record.locator(`a[href="${url}"]`).count() >= 1);
      }
    }
    await plot.getByRole("button", { name: /All Clues/ }).click();
    assert.equal(await plot.locator("li[id]").count(), PLOT.length);
    await page.close();
  });

  await t.test("existing deep links to clues, first film extras and origins remain visible below sticky navigation", async () => {
    const page = await newPage();
    for (const id of ["debunked-hush-main-villain", "features", "drama", "log-2026-10-05-production-pause"]) {
      await page.goto(`${base}/dossier#${id}`, { waitUntil: "networkidle" });
      const nav = page.getByRole("navigation", { name: "电影档案章节", exact: true });
      await belowDirectory(page, `#${id}`, nav);
      assert.ok((await page.locator(`#${id}`).innerText()).length > 50);
    }
    await page.close();
  });

  for (const [route, ids, labelZh, labelEn] of [
    ["roots", ["comics", "cinema", "riddles", "lore", "method"], "艺术溯源章节", "Roots Chapters"],
    ["recap", ["gotham-timeline", "places", ...RECAPS.map(work => work.id), "roots", "board"], "世界观回顾章节", "Recap Chapters"],
  ]) {
    for (const [width, locale] of [[1200, "zh"], [390, "zh"], [320, "en"]]) {
      await t.test(`${route} ${width}px ${locale}: persistent chapter position, uncollapsed works and local return links`, async () => {
        const page = await newPage(width, locale);
        await page.goto(`${base}/${route}`, { waitUntil: "networkidle" });
        const nav = page.getByRole("navigation", { name: locale === "zh" ? labelZh : labelEn, exact: true });
        await nav.waitFor({ state: "visible" });
        assert.deepEqual(await nav.locator("a").evaluateAll(links => links.map(link => link.hash.slice(1))), ids);
        const records = route === "roots" ? [...ROOTS, ...CINEMA_ROOTS, ...RIDDLE_LORE] : RECAPS;
        for (const record of records) {
          const article = page.locator(`article[id="${record.id}"]`);
          assert.equal(await article.count(), 1);
          assert.ok((await article.innerText()).length > 100);
          assert.equal(await article.evaluate(el => Boolean(el.closest("details:not([open])"))), false);
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "no page-wide horizontal overflow");
        const targetId = route === "roots" ? "cinema" : "the-penguin";
        await page.evaluate(id => {
          const target = document.getElementById(id);
          window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - 200, behavior: "instant" });
        }, targetId);
        await page.waitForFunction(({ label, targetId }) => document.querySelector(`nav[aria-label="${label}"] a[href="#${targetId}"]`)?.getAttribute("aria-current") === "true", { label: locale === "zh" ? labelZh : labelEn, targetId });
        const navBox = await nav.boundingBox();
        assert.equal(Math.round(navBox.y), width >= 640 ? 64 : 56, "chapter directory stays immediately under the site header");
        const active = nav.locator(`a[href="#${targetId}"]`);
        const activeBox = await active.boundingBox();
        assert.ok(activeBox.x >= 0 && activeBox.x + activeBox.width <= width + 1, "current chapter remains visible horizontally");
        const first = route === "roots" ? ROOTS[0] : RECAPS[0];
        const returnLink = page.locator(`#${first.id}`).getByRole("link", { name: locale === "zh" ? (route === "roots" ? "返回漫画目录" : "返回本篇开头") : (route === "roots" ? "Back to comic index" : "Back to this recap"), exact: true });
        assert.ok((await returnLink.boundingBox()).height >= 44);
        await returnLink.click();
        await belowDirectory(page, route === "roots" ? "#comics" : `#${first.id}`, nav);
        for (const id of ids) {
          const link = nav.locator(`a[href="#${id}"]`);
          assert.ok((await link.boundingBox()).height >= 44);
          await link.click();
          await page.waitForURL(url => url.hash === `#${id}`);
          await belowDirectory(page, `#${id}`, nav);
          assert.equal(await link.getAttribute("aria-current"), "true");
        }
        await page.close();
      });
    }
  }

});
