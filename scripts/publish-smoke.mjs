// Runs against the actual static package, after its build, for both supported deployment bases.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv[2] ?? "github-pages";
assert.ok(["github-pages", "edgeone"].includes(mode), "Build a supported static package first.");
const pathBase = mode === "github-pages" ? "/semper-vigilans-archive" : "";
const origin = "http://127.0.0.1:4206";
const base = origin + pathBase;
const html = await readFile(join(root, "dist/index.html"), "utf8");
const publicBase = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];
assert.ok(publicBase);
assert.doesNotMatch(html, /src=["']\/src\/main\.tsx|\/@vite\/client/);

async function staticPages(directory) {
  const pages = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, item.name);
    if (item.isDirectory() && !["media", "assets", "__grok"].includes(item.name)) pages.push(...await staticPages(file));
    else if (item.isFile() && item.name === "index.html") pages.push(file);
  }
  return pages;
}
const files = await staticPages(join(root, "dist"));
for (const file of files) {
  const source = await readFile(file, "utf8");
  const route = file.slice(join(root, "dist").length + 1).replace(/(^|\/)index\.html$/, "");
  const expected = publicBase + (route ? route + "/" : "");
  for (const [selector, pattern] of [
    ["canonical", /<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g],
    ["og:url", /<meta\b[^>]*property="og:url"[^>]*content="([^"]+)"/g],
  ]) assert.deepEqual([...source.matchAll(pattern)].map(match => match[1]), [expected], `${file}: ${selector}`);
}

const jiti = createJiti(import.meta.url, { alias: { "@": join(root, "src") } });
const { PERSON_DOSSIERS } = jiti(join(root, "src/lib/person-dossiers.ts"));
const { BRUCE_JOURNALS } = jiti(join(root, "src/lib/cases.ts"));
const server = spawn(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "preview", "--mode", mode, "--host", "127.0.0.1", "--port", "4206", "--strictPort"], {
  cwd: root, stdio: "pipe", detached: true,
});
let startup = "", browser;
for (const stream of [server.stdout, server.stderr]) stream.on("data", data => { startup = (startup + data).slice(-4000); });
try {
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(startup);
    try { ready = (await fetch(base + "/")).ok; } catch { /* Preview is starting. */ }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, startup);
  browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const [width, locale] of [[1280, "zh"], [390, "en"]]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
    await context.addInitScript(locale => {
      if (!localStorage.getItem("sv_lang")) localStorage.setItem("sv_lang", JSON.stringify({ state: { locale }, version: 0 }));
    }, locale);
    await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await context.route("https://player.bilibili.com/**", route => route.fulfill({ contentType: "text/html", body: "<p>Video player</p>" }));
    const page = await context.newPage(), errors = [], badResources = [], requestedResources = new Set();
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(60000);
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => { if (request.url().startsWith(origin)) requestedResources.add(request.url()); });
    page.on("requestfailed", request => {
      const failure = request.failure()?.errorText;
      if (request.url().startsWith(origin) && failure && failure !== "net::ERR_ABORTED") badResources.push(`${failure} ${request.url()}`);
    });
    page.on("response", response => {
      if (!response.url().startsWith(origin)) return;
      if (response.status() >= 400) badResources.push(`${response.status()} ${response.url()}`);
      if (response.request().resourceType() === "script" && !/(?:java|ecma)script/.test(response.headers()["content-type"] ?? "")) badResources.push(`Script MIME: ${response.url()}`);
    });
    async function metadata(language = locale) {
      assert.deepEqual(errors, [], `Script errors before page readiness: ${page.url()}`);
      let rejectPageError;
      const failed = new Promise((_, reject) => { rejectPageError = error => reject(error); });
      page.on("pageerror", rejectPageError);
      try {
        await Promise.race([
          page.waitForFunction(() => document.querySelector("#archive-error-title, #archive-missing-title")
            || (document.documentElement.dataset.hydrated === "true" && document.querySelector("main")), undefined, { timeout: 60000 }),
          failed,
        ]);
        assert.equal(await page.locator("#archive-error-title, #archive-missing-title").count(), 0, `Error page: ${page.url()}`);
      } catch (error) {
        console.error("Static page readiness failed", page.url(), language, await page.evaluate(() => ({
          title: document.title, state: document.readyState, hydrated: document.documentElement.dataset.hydrated,
          main: Boolean(document.querySelector("main")), rootText: document.querySelector("#root")?.textContent.slice(0, 1500),
          scripts: [...document.scripts].map(script => script.src).filter(Boolean),
        })).catch(() => null), { errors, badResources });
        throw error;
      } finally { page.off("pageerror", rejectPageError); }
      const route = new URL(page.url()).pathname.slice(pathBase.length).replace(/^\/+|\/+$/g, "");
      const expected = publicBase + (route ? route + "/" : "");
      await page.waitForFunction(({ expected, language }) => {
        const c = document.querySelectorAll('link[rel="canonical"]'), o = document.querySelectorAll('meta[property="og:url"]');
        const descriptions = document.querySelectorAll('meta[name="description"]');
        const english = !/\p{Script=Han}/u.test(document.title);
        return c.length === 1 && c[0].href === expected && o.length === 1 && o[0].content === expected
          && descriptions.length === 1 && english === (language === "en")
          && document.documentElement.lang === (language === "en" ? "en" : "zh-CN");
      }, { expected, language }, { timeout: 60000 }).catch(async error => {
        console.error("Metadata mismatch", page.url(), language, await page.evaluate(() => ({
          title: document.title, lang: document.documentElement.lang,
          canonical: [...document.querySelectorAll('link[rel="canonical"]')].map(tag => tag.href),
          og: [...document.querySelectorAll('meta[property="og:url"]')].map(tag => tag.content),
          description: [...document.querySelectorAll('meta[name="description"]')].map(tag => tag.content),
        })), errors);
        throw error;
      });
      if (language === "en") {
        for (const selector of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]']) {
          assert.equal(await page.locator(selector).count(), 1, selector);
          assert.doesNotMatch(await page.locator(selector).getAttribute("content"), /\p{Script=Han}/u, selector);
        }
      }
      await page.waitForFunction(async () => { await document.fonts.ready; return true; }, undefined, { timeout: 60000 });
    }
    async function goto(route) {
      // Readiness is the hydrated page and its route metadata, independent of background traffic.
      const response = await page.goto(base + route, { waitUntil: "domcontentloaded" });
      // Moving only the hash is a same-document navigation and has no HTTP response.
      if (response) assert.equal(response.status(), 200, route);
      else assert.equal(new URL(page.url()).pathname, new URL(base + route).pathname, route);
      await metadata();
    }

    // A fresh mobile visit must not fetch unopened stages, original related plates or 3D models.
    await goto("/gear/");
    const firstRequests = await page.evaluate(() => performance.getEntriesByType("resource").map(entry => entry.name));
    assert.ok(!firstRequests.some(url => /corvette-sheet\.jpg|turntable-cape\.webp|\.glb(?:$|\?)/.test(url)), "unopened resources stay deferred");
    for (const [id, hash] of [["batcycle", "batcycle-look"], ["drifter", "drifter-bike-look"]]) {
      await goto("/gear/#motorcycle-bay");
      const compare = page.locator('[data-form-view="compare"]');
      await compare.waitFor({ state: "visible" });
      const historyLength = await page.evaluate(() => history.length);
      const inspect = compare.getByRole("button", { name: locale === "en" ? `Inspect ${id === "batcycle" ? "Batcycle" : "Drifter motorcycle"}` : `细看 ${id === "batcycle" ? "蝙蝠机车" : "流浪者机车"}`, exact: true });
      await inspect.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      await page.locator(`[data-form-view="${id}"]`).waitFor({ state: "visible" });
      assert.equal(new URL(page.url()).hash, `#${hash}`);
      assert.equal(await page.evaluate(() => history.length), historyLength + 1, "rapid confirmation records exactly one navigation");
    }
    for (const route of ["/", "/dossier/", "/people/", "/people/bruce/", "/places/", "/places/arkham/", "/recap/", "/roots/", "/craft/", "/gallery/", "/interviews/", "/merch/", "/rataalada/", "/search/", "/notes/waiting-for-gotham/"]) await goto(route);
    console.log(`${mode} ${width}px ${locale}: route metadata passed`);

    for (const id of Object.keys(PERSON_DOSSIERS)) {
      await goto(`/people/#file-${id}`);
      const links = page.locator(".pd-links a");
      await links.first().waitFor();
      for (const href of await links.evaluateAll(links => links.map(link => link.getAttribute("href")))) {
        assert.ok(href.startsWith(pathBase + "/"), href);
        assert.ok(!href.startsWith(pathBase + "/cases"), "current dossiers use the interactive case folder");
      }
      await page.locator(`.pd-links a[href="${pathBase}/people/${id}"]`).click();
      await page.waitForURL(url => url.pathname.replace(/\/$/, "") === `${pathBase}/people/${id}`);
      await metadata();
    }

    await goto("/people/#file-bruce");
    await page.locator(`.pd-links a[href="${pathBase}/gear#suit"]`).click();
    await page.waitForURL(url => url.pathname === `${pathBase}/gear` && url.hash === "#suit");
    await page.locator(".gear-dossier").waitFor({ state: "visible" });
    await metadata();

    await goto(`/search/?q=${encodeURIComponent(BRUCE_JOURNALS.find(entry => entry.id === "journal-nov-06").title)}&category=cases`);
    await page.locator("main li button").first().click();
    await page.waitForURL(url => url.pathname === `${pathBase}/gear` && url.hash === "#journal-nov-06");
    await page.locator('.gear-dossier [data-journal-entry="journal-nov-06"]').waitFor({ state: "visible" });
    await metadata();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator('.gear-dossier [data-journal-entry="journal-nov-06"]').waitFor({ state: "visible" });
    await metadata();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".gear-dossier").waitFor({ state: "visible" });
    await metadata();

    await goto(`/search/?q=${encodeURIComponent("市长唐·米切尔官邸遇害案")}&category=cases`);
    await page.locator("main li button").first().click();
    await page.waitForURL(url => url.pathname === `${pathBase}/places` && url.hash === "#case-01-mitchell");
    await page.locator("#drawer-case-01-mitchell").waitFor({ state: "visible" });
    await metadata();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#drawer-case-01-mitchell").waitFor({ state: "visible" });
    await metadata();

    // Player controls, iframe title, document title and sharing metadata follow a live language change.
    await goto("/dossier/#log-2026-07-15");
    const player = page.locator("#log-2026-07-15 figure").filter({ has: page.locator('a[href*="bilibili.com/video/"]') }).first();
    const play = player.getByRole("button", { name: locale === "en" ? /^Play:/ : /^播放：/ });
    await play.click();
    const frameTitle = await player.locator("iframe").getAttribute("title");
    assert.ok(frameTitle);
    if (locale === "en") assert.doesNotMatch(frameTitle, /\p{Script=Han}/u);
    assert.ok(await player.getByRole("link", { name: locale === "en" ? "Watch on Bilibili" : "在 B 站观看", exact: true }).isVisible());
    const next = locale === "en" ? "zh" : "en";
    await page.getByRole("button", { name: locale === "zh" ? "Switch to English" : "切换为中文", exact: true }).filter({ visible: true }).first().click();
    await metadata(next);
    assert.ok(await player.getByRole("link", { name: next === "en" ? "Watch on Bilibili" : "在 B 站观看", exact: true }).isVisible());
    assert.equal(/\p{Script=Han}/u.test(await player.locator("iframe").getAttribute("title")), next === "zh");
    await page.reload({ waitUntil: "domcontentloaded" });
    await metadata(next);
    // Navigation can cancel an old document's image/font requests. Independently verify every
    // requested local URL, including those cancelled before the browser received a response.
    const resources = [...requestedResources];
    for (let offset = 0; offset < resources.length; offset += 6) {
      const results = await Promise.allSettled(resources.slice(offset, offset + 6).map(async url => {
        const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(15000) });
        assert.equal(response.status, 200, url);
        if (/\.(?:m?js|css|woff2?|ttf|otf|jpe?g|png|webp|svg|glb|m4a|mp4|pdf)$/.test(new URL(url).pathname)) {
          assert.doesNotMatch(response.headers.get("content-type") ?? "", /text\/html/, `Asset returned HTML: ${url}`);
        }
      }));
      for (const result of results) if (result.status === "rejected") throw result.reason;
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(badResources, []);
    console.log(JSON.stringify({ mode, width, locale, staticHtml: files.length, metadataPages: 16, personFiles: Object.keys(PERSON_DOSSIERS).length, journalAndCaseNavigationAndReload: true, bilingualPlayerAndMetadata: true, deferredInitialResources: true, rapidMotorcycleConfirmation: true }));
    await context.close();
  }
} finally {
  await browser?.close();
  if (server.pid) {
    try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
    await Promise.race([new Promise(resolve => server.once("exit", resolve)), new Promise(resolve => setTimeout(resolve, 2000))]);
    try { process.kill(-server.pid, "SIGKILL"); } catch { /* Preview already exited. */ }
  }
}
