// With Pages preview running, use: node pages/scripts/opening-playback-test.mjs [preview URL]
// Requires control-ui's Playwright and WebKit with H.264 playback.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { openingFilm } from "../films.mjs";

const require = createRequire(new URL("../../packages/control-ui/package.json", import.meta.url));
const { webkit, devices, expect } = require("@playwright/test");
const site = process.argv[2] ?? "http://localhost:4321/";
const browser = await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH });
const errors = [];

async function open(reducedMotion, failure) {
  const page = await browser.newPage({ ...devices["iPad Pro 11"], reducedMotion });
  page.on("pageerror", error => errors.push(error.message));
  let requests = 0;
  await page.route(new URL(openingFilm, site).href, route => {
    requests++;
    if (failure === "unavailable") return route.fulfill({ status: 503, body: "Unavailable" });
    if (failure === "interrupted" && requests > 1) return route.abort("connectionreset");
    return route.continue();
  });
  await page.goto(site);
  const player = page.locator("#home video:visible");
  const status = page.locator("#home [role=status]");
  const retry = status.getByRole("button", { name: "Retry film" });
  return { page, player, status, retry, requestCount: () => requests, restore: () => { failure = null; } };
}

async function checkPlayback({ player, status }) {
  await expect.poll(() => player.evaluate(v => !v.paused && v.currentTime > 0.2 && v.playsInline)).toBe(true);
  // Verify the browser is presenting new frames, even if its quality counters stay at zero.
  const frameTime = () => player.evaluate(v => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("No video frame presented")), 3000);
    v.requestVideoFrameCallback((_, frame) => {
      clearTimeout(timer);
      resolve(frame.mediaTime);
    });
  }));
  const first = await frameTime();
  assert.ok(await frameTime() > first);
  await expect(status).toBeEmpty();
}

try {
  const normal = await open("no-preference");
  await checkPlayback(normal);
  await normal.page.close();

  for (const failure of ["unavailable", "interrupted"]) {
    const manual = failure === "interrupted";
    const session = await open(manual ? "reduce" : "no-preference", failure);
    const { page, player, status, retry, requestCount, restore } = session;
    if (manual) {
      await page.waitForTimeout(500);
      assert.equal(requestCount(), 0, "reduced motion should wait for a gesture");
      await player.tap();
    }
    await expect(retry).toBeVisible();
    await expect(status.getByRole("link")).toBeVisible();
    await expect(status.getByRole("link")).toHaveAttribute("href", openingFilm);
    if (failure === "interrupted") assert.ok(requestCount() > 1, "interrupt after the first range request");
    const initial = requestCount();
    await page.waitForTimeout(600);
    assert.equal(requestCount(), initial, "a failure must not launch a retry loop");

    // Fail a second time before restoring the network.
    await retry.tap();
    await expect.poll(requestCount).toBeGreaterThan(initial);
    await expect(retry).toBeVisible();
    const previous = requestCount();
    restore();
    if (manual) await player.tap();
    else await retry.tap();
    await checkPlayback(session);
    assert.ok(requestCount() > previous, "one tap must make a fresh request");
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log("WebKit opening film playback, failed loads and touch recovery passed");
} finally {
  await browser.close();
}
