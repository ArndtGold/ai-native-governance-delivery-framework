// Run against npm --prefix pages run preview after a build.
// Reuse the repository's Playwright installation and a local Chrome with H.264.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(new URL("../../packages/control-ui/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const site = process.argv[2] ?? "http://localhost:4321/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const selector = "#meet-pit video";

async function open(options = {}, anchor = "", fontDelay = 0) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  page.setDefaultTimeout(7500);
  page.on("pageerror", error => errors.push(error.message));
  if (fontDelay) {
    // Reproduce a font swap while the browser is navigating to the fragment.
    await page.route("**/*.woff2", async route => {
      await new Promise(resolve => setTimeout(resolve, fontDelay));
      await route.continue();
    });
  }
  const requests = [];
  page.on("request", request => {
    if (request.url().includes("/meet-pit/") && request.url().endsWith(".mp4")) requests.push(request.url());
  });
  await page.goto(site + anchor);
  await page.waitForSelector(selector, { state: "attached" });
  return { page, video: page.locator(selector), requests };
}

async function playing(page, language) {
  await page.waitForFunction(([selector, language]) => {
    const film = document.querySelector(selector);
    return film.currentSrc.endsWith("/" + language + ".mp4") && !film.paused && film.currentTime > 0.2;
  }, [selector, language]);
}

async function openMobilePit(width, height) {
  const options = { isMobile: true, hasTouch: true, viewport: { width, height } };
  const mobile = await open(options, "#meet-pit", 350);
  await mobile.page.evaluate(() => document.fonts.ready);
  await playing(mobile.page, "en");
  // Measure before any interaction. Playwright would scroll a tap target into view.
  const visible = await mobile.page.evaluate(() => {
    const header = document.querySelector("header").getBoundingClientRect();
    return ["#pit-title", "#meet-pit fieldset", "#meet-pit video"].every(selector => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return rect.top >= header.bottom && rect.bottom <= innerHeight && rect.left >= 0 && rect.right <= innerWidth;
    });
  });
  assert.ok(visible, "PIT title, language controls and film must fit on direct entry at " + width + "x" + height);
  return mobile;
}

try {
  const { page, video, requests } = await open();
  await page.waitForFunction(() => [...document.querySelectorAll("#home video")].some(v => !v.paused));
  assert.equal(requests.length, 0, "PIT must not load at the top of the page");
  await page.locator('header a[href="#setup"]:visible').click();
  await page.waitForFunction(() => document.getElementById("setup").getBoundingClientRect().top < 100);
  assert.equal(requests.length, 0, "skipping past PIT must not download the film");
  await page.locator('header a[href="#meet-pit"]:visible').click();
  await playing(page, "en");
  assert.ok(await video.evaluate(v => v.muted && v.textTracks[0].mode === "showing"));
  assert.ok(await page.locator("#home video").evaluateAll(videos => videos.every(v => v.paused)));
  await page.locator('input[value="de"]').check();
  await playing(page, "de");
  assert.ok(await video.evaluate(v => v.muted && v.textTracks[0].language === "de"));
  await video.evaluate(v => {
    v.muted = false;
    v.textTracks[0].mode = "disabled";
  });
  await page.locator('input[value="en"]').check();
  await playing(page, "en");
  assert.ok(await video.evaluate(v => !v.muted && v.textTracks[0].mode === "disabled"),
    "changing language during playback must keep the viewer's audio and caption choices");
  await video.evaluate(v => v.pause());
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  await video.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  assert.ok(await video.evaluate(v => v.paused), "returning must respect a manual pause");
  await page.close();

  const mobile = await openMobilePit(390, 844);
  assert.ok(await mobile.video.evaluate(v => v.muted && v.playsInline));
  await mobile.page.locator('input[value="de"]').tap();
  await playing(mobile.page, "de");
  await mobile.page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await mobile.page.waitForFunction(() => document.querySelector("#meet-pit video").paused);
  const position = await mobile.video.evaluate(v => v.currentTime);
  await mobile.video.scrollIntoViewIfNeeded();
  await mobile.page.waitForFunction(t => document.querySelector("#meet-pit video").currentTime > t, position);
  await mobile.page.close();

  for (const [width, height] of [[320, 568], [568, 320], [844, 390]]) {
    const direct = await openMobilePit(width, height);
    await direct.page.close();
  }

  const menu = await open({ isMobile: true, hasTouch: true, viewport: { width: 360, height: 640 } });
  await menu.page.locator(".mobile-nav summary").tap();
  await menu.page.locator('.mobile-nav a[href="#meet-pit"]').tap();
  await playing(menu.page, "en");
  assert.ok(await menu.page.evaluate(() =>
    location.hash === "#meet-pit" && document.activeElement.id === "pit-title" && !document.querySelector(".mobile-nav").open
  ), "the mobile menu must close and move focus to PIT");
  await menu.page.close();

  const reduced = await open({ reducedMotion: "reduce" });
  await reduced.video.scrollIntoViewIfNeeded();
  await reduced.page.waitForTimeout(600);
  assert.equal(reduced.requests.length, 0);
  await reduced.video.focus();
  await reduced.page.keyboard.press("Space");
  await playing(reduced.page, "en");
  await reduced.page.close();

  const blocked = await open();
  await blocked.video.evaluate(v => {
    v.play = () => {
      delete v.play;
      return Promise.reject(new DOMException("Gesture required", "NotAllowedError"));
    };
  });
  await blocked.video.scrollIntoViewIfNeeded();
  await blocked.page.waitForFunction(() => !Object.hasOwn(document.querySelector("#meet-pit video"), "play"));
  assert.ok(await blocked.video.evaluate(v => v.paused && v.controls && !v.muted));
  await blocked.video.focus();
  await blocked.page.keyboard.press("Space");
  await playing(blocked.page, "en");
  await blocked.page.close();
  assert.deepEqual(errors, []);
  console.log("PIT desktop, mobile, language, pause, reduced motion and blocked autoplay checks passed");
} finally {
  await browser.close();
}
