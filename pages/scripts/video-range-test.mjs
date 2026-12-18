import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import worker from "../worker.mjs";

const paths = ["/assets/agdf.mp4", "/assets/meet-pit/en.mp4", "/assets/meet-pit/de.mp4"];
const [path] = paths;
const site = "https://example.test";
const build = new URL("../dist/", import.meta.url);
const rules = readFileSync(new URL("_headers", build), "utf8");
const config = JSON.parse(readFileSync(new URL("../wrangler.jsonc", import.meta.url)));
assert.equal(config.main, "./worker.mjs");
assert.equal(config.assets.binding, "ASSETS");
function validateRoutes(routes, headers) {
  assert.deepEqual(routes, paths, "unexpected film routes");
  for (const film of paths) {
    const size = statSync(new URL(film.slice(1), build)).size;
    assert.ok(headers.includes(`${film}\n  X-Asset-Size: ${size}\n`), "incorrect film size for " + film);
  }
}
validateRoutes(config.assets.run_worker_first, rules);
assert.throws(() => validateRoutes(paths.slice(1), rules), /unexpected film routes/);
assert.throws(() => validateRoutes(paths, rules.replace(/Size: \d+/, "Size: 1")), /incorrect film size/);

// Node has no Workers FixedLengthStream. Check the exact byte count here.
// The real runtime's Content-Length and asset routing are verified under Wrangler.
globalThis.FixedLengthStream = class extends TransformStream {
  constructor(expected) {
    let count = 0;
    super({
      transform(chunk, controller) {
        count += chunk.byteLength;
        controller.enqueue(chunk);
      },
      flush() { assert.equal(count, expected); },
    });
  }
};

const etag = '"film-v1"';
const modified = "Wed, 16 Dec 2026 10:00:00 GMT";
const film = "0123456789";
function get(range, { url = path, headers = {}, response = {}, body = film, status = 200, method = "GET" } = {}) {
  const request = new Request(site + url + "?v=1", { method, headers: { range, ...headers } });
  return worker.fetch(request, {
    ASSETS: {
      fetch(input) {
        assert.equal(input.url, request.url);
        assert.equal(input.method, method);
        assert.equal(input.headers.has("range"), false);
        assert.equal(input.headers.has("if-range"), false);
        assert.equal(input.headers.get("if-none-match"), request.headers.get("if-none-match"));
        return new Response(body, {
          status,
          headers: {
            etag, "x-asset-size": "10", "content-type": "video/mp4",
            "content-digest": "whole-file", "cache-control": "max-age=20",
            "last-modified": modified, date: "Wed, 16 Dec 2026 10:05:00 GMT", ...response,
          },
        });
      },
    },
  });
}

// Exercise the actual built files through the Worker with no upstream Content-Length.
for (const url of paths) {
  const body = readFileSync(new URL(url.slice(1), build));
  const options = { url, body, response: { "x-asset-size": String(body.length) } };
  const start = Math.floor(body.length / 2);
  const partial = await get(`bytes=${start}-${start + 1023}`, options);
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get("content-range"), `bytes ${start}-${start + 1023}/${body.length}`);
  assert.deepEqual(Buffer.from(await partial.arrayBuffer()), body.subarray(start, start + 1024));
  const outside = await get(`bytes=${body.length}-`, options);
  assert.equal(outside.status, 416);
  assert.equal(outside.headers.get("content-range"), `bytes */${body.length}`);
}

for (const [range, span, expected] of [
  ["bytes=0-1", "0-1", "01"], ["BYTES=0003-05", "3-5", "345"],
  ["bytes=7-", "7-9", "789"], ["bytes=-2", "8-9", "89"],
  ["bytes=9-999999999999999999999", "9-9", "9"],
  ["bytes=-999999999999999999999", "0-9", film],
]) {
  const r = await get(range);
  assert.equal(r.status, 206, range);
  assert.equal(r.headers.get("content-range"), `bytes ${span}/10`);
  assert.equal(r.headers.get("content-type"), "video/mp4");
  assert.equal(r.headers.get("accept-ranges"), "bytes");
  assert.equal(r.headers.get("cache-control"), "max-age=20");
  assert.equal(r.headers.get("etag"), etag);
  assert.equal(r.headers.has("content-digest"), false);
  assert.equal(r.headers.has("x-asset-size"), false);
  assert.equal(await r.text(), expected, range);
}

for (const range of ["bytes=10-", "bytes=-0", "bytes=999999999999999999999-"]) {
  const r = await get(range);
  assert.equal(r.status, 416);
  assert.equal(r.headers.get("content-range"), "bytes */10");
  assert.equal(await r.text(), "");
}

for (const range of ["items=0-2", "bytes=-", "bytes=4-2", "bytes=0-1,4-5", "bytes=1x-5",
  "bytes=999999999999999999999-999999999999999999998"]) {
  const r = await get(range);
  assert.equal(r.status, 200);
  assert.equal(await r.text(), film);
}

for (const [validator, expected, response] of [
  [etag, 206], [modified, 206], ['"stale"', 200], ["W/" + etag, 200],
  [modified, 200, { date: modified }], ["invalid", 200],
]) {
  const r = await get("bytes=2-4", { headers: { "if-range": validator }, response });
  assert.equal(r.status, expected);
  assert.equal(await r.text(), expected === 206 ? "234" : film);
}

for (const status of [302, 304, 404, 500]) {
  const r = await get("bytes=2-4", { status, body: null, headers: { "if-none-match": etag } });
  assert.equal(r.status, status);
  assert.equal(r.headers.has("x-asset-size"), false);
}
for (const response of [{ "x-asset-size": "" }, { "content-encoding": "gzip" }]) {
  const r = await get("bytes=2-4", { response });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), film);
}
const head = await get("bytes=2-4", { method: "HEAD", body: null });
assert.equal(head.status, 200);
assert.equal(head.headers.get("content-length"), "10");
assert.equal(head.body, null);

for (const [url, method] of [[path + "x", "GET"], ["/", "GET"], [path, "POST"],
  ["/assets/meet-pit/en.vtt", "GET"], ["/assets/meet-pit/de.jpg", "GET"], ["/assets/other.mp4", "GET"]]) {
  const input = new Request(site + url, { method, headers: { range: "bytes=0-1" } });
  const result = await worker.fetch(input, { ASSETS: { fetch: request => request } });
  assert.equal(result, input);
}

const short = await get("bytes=2-6", { body: "123" });
await assert.rejects(short.text(), /Incomplete video range/);
let cancelled = false;
const body = new ReadableStream({
  pull(controller) { controller.enqueue(new Uint8Array([0])); },
  cancel() { cancelled = true; },
});
const interrupted = await get("bytes=1-8", { body });
await interrupted.body.cancel();
await new Promise(resolve => setImmediate(resolve));
assert.ok(cancelled, "A new seek must release the previous reader");
console.log("Film routing, range, validator, stream failure and cancellation tests passed");
