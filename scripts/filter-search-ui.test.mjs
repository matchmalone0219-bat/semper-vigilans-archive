import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { chromium } from "playwright";
import { waitForHydrationOnGoto } from "./ui-test-helpers.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4194";
const jiti = createJiti(import.meta.url, { alias: { "@": resolve(root, "src") } });
const { INTERVIEWS, SPEAKERS } = jiti(resolve(root, "src/data/interviews.ts"));
const { MERCH } = jiti(resolve(root, "src/lib/merch.ts"));
const noQuotes = SPEAKERS.find(speaker => !INTERVIEWS.some(q => q.work === "part2" && q.speakerId === speaker.id));
const urlHas = (page, values) => page.waitForURL(url => Object.entries(values).every(([key, value]) => url.searchParams.get(key) === value));

async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "page stays within the viewport");
}

async function quoteRecords(page, work, speaker) {
  const expected = INTERVIEWS.filter(q => (!work || q.work === work) && (!speaker || q.speakerId === speaker));
  await page.waitForFunction(count => document.querySelectorAll("main li[id]").length === count, expected.length);
  for (const q of expected) {
    const record = page.locator(`li[id="${q.id}"]`);
    const text = await record.innerText();
    assert.ok(text.includes(q.quoteZh) && text.includes(q.quoteEn), "both original quote versions survive filtering");
    assert.equal(await record.locator(`a[href="${q.sourceUrl}"]`).count(), 1);
  }
}

test("filter return paths and readable, keyboard-selectable archive search", { timeout: 120000 }, async t => {
  const server = spawn("npx", ["vite", "dev", "--host", "127.0.0.1", "--port", "4194", "--strictPort"], {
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
  const newPage = async (width, locale) => {
    const page = waitForHydrationOnGoto(await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce" }));
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.addInitScript(locale => localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 })), locale);
    page.setDefaultTimeout(10000);
    return page;
  };

  for (const [width, locale] of [[1280, "zh"], [390, "zh"], [320, "en"]]) {
    const en = locale === "en";
    await t.test(`interviews ${width}px ${locale}: reload, history, source preservation and empty-filter recovery`, async () => {
      const page = await newPage(width, locale);
      await page.goto(`${base}/interviews?work=batman&speaker=pattinson`, { waitUntil: "networkidle" });
      const projects = page.getByRole("group", { name: en ? "Filter by project" : "按作品筛选" });
      const speakers = page.getByRole("group", { name: en ? "Filter by speaker" : "按发言人筛选" });
      await quoteRecords(page, "batman", "pattinson");
      assert.equal(await speakers.getByRole("button", { name: en ? "Robert Pattinson" : "罗伯特·帕丁森", exact: true }).getAttribute("aria-pressed"), "true");
      await projects.getByRole("button", { name: en ? "Part II" : "第二部", exact: true }).click();
      await urlHas(page, { work: "part2", speaker: "pattinson" });
      await quoteRecords(page, "part2", "pattinson");
      await page.reload({ waitUntil: "networkidle" });
      await quoteRecords(page, "part2", "pattinson");
      await page.goBack({ waitUntil: "networkidle" });
      await urlHas(page, { work: "batman", speaker: "pattinson" });
      await quoteRecords(page, "batman", "pattinson");
      await page.goForward({ waitUntil: "networkidle" });
      await quoteRecords(page, "part2", "pattinson");
      const portrait = page.locator('main a[href="/people/bruce"]').first();
      await portrait.click();
      await page.waitForURL(url => url.pathname === "/people/bruce");
      await page.goBack({ waitUntil: "networkidle" });
      await urlHas(page, { work: "part2", speaker: "pattinson" });
      await quoteRecords(page, "part2", "pattinson");
      await speakers.getByRole("button", { name: en ? noQuotes.nameEn : noQuotes.name, exact: true }).click();
      await quoteRecords(page, "part2", noQuotes.id);
      const clear = page.getByRole("button", { name: en ? "Clear filters" : "清除筛选", exact: true });
      assert.ok((await clear.boundingBox()).height >= 44);
      await clear.click();
      await urlHas(page, { work: null, speaker: null });
      await quoteRecords(page);
      assert.equal(await page.evaluate(() => document.activeElement?.id), "interview-project-all");
      assert.equal(await projects.locator('button[aria-pressed="true"]').count(), 1);
      assert.equal(await speakers.locator('button[aria-pressed="true"]').count(), 1);
      for (const button of await page.locator('main [role="group"] button').all()) assert.ok((await button.boundingBox()).height >= 44);
      assert.match(await page.locator('main [role="status"]').innerText(), new RegExp(`${INTERVIEWS.length}`));
      await noOverflow(page);
      const permalink = INTERVIEWS.find(q => q.speakerId === "pattinson" && q.work === "batman");
      await page.goto(`${base}/interviews#${permalink.id}`, { waitUntil: "networkidle" });
      assert.ok(await page.locator(`#${permalink.id}`).isVisible());
      await page.close();
    });

    await t.test(`merch ${width}px ${locale}: query, maker and view survive history; reset keeps view and gallery`, async () => {
      const page = await newPage(width, locale);
      await page.goto(`${base}/merch?maker=INART&view=grid&q=Batman`, { waitUntil: "networkidle" });
      const input = page.getByRole("textbox", { name: en ? "Search collectibles" : "检索藏品", exact: true });
      const grid = page.getByRole("button", { name: en ? "Grid" : "网格", exact: true });
      const showcase = page.getByRole("button", { name: en ? "Showcase" : "展柜", exact: true });
      assert.equal(await input.inputValue(), "Batman");
      assert.equal(await grid.getAttribute("aria-pressed"), "true");
      assert.equal(await page.getByRole("button", { name: "InArt", exact: true }).getAttribute("aria-pressed"), "true");
      const expected = MERCH.flatMap(group => group.items).filter(item => item.maker.toLowerCase().includes("inart") && item.nameEn.toLowerCase().includes("batman"));
      for (const item of expected) assert.equal(await page.locator(`#${item.id}`).count(), 1);
      await showcase.click();
      await urlHas(page, { maker: "INART", view: null, q: "Batman" });
      await page.getByRole("button", { name: "Hot Toys", exact: true }).click();
      await urlHas(page, { maker: "Hot Toys", view: null, q: "Batman" });
      await page.goBack({ waitUntil: "networkidle" });
      await urlHas(page, { maker: "INART", view: null });
      await page.goForward({ waitUntil: "networkidle" });
      await urlHas(page, { maker: "Hot Toys", view: null });
      await grid.click();
      await input.fill("");
      await input.pressSequentially("no-such-record-xyz", { delay: 5 });
      await urlHas(page, { q: "no-such-record-xyz", maker: "Hot Toys", view: "grid" });
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await input.inputValue(), "no-such-record-xyz");
      await page.getByRole("button", { name: en ? "Reset All Filters" : "重置所有筛选", exact: true }).click();
      await urlHas(page, { q: null, maker: null, view: "grid" });
      assert.equal(await grid.getAttribute("aria-pressed"), "true");
      assert.equal(await input.inputValue(), "");
      assert.equal(await page.evaluate(() => document.activeElement?.id), "collectibles-search");
      assert.match(await page.locator('main [role="status"]').innerText(), /\d+/);
      const image = page.getByRole("button", { name: en ? /^View full image for / : /^查看 .* 大图$/ }).first();
      await image.click();
      const dialog = page.getByRole("dialog");
      await dialog.waitFor();
      const close = dialog.getByRole("button", { name: en ? "Close" : "关闭", exact: true });
      await close.click();
      await dialog.waitFor({ state: "detached" });
      assert.equal(await grid.getAttribute("aria-pressed"), "true");
      await noOverflow(page);
      await page.close();
    });
  }

  for (const [width, locale] of [[1280, "zh"], [390, "zh"], [320, "en"]]) {
    await t.test(`search ${width}px ${locale}: multiline records, active option, category keyboard and IME protection`, async () => {
      const page = await newPage(width, locale);
      await page.goto(`${base}/search?q=蝙蝠侠&category=log`, { waitUntil: "networkidle" });
      const input = page.getByRole("combobox", { name: locale === "en" ? "Search the archive" : "检索全站档案" });
      const options = page.getByRole("option");
      assert.equal(await options.count(), 16);
      assert.equal(await input.getAttribute("aria-expanded"), "true");
      assert.equal(await page.getByRole("listbox").getAttribute("id"), await input.getAttribute("aria-controls"));
      assert.equal(await options.nth(0).getAttribute("aria-selected"), "true");
      await input.press("ArrowDown");
      assert.equal(await input.getAttribute("aria-activedescendant"), await options.nth(1).getAttribute("id"));
      assert.equal(await options.nth(1).getAttribute("aria-selected"), "true");
      assert.equal(await page.locator('[role="option"][aria-selected="true"]').count(), 1);
      await input.press("ArrowUp");
      const active = await input.getAttribute("aria-activedescendant");
      for (const init of [{ key: "Enter", isComposing: true }, { key: "ArrowDown", isComposing: true }, { key: "Escape", isComposing: true }, { key: "Enter", keyCode: 229 }]) {
        assert.equal(await input.evaluate((el, init) => el.dispatchEvent(new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true })), init), true);
        assert.equal(await input.getAttribute("aria-activedescendant"), active);
      }
      const tallTitle = await options.locator('span.min-w-0 > span:first-child').evaluateAll(titles => titles.some(el => el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).lineHeight) * 1.5));
      if (width < 640) assert.ok(tallTitle, "at least one long title visibly uses two lines on a phone");
      const all = page.getByRole("button", { name: locale === "en" ? "All" : "全部", exact: true });
      await all.focus();
      await all.press("Enter");
      await urlHas(page, { category: null, q: "蝙蝠侠" });
      assert.equal(await all.getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator('main button[aria-pressed="true"]').count(), 1);
      const contrast = await all.evaluate(el => {
        const style = getComputedStyle(el);
        const luminance = rgb => rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
        const fg = luminance(style.color), bg = luminance(style.backgroundColor);
        return (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05);
      });
      assert.ok(contrast >= 4.5, `selected category contrast is ${contrast}`);
      await input.fill("缄默");
      await urlHas(page, { q: "缄默" });
      await input.press("Enter");
      await page.waitForURL(url => url.pathname === "/dossier" && url.hash === "#debunked-hush-main-villain");
      await page.goBack({ waitUntil: "networkidle" });
      assert.equal(await input.inputValue(), "缄默");
      assert.equal(await input.getAttribute("aria-expanded"), "true");
      await noOverflow(page);
      await page.close();
    });
  }
});
