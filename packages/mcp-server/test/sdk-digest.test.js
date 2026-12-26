import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { computeSdkRuntimeDigest } from "../../../scripts/write-mcp-sdk-digest.mjs";
import { renderPluginMcpSdkBundle, runtimeSdkClosure } from "../../../scripts/sync-plugin-mcp.js";

// The committed expected SDK digest must describe the reviewed, installed SDK tree (run `npm ci` here first).
const committed = JSON.parse(readFileSync(new URL("../sdk-runtime-digest.json", import.meta.url), "utf8"));
assert.deepEqual(committed, computeSdkRuntimeDigest(), "sdk-runtime-digest.json is stale; run npm run mcp:sdk-digest");

// The plugin bundle carries exactly the runtime closure, never a dev dependency.
const bundle = renderPluginMcpSdkBundle();
const lock = JSON.parse(bundle["package-lock.json"]);
assert.deepEqual(Object.fromEntries(Object.entries(lock.packages).map(([name, entry]) => [name, entry.version])), {
  "": undefined,
  "node_modules/@modelcontextprotocol/core": "2.6.0",
  "node_modules/@modelcontextprotocol/server": "2.6.0",
  "node_modules/@opentelemetry/api": "1.9.1",
  "node_modules/zod": "4.6.7",
});
assert.ok(Object.values(lock.packages).every((entry) => !entry.dev));
assert.deepEqual(JSON.parse(bundle["package.json"]).dependencies, { "@modelcontextprotocol/server": "2.6.0", zod: "4.6.7" });
const incomplete = structuredClone(lock);
delete incomplete.packages["node_modules/@modelcontextprotocol/server"].dependencies["@opentelemetry/api"];
assert.throws(() => runtimeSdkClosure(incomplete), /AGDF_MCP_SDK_PACKAGE_SET_MISMATCH/);
assert.equal(JSON.parse(bundle["expected-sdk.json"]).sdk_digest, committed.sdk_digest);

// A drifted digest source fails the drift check and is refused instead of being shipped.
const altered = { ...committed, sdk_digest: "0".repeat(64) };
assert.notDeepEqual(altered, computeSdkRuntimeDigest());
const stale = { ...committed, packages: committed.packages.map((entry) => (entry.name === "zod" ? { ...entry, version: "4.9.9" } : entry)) };
assert.throws(() => renderPluginMcpSdkBundle({ digestSource: stale }), /sdk-runtime-digest.json is stale/);

console.log("MCP SDK digest tests passed");
