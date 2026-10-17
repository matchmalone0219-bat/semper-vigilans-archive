import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "http://127.0.0.1:4210";
test("archive recovery and remaining mobile paths", { timeout: 180000 }, async t => {
  const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "dev", "--host", "127.0.0.1", "--port", "4210", "--strictPort"], { cwd: root, stdio: "pipe", detached: true });
  let log = "", browser;
  for (const stream of [server.stdout, server.stderr]) stream.on("data", chunk => { log = (log + chunk).slice(-4000); });
  t.after(async () => { await browser?.close(); try { process.kill(-server.pid, "SIGKILL"); } catch { server.kill("SIGKILL"); } });
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(log);
    if (log.includes(`${base}/`)) { try { ready = (await fetch(base)).ok; } catch { /* not ready yet */ } }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, log);
  browser = await chromium.launch({ headless: true, args: ["--enable-unsafe-swiftshader"] });
  async function pageFor(width, locale) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
    await page.addInitScript(locale => localStorage.setItem("sv_lang", JSON.stringify({state:{locale},version:0})), locale);
    return page;
  }
  async function focusIs(locator) { await locator.page().waitForFunction(el => el === document.activeElement, await locator.elementHandle()); }
  async function interrupt(page) {
    let injected = false;
    await page.route("**/src/routes/people.index.tsx?tsr-split=component*", async route => {
      if (injected) return route.continue();
      injected = true;
      const response = await route.fetch();
      const source = await response.text();
      assert.ok(source.includes("function PeopleIndex() {"));
      await route.fulfill({ response, body: source.replace("function PeopleIndex() {", 'function PeopleIndex() { throw new Error("TEST_PRIVATE_INTERNAL_DETAILS");') });
    });
    await page.goto(`${base}/people?from=reading#biography`, { waitUntil: "networkidle" });
    await page.locator("#archive-error-title").waitFor();
    assert.equal(injected, true);
    assert.ok(!(await page.locator("body").innerText()).includes("TEST_PRIVATE_INTERNAL_DETAILS"));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  for (const [width, locale] of [[1280,"zh"],[320,"en"]]) {
    await t.test(`error ${width}px ${locale}: retry reloads the same address and recovers`, async () => {
      const page = await pageFor(width,locale);
      await interrupt(page);
      const before=page.url();
      await page.getByRole("button", {name:locale==="zh"?"重新载入":"Reload Page",exact:true}).press("Enter");
      await page.locator(".people-page").waitFor();
      assert.equal(page.url(),before);
      assert.equal(await page.locator("#archive-error-title").count(),0);
      await page.close();
    });
    await t.test(`error ${width}px ${locale}: archive home is an independent recovery route`, async () => {
      const page = await pageFor(width,locale);
      await interrupt(page);
      const home=page.getByRole("link",{name:locale==="zh"?"返回档案首页":"Archive Home",exact:true});
      assert.equal(await home.getAttribute("href"),"/");
      await home.press("Enter");
      await page.waitForURL(`${base}/`);
      await page.locator(".signals-hub").waitFor();
      assert.equal(await page.locator("#archive-error-title").count(),0);
      await page.close();
    });
  }
  for (const [width,locale] of [[1280,"zh"],[320,"en"]]) {
    await t.test(`relations fullscreen ${width}px ${locale}: focus stays inside and returns with selection preserved`, async () => {
      const page=await pageFor(width,locale);
      await page.goto(`${base}/dossier#relations`,{waitUntil:"networkidle"});
      const ribbon=page.locator('[data-relation-select="bruce"]');
      assert.match(await ribbon.innerText(), locale==="zh"?/布鲁斯/:/Bruce Wayne/);
      await ribbon.press("Enter");
      const opener=page.getByRole("button",{name:locale==="zh"?"全屏检视":"War Room",exact:true});
      await opener.press("Enter");
      const dialog=page.getByRole("dialog");
      await dialog.waitFor();
      await focusIs(dialog.locator("[data-modal-close]"));
      await page.keyboard.press("Shift+Tab");
      assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)), "reverse traversal cannot enter the background");
      const steps = await dialog.locator("button, a, [tabindex='0']").count() + 2;
      for(let i=0;i<steps;i++) {
        await page.keyboard.press("Tab");
        assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)), "complete traversal wraps inside fullscreen");
      }
      await dialog.locator('[data-relation-node="selina"]').press("Space");
      assert.equal(await dialog.locator('[data-relation-node="selina"]').getAttribute("aria-pressed"),"true");
      await page.keyboard.press("Escape");
      await dialog.waitFor({state:"detached"});
      await focusIs(opener);
      assert.equal(await page.locator('[data-relation-node="selina"]').getAttribute("aria-pressed"),"true");
      assert.equal(await page.evaluate(()=>document.body.style.overflow),"");
      await opener.press("Enter");
      await dialog.locator("[data-modal-close]").press("Enter");
      await dialog.waitFor({state:"detached"});
      await focusIs(opener);
      await page.close();
    });
  }
  for (const [width,locale] of [[390,"zh"],[320,"en"]]) {
    await t.test(`map ${width}px ${locale}: three boroughs retain reachable details and close focus`,async()=>{
      const page=await pageFor(width,locale);
      await page.goto(`${base}/places`,{waitUntil:"networkidle"});
      await page.getByRole("button",{name:locale==="zh"?"平面图":"Flat Map",exact:true}).click();
      for (const view of ["flat", "model"]) {
        for(const [region,id,nameZh,nameEn] of [["Downtown","iceberg","冰山俱乐部","The Iceberg Lounge"],["Midtown","wayne-tower","韦恩塔","Wayne Tower"],["Uptown","arkham","阿卡姆州立医院/疯人院","Arkham State Hospital"]]) {
          await page.getByRole("button",{name:new RegExp(locale==="zh"?({Downtown:"下城",Midtown:"中城",Uptown:"上城"}[region]):region)}).first().click();
          await page.getByRole("button",{name:view==="model"?(locale==="zh"?"3D 沙盘":"3D Model"):(locale==="zh"?"平面图":"Flat Map"),exact:true}).click();
          if(view==="model") await page.locator("[data-city-model] canvas").waitFor();
          const marker=view==="model"||region==="Downtown" ? page.getByRole("button",{name:locale==="zh"?`查看${nameZh}`:`View ${nameEn}`,exact:true}) : page.locator(`[data-transit-station="${id}"]`);
          await marker.press("Enter");
          const dialog=page.getByRole("dialog");
          await dialog.waitFor();
          const close=dialog.getByRole("button",{name:region==="Downtown"?(locale==="zh"?"关闭地点介绍":"Close landmark details"):(locale==="zh"?"关闭交通地点介绍":"Close transit details"),exact:true});
          await focusIs(close);
          const box=await close.boundingBox();
          assert.ok(box.x>=0&&box.x+box.width<=width&&box.y>=60&&box.y+box.height<=844&&box.width>=44&&box.height>=44,"close remains inside viewport below navigation");
          const link=dialog.locator(`a[href$="/places/${id}"]`).first();
          assert.ok(await link.isVisible());
          await page.keyboard.press("Escape");
          await dialog.waitFor({state:"hidden"});
          await focusIs(marker);
        }
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.close();
    });
    await t.test(`details ${width}px ${locale}: long names, sparse stills and paired locations remain readable without web fonts`,async()=>{
      const page=await pageFor(width,locale);
      for(const path of ["/people/bruce","/people/thomas","/people/martha","/people/mitchell-son","/people/joker","/places/wayne-tower","/places/cave","/places/arkham","/places/orphanage"]){
        await page.goto(`${base}${path}`,{waitUntil:"networkidle"});
        await page.locator("main h1").waitFor();
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path);
        const nav=page.locator("main nav").first();
        await nav.locator("a").first().focus();
        assert.ok(await nav.evaluate(el=>el.contains(document.activeElement)),path);
      }
      await page.close();
    });
  }
  await t.test("English log disclosure counts and small functional red share a readable palette",async()=>{
    const page=await pageFor(320,"en");
    await page.goto(`${base}/dossier#log`,{waitUntil:"networkidle"});
    const count=page.locator('section#log details summary .font-mono').first();
    await count.waitFor();
    assert.match(await count.innerText(),/items?/);
    const theme=await page.evaluate(()=>{
      const s=getComputedStyle(document.documentElement);
      return {text:s.getPropertyValue("--color-blood-text").trim(),brand:s.getPropertyValue("--color-blood").trim(),backgrounds:["--color-bg","--color-surface","--color-elevated"].map(k=>s.getPropertyValue(k).trim())};
    });
    const luminance=hex=>{
      const values=hex.replace("#","").match(/../g).map(h=>parseInt(h,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
      return values[0]*.2126+values[1]*.7152+values[2]*.0722;
    };
    assert.equal(theme.brand,"#c4161c");
    for(const bg of theme.backgrounds) assert.ok((luminance(theme.text)+.05)/(luminance(bg)+.05)>=4.5,`${theme.text} / ${bg}`);
    for(const path of ["/gallery","/notes/waiting-for-gotham","/places"]){
      await page.goto(`${base}${path}`,{waitUntil:"networkidle"});
      const label=page.locator("main .text-blood-text").first();
      assert.equal(await label.evaluate(el=>getComputedStyle(el).color),"rgb(240, 119, 124)");
    }
    await page.close();
  });
});
