import test from "node:test";
import assert from "node:assert/strict";
import { startGearPreview, renderGearAfter, pauseGearClock } from "./lib/gear-ui-harness.mjs";

// Inspect the real Web Audio nodes while still decoding and playing the shipped AAC recording.
async function instrument(page) {
  await page.clock.install();
  await page.addInitScript(() => {
    const Base = window.AudioContext;
    const log = window.__engineAudio = { contexts: [], sources: [], oscillators: 0, decoded: [] };
    window.AudioContext = class extends Base {
      constructor(options) { super(options); log.contexts.push(this); }
      createGain() {
        const gain = super.createGain();
        this.master ??= gain;
        return gain;
      }
      createOscillator() { log.oscillators++; return super.createOscillator(); }
      createBufferSource() {
        const source = super.createBufferSource();
        const record = { source, started: false, ended: false, args: [] };
        log.sources.push(record);
        const start = source.start.bind(source), connect = source.connect.bind(source);
        source.start = (...args) => { record.started = true; record.args = args; return start(...args); };
        source.connect = target => { record.gain = target; return connect(target); };
        source.addEventListener("ended", () => { record.ended = true; });
        return source;
      }
      decodeAudioData(data) {
        return super.decodeAudioData(data).then(buffer => {
          log.decoded.push({ duration: buffer.duration, rate: buffer.sampleRate, channels: buffer.numberOfChannels });
          return buffer;
        });
      }
    };
  });
}

async function board(page) {
  await page.locator(".gear-batmobile-part-picker summary").click();
  await page.locator(".gear-batmobile-parts").getByRole("button", { name: "驾驶位", exact: true }).click();
  await page.locator(".gear-batmobile-selection").getByRole("button", { name: "上车", exact: true }).click();
  await page.waitForFunction(() => document.querySelector(".gear-batmobile")?.dataset.mode === "cockpit");
  await page.waitForFunction(() => document.activeElement?.classList.contains("gear-batmobile-step-out"));
  await page.waitForFunction(() => document.querySelector("[data-detail]")?.dataset.detail === "ultra", undefined, { timeout: 60000 });
}

async function hold(page, selector, ms) {
  await pauseGearClock(page);
  await page.locator(selector).focus();
  await page.keyboard.down("Space");
  await renderGearAfter(page, ms);
  await page.keyboard.up("Space");
  await page.clock.resume();
}

async function ignite(page) {
  await pauseGearClock(page);
  await page.locator(".gear-batmobile-ignite").focus();
  await page.keyboard.down("Space");
  await renderGearAfter(page, 1400);
  await page.locator(".gear-batmobile-throttle").waitFor();
  await page.keyboard.up("Space");
  await page.clock.resume();
}

async function revToRedline(page) {
  await pauseGearClock(page);
  await page.locator(".gear-batmobile-throttle").focus();
  await page.keyboard.down("Space");
  await renderGearAfter(page, 2400);
  await page.waitForFunction(() => document.querySelector(".gear-batmobile-throttle")?.dataset.redline === "true");
  await page.keyboard.up("Space");
  await page.clock.resume();
}

const activeVoices = page => page.evaluate(() => window.__engineAudio.sources.filter(s => s.started && !s.ended).length);
const waitSilent = page => page.waitForFunction(() => window.__engineAudio.sources.every(s => !s.started || s.ended));

test("Batmobile original engine recording follows cockpit controls", { timeout: 600000 }, async t => {
  const { base, browser } = await startGearPreview(t, 4209);
  for (const [name, viewport] of [["desktop", { width: 1440, height: 1000 }], ["mobile", { width: 390, height: 844 }]]) {
    await t.test(name, async () => {
      const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
      try {
        page.setDefaultTimeout(15000);
        await instrument(page);
        const errors = [], audioRequests = [];
        page.on("pageerror", e => errors.push(e.message));
        page.on("request", r => { if (/engine-recording\.m4a|engine-ignition-fade\.mp4/.test(r.url())) audioRequests.push(r.url()); });
        await page.goto(`${base}/gear#batmobile-look`, { waitUntil: "networkidle" });
        await page.locator(".gear-batmobile").waitFor();
        assert.deepEqual(audioRequests, [], "audio and video stay unloaded until the visitor boards");
        await board(page);
        await page.waitForFunction(() => window.__engineAudio.decoded.length === 1);
        const decoded = await page.evaluate(() => window.__engineAudio.decoded[0]);
        assert.equal(decoded.rate, 44100); assert.equal(decoded.channels, 2);
        assert.ok(Math.abs(decoded.duration - 20.1) < 1024 / 44100, "AAC decoder padding stays within one packet");
        assert.equal(audioRequests.length, 1);
        assert.equal(await activeVoices(page), 0, "boarding only prepares the recording");

        await hold(page, ".gear-batmobile-ignite", 250);
        await waitSilent(page);
        assert.ok(await page.locator(".gear-batmobile-ignite").isVisible(), "releasing early cancels ignition");
        await ignite(page);
        await page.locator(".gear-batmobile-throttle").waitFor();
        await page.waitForFunction(() => window.__engineAudio.sources.filter(s => s.started && !s.ended).length === 2);
        const loops = await page.evaluate(() => window.__engineAudio.sources.filter(s => !s.ended).map(({ source }) => ({ loop: source.loop, rate: source.playbackRate.value, detune: source.detune.value, duration: source.buffer.duration, channels: source.buffer.numberOfChannels })));
        assert.deepEqual(loops.sort((a, b) => a.duration - b.duration), [2.88, 3.38].map(duration => ({ loop: true, rate: 1, detune: 0, duration, channels: 2 })), "throttle and idle loops keep the original speed");
        assert.equal(await page.evaluate(() => window.__engineAudio.oscillators), 0, "no synthesised tone is used");

        await page.getByRole("button", { name: "声音 · 开", exact: true }).click();
        await page.waitForFunction(() => window.__engineAudio.contexts[0].master.gain.value < .01);
        await page.getByRole("button", { name: "声音 · 关", exact: true }).click();
        await page.waitForFunction(() => window.__engineAudio.contexts[0].master.gain.value > .8);
        const sourcesBeforeThrottle = await page.evaluate(() => window.__engineAudio.sources.length);
        // GPU stalls must not turn this deliberately short press into a red-line drive clip.
        await pauseGearClock(page);
        await page.locator(".gear-batmobile-throttle").focus();
        await page.keyboard.down("Space");
        await renderGearAfter(page, 500);
        await page.waitForFunction(() => window.__engineAudio.sources.filter(s => !s.ended && s.source.loop)[1].gain.gain.value > .15);
        const revGain = await page.evaluate(() => window.__engineAudio.sources.filter(s => !s.ended && s.source.loop)[1].gain.gain.value);
        await page.keyboard.up("Space");
        await renderGearAfter(page, 1500);
        await page.clock.resume();
        const attacks = await page.evaluate(from => window.__engineAudio.sources.slice(from).filter(s => !s.source.loop).map(s => ({ offset: s.args[1], duration: s.args[2], rate: s.source.playbackRate.value })), sourcesBeforeThrottle);
        assert.deepEqual(attacks, [{ offset: .95, duration: 2.25, rate: 1 }], "pressing the throttle plays the original 17.35 s engine attack immediately");
        assert.ok(revGain > .1, "throttle brings in the stronger original recording");
        await page.waitForFunction(() => window.__engineAudio.sources.filter(s => !s.ended && s.source.loop)[1].gain.gain.value < .01);
        assert.equal(await page.locator(".gear-batmobile-engine-video").evaluate(el => el.open), false, "releasing below the red line returns to idle");
        assert.equal(audioRequests.length, 1, "revving reuses the same decoded recording");

        // Staying at idle crosses several loop boundaries without adding voices or changing pitch.
        await page.waitForTimeout(6200);
        assert.equal(await activeVoices(page), 2);
        await page.getByRole("button", { name: "声音 · 开", exact: true }).click();
        await revToRedline(page);
        const dialog = page.locator(".gear-batmobile-engine-video");
        await page.waitForFunction(() => document.querySelector(".gear-batmobile-engine-video").open);
        await waitSilent(page);
        assert.equal(await dialog.locator("video").evaluate(video => video.muted), true, "film playback respects the sound toggle");
        await page.waitForFunction(() => document.querySelector(".gear-batmobile-engine-video video").readyState >= 2);
        const film = await dialog.locator("video").evaluate(async video => {
          video.pause();
          const canvas = document.createElement("canvas"); canvas.width = 160; canvas.height = 67;
          const context = canvas.getContext("2d");
          async function lumaAt(time) {
            await new Promise(done => { video.addEventListener("seeked", done, { once: true }); video.currentTime = time; });
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
            let sum = 0;
            for (let i = 0; i < pixels.length; i += 4) sum += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
            return sum / (pixels.length / 4);
          }
          return { duration: video.duration, width: video.videoWidth, height: video.videoHeight,
            first: await lumaAt(0), middle: await lumaAt(19.1), last: await lumaAt(video.duration - .05) };
        });
        assert.ok(Math.abs(film.duration - 26.1) < .05);
        assert.equal(film.width, 1920); assert.equal(film.height, 804);
        assert.ok(film.first < 1 && film.last < 1, "film begins and ends on black frames");
        assert.ok(film.middle > 5, "the engine scene remains visible between the fades");
        assert.equal(audioRequests.filter(url => url.endsWith(".mp4")).length > 0, true);
        await dialog.getByRole("button", { name: "关闭视频", exact: true }).click();
        await page.waitForFunction(() => document.querySelector(".gear-batmobile").dataset.mode === "exterior");
        await waitSilent(page);
        await board(page);
        await page.waitForFunction(() => window.__engineAudio.sources.filter(s => !s.ended).length === 2);
        assert.equal(await page.getByRole("button", { name: "声音 · 关", exact: true }).getAttribute("aria-pressed"), "false");
        await page.getByRole("button", { name: "下车", exact: true }).click();
        await waitSilent(page);
        await page.getByRole("button", { name: "熄火", exact: true }).click();
        await board(page);
        await page.getByRole("button", { name: "声音 · 关", exact: true }).click();
        await ignite(page);
        // Leave during ignition feedback without waiting for the button's entrance animation to settle.
        await page.getByRole("button", { name: "下车", exact: true }).press("Enter");
        await waitSilent(page);
        await page.waitForTimeout(350);
        assert.equal(await activeVoices(page), 0, "leaving immediately after ignition cannot start delayed audio");
        await page.getByRole("button", { name: "返回蝙蝠洞", exact: true }).click();
        await page.waitForFunction(() => window.__engineAudio.contexts.every(audio => audio.state === "closed"));
        assert.deepEqual(errors, []);
      } finally { await page.close(); }
    });
  }

  await t.test("slow loading and cancellation", async () => {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await instrument(page);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await page.route("**/engine-recording.m4a", async route => { await gate; await route.continue(); });
    await page.goto(`${base}/gear#batmobile-look`, { waitUntil: "networkidle" });
    await page.locator(".gear-batmobile").waitFor();
    await board(page);
    await ignite(page);
    await page.getByRole("button", { name: "下车", exact: true }).click();
    release();
    await page.waitForFunction(() => window.__engineAudio.decoded.length === 1);
    assert.equal(await activeVoices(page), 0, "late downloads cannot revive cancelled sounds");
    await board(page);
    await page.waitForFunction(() => window.__engineAudio.sources.filter(s => !s.ended).length === 2);
    await page.getByRole("button", { name: "下车", exact: true }).click();
    await page.getByRole("button", { name: "返回蝙蝠洞", exact: true }).click();
    await page.waitForFunction(() => window.__engineAudio.contexts.every(audio => audio.state === "closed"));
    assert.deepEqual(errors, []);
    await page.close();
  });
});
