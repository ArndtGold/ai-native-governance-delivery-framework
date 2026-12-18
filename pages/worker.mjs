import { filmPaths } from "./films.mjs";

// Ignore unsupported syntax. A valid range that cannot intersect the file is a 416.
function byteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  const [, first, last] = match;
  if (!first) {
    const length = Math.min(Number(last), size);
    return length ? { start: size - length, end: size - 1 } : { unsatisfiable: true };
  }

  // Check ordering before clamping, even when both offsets exceed JS precision.
  const a = first.replace(/^0+/, "");
  const b = last.replace(/^0+/, "");
  if (last && (a.length > b.length || (a.length === b.length && a > b))) return null;
  const start = Number(first);
  if (start >= size) return { unsatisfiable: true };
  return { start, end: last ? Math.min(Number(last), size - 1) : size - 1 };
}

function matchesIfRange(value, headers) {
  if (value === null) return true;
  if (value.startsWith('"')) return value === headers.get("etag");
  // Only trust an exact modification date with enough separation from the origin Date.
  return value === headers.get("last-modified")
    && Date.parse(headers.get("date")) - Date.parse(value) >= 60_000;
}

function streamRange(body, start, end) {
  const output = new FixedLengthStream(end - start + 1);
  let offset = 0;
  const slice = new TransformStream({
    transform(chunk, controller) {
      const first = Math.max(start - offset, 0);
      const limit = Math.min(end + 1 - offset, chunk.byteLength);
      if (first < limit) controller.enqueue(chunk.subarray(first, limit));
      offset += chunk.byteLength;
      if (offset > end) controller.terminate(); // Cancel further reads of the full asset.
    },
    flush(controller) {
      if (offset <= end) controller.error(new Error("Incomplete video range"));
    },
  });
  // Start without awaiting the consumer. pipeTo propagates aborts and cancellation
  // to the opposite stream, including when a seek replaces an in-flight request.
  body.pipeThrough(slice).pipeTo(output.writable).catch(() => {});
  return output.readable;
}

export default {
  async fetch(request, env) {
    if (!filmPaths.includes(new URL(request.url).pathname) || !["GET", "HEAD"].includes(request.method)) {
      return env.ASSETS.fetch(request);
    }

    const upstream = new Request(request);
    upstream.headers.delete("range");
    upstream.headers.delete("if-range");
    const asset = await env.ASSETS.fetch(upstream);
    const file = new Response(asset.body, asset);
    const headers = file.headers;
    const builtSize = headers.get("x-asset-size");
    headers.delete("x-asset-size");
    const encoding = file.headers.get("content-encoding");
    // The asset binding may omit Content-Length even when the wire response has it.
    const size = Number(headers.get("content-length") ?? builtSize);
    if (file.status !== 200 || (encoding && encoding !== "identity")
        || !Number.isSafeInteger(size) || size <= 0) return file;

    headers.set("accept-ranges", "bytes");
    headers.set("content-length", String(size));
    const range = request.method === "GET" && file.body
      && matchesIfRange(request.headers.get("if-range"), headers)
      && byteRange(request.headers.get("range"), size);
    if (!range) return file;

    if (range.unsatisfiable) {
      await file.body.cancel();
      return new Response(null, {
        status: 416,
        headers: { "content-range": `bytes */${size}`, "accept-ranges": "bytes" },
      });
    }

    const { start, end } = range;
    for (const name of ["content-length", "content-md5", "digest", "content-digest"]) headers.delete(name);
    headers.set("content-range", `bytes ${start}-${end}/${size}`);
    // Browsers often start with bytes=0-. Reuse the asset's fixed-length stream
    // directly when the whole representation was selected.
    const body = start === 0 && end === size - 1 ? file.body : streamRange(file.body, start, end);
    return new Response(body, { status: 206, headers });
  },
};
