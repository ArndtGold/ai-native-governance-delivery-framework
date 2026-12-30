import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { LISTING_LIMITS, unicodeLength } from "./contract.js";
import { createClaudePluginManifest, createCodexPluginManifest, createPortablePluginManifest, selectOpenAISettings } from "./manifest.js";
import { renderCodexPluginMcpConfig } from "../../packages/core/lib/runtime/plugin-provenance.js";

function inside(root, candidate) {
  const rel = relative(root, candidate);
  return rel === "" || (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
}

function hasExactCase(root, target) {
  const rel = relative(root, target);
  let current = root;
  for (const segment of rel.split(sep)) {
    if (!statSync(current).isDirectory()) return false;
    if (!readdirSync(current).includes(segment)) return false;
    current = join(current, segment);
  }
  return true;
}

export function listCandidateFiles(root) {
  root = realpathSync(resolve(root));
  const files = [];
  function visit(directory) {
    for (const name of readdirSync(directory).sort()) {
      const path = join(directory, name);
      const stats = lstatSync(path);
      if (stats.isSymbolicLink()) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: symlink not allowed: ${relative(root, path)}`);
      if (stats.isDirectory()) visit(path);
      else if (stats.isFile()) files.push(relative(root, path).replaceAll("\\", "/"));
    }
  }
  visit(root);
  return files;
}

function declaredPath(root, value, label, { directory = false } = {}) {
  if (typeof value !== "string" || !value.startsWith("./")) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: ${label} must start with ./`);
  const target = resolve(root, value);
  if (!inside(root, target)) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: ${label} escapes candidate root`);
  if (!hasExactCase(root, target)) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: ${label} has case mismatch or is missing`);
  const actual = realpathSync(target);
  if (!inside(root, actual)) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: ${label} resolves outside candidate root`);
  const stats = statSync(target);
  if (directory ? !stats.isDirectory() : !stats.isFile()) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: ${label} has wrong type`);
}

function assertReferencedSkillResources(root) {
  const skillsRoot = join(root, "skills");
  for (const skillName of readdirSync(skillsRoot).sort()) {
    const skillRoot = join(skillsRoot, skillName);
    if (!statSync(skillRoot).isDirectory()) continue;
    const skillPath = join(skillRoot, "SKILL.md");
    if (!statSync(skillPath).isFile()) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: skills/${skillName}/SKILL.md`);
    const content = readFileSync(skillPath, "utf8");
    const references = [...content.matchAll(/\.\.\/\.\.\/meta\/([A-Za-z0-9._/-]+)/g)].map((match) => match[1].replace(/[`)\],.;:]+$/, ""));
    for (const reference of references) {
      const target = resolve(root, "meta", reference);
      if (!inside(root, target) || !statSync(target).isFile()) throw new Error(`AGDF_PUBLIC_PLUGIN_BUNDLE_PATH_MISSING: skills/${skillName} references meta/${reference}`);
    }
  }
}

export function validateCandidate(root) {
  root = realpathSync(resolve(root));
  validatePortableProfile(root, { profile: "public" });
  const manifestPath = join(root, ".codex-plugin", "plugin.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (["hooks", "mcp", "mcpServers", "app"].some((key) => Object.hasOwn(manifest, key))) throw new Error("AGDF_PUBLIC_PLUGIN_CONTRACT_INVALID: Skills-only candidate must not declare hooks, MCP or app configuration");
  declaredPath(root, manifest.skills, "skills", { directory: true });
  declaredPath(root, manifest.interface?.composerIcon, "composerIcon");
  declaredPath(root, manifest.interface?.logo, "logo");
  const definition = JSON.parse(readFileSync(join(root, "meta", "agdf-plugin.definition.json"), "utf8"));
  if (definition.version !== manifest.version) throw new Error("AGDF_PUBLIC_PLUGIN_VERSION_DRIFT: manifest and definition differ");
  for (const [label, source] of Object.entries(definition.publicDistribution?.submissionSources ?? {})) {
    declaredPath(root, `./${source}`, `submissionSources.${label}`);
  }
  assertReferencedSkillResources(root);
  if (unicodeLength(manifest.interface?.displayName) > LISTING_LIMITS.displayName) throw new Error("AGDF_PUBLIC_PLUGIN_LISTING_LIMIT_EXCEEDED: displayName");
  if (unicodeLength(manifest.interface?.shortDescription) > LISTING_LIMITS.shortDescription) throw new Error("AGDF_PUBLIC_PLUGIN_LISTING_LIMIT_EXCEEDED: shortDescription");
  if (unicodeLength(manifest.interface?.developerName) > LISTING_LIMITS.developerName) throw new Error("AGDF_PUBLIC_PLUGIN_LISTING_LIMIT_EXCEEDED: developerName");
  const prompts = manifest.interface?.defaultPrompt ?? [];
  if (prompts.length !== LISTING_LIMITS.promptCount || prompts.some((prompt) => unicodeLength(prompt) > LISTING_LIMITS.promptLength)) throw new Error("AGDF_PUBLIC_PLUGIN_LISTING_LIMIT_EXCEEDED: defaultPrompt");
  for (const field of ["websiteURL", "privacyPolicyURL", "termsOfServiceURL"]) {
    let url;
    try { url = new URL(manifest.interface?.[field]); } catch { throw new Error(`AGDF_PUBLIC_PLUGIN_CONTRACT_INVALID: ${field}`); }
    if (url.protocol !== "https:") throw new Error(`AGDF_PUBLIC_PLUGIN_CONTRACT_INVALID: ${field} must use HTTPS`);
  }
  const files = listCandidateFiles(root);
  for (const forbidden of [
    ".app.json", ".mcp.json", ".agdf/control/", "node_modules/", ".git/",
    "meta/agdf-mcp-capability.json", "agdf-mcp-server/", "packages/mcp-server/", "packages/core/", "packages/cli/", "bin/agdf-mcp.js",
  ]) {
    if (files.some((file) => file === forbidden || file.startsWith(forbidden))) throw new Error(`AGDF_PUBLIC_PLUGIN_CONTRACT_INVALID: forbidden candidate content ${forbidden}`);
  }
  return { manifest, files };
}

export function validatePortableProfile(root, { profile, validateSchema } = {}) {
  if (!["source", "public", "runtime"].includes(profile)) throw new Error("AGDF_PORTABLE_PROFILE_INVALID: unknown profile");
  root = realpathSync(resolve(root));
  const files = listCandidateFiles(root); // Reject resource/metadata symlinks before reading them.
  const runtime = profile === "runtime";
  if (runtime && existsSync(join(root, "plugin.json"))) throw new Error("AGDF_PORTABLE_PROFILE_INVALID: Codex runtime must use its native manifest for hook discovery");
  const portable = runtime ? null : JSON.parse(readFileSync(join(root, "plugin.json"), "utf8"));
  if (validateSchema && portable) validateSchema("plugin", portable);
  const fallback = JSON.parse(readFileSync(join(root, ".codex-plugin", "plugin.json"), "utf8"));
  const definition = JSON.parse(readFileSync(join(root, "meta", "agdf-plugin.definition.json"), "utf8"));
  if (fallback.name !== definition.id || fallback.version !== definition.version || (portable && (portable.name !== definition.id || portable.version !== definition.version))) {
    throw new Error("AGDF_PUBLIC_PLUGIN_VERSION_DRIFT: portable/fallback identity differs from definition");
  }
  if (portable && !Object.hasOwn(portable.extensions ?? {}, "com.openai")) throw new Error("AGDF_PORTABLE_PROFILE_INVALID: inline/fallback selection differs from profile");
  const settings = runtime ? fallback : selectOpenAISettings(portable, fallback);
  declaredPath(root, settings.skills, "effective skills", { directory: true });
  declaredPath(root, settings.interface?.composerIcon, "effective composerIcon");
  declaredPath(root, settings.interface?.logo, "effective logo");
  assertReferencedSkillResources(root);
  if (files.some((path) => path.startsWith("host-templates/")) && profile !== "source") throw new Error("AGDF_PORTABLE_PROFILE_INVALID: distributed host templates");
  if (profile === "runtime") {
    declaredPath(root, settings.hooks, "effective hooks");
    declaredPath(root, settings.mcpServers, "effective MCP");
    declaredPath(root, "./mcp.json", "native MCP discovery");
    const mcp = JSON.parse(readFileSync(join(root, "mcp.json"), "utf8"));
    const cockpit = Object.hasOwn(mcp.mcpServers ?? {}, 'agdf-cockpit');
    const portable = Object.hasOwn(mcp, '$schema');
    const transportProjection = portable ? mcp : {
      ...mcp,
      $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',
      mcpServers: Object.fromEntries(Object.entries(mcp.mcpServers ?? {}).map(([name, entry]) => {
        // Leave invalid entries intact so the schema reports the contract error.
        if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return [name, entry];
        const { startup_timeout_sec, tool_timeout_sec, env_vars, ...transport } = entry;
        // Project the known native transport independently of its key. The
        // exact profile comparison below owns server names and role bindings.
        if (tool_timeout_sec === 120
          && isDeepStrictEqual(env_vars, ['AGDF_CODEX_REVIEW_BIN', 'CODEX_HOME']) && startup_timeout_sec === 90)
          return [name, transport];
        if (tool_timeout_sec !== undefined || env_vars !== undefined) return [name, entry];
        return [name, startup_timeout_sec === 90 ? transport : entry];
      })),
    };
    if (validateSchema) validateSchema("mcp", transportProjection);
    if (!isDeepStrictEqual(mcp, JSON.parse(renderCodexPluginMcpConfig({ cockpit, portable, nativeStartup: !portable })))) throw new Error("AGDF_PORTABLE_PROFILE_INVALID: MCP differs from canonical projection");
    if (cockpit) for (const path of ['mcp/server/ui/cockpit.html', 'mcp/server/ui/manifest.json']) declaredPath(root, `./${path}`, path);
    for (const path of ["mcp/claude.mcp.json", "mcp/agdf-mcp-launch.js", "runtime/agdf-session-check.js"]) declaredPath(root, `./${path}`, path);
    if (!isDeepStrictEqual(fallback, createCodexPluginManifest(definition, { runtimeProfile: true, companionActivity: cockpit }))) throw new Error("AGDF_PORTABLE_PROFILE_INVALID: runtime fallback differs from canonical projection");
    if (cockpit) declaredPath(root, './hooks/companion-activity.mjs', 'Codex Companion activity hook');
    // The Claude-only companion: its shipped descriptor drives the runtime Claude manifest projection.
    declaredPath(root, "./companion/companion.json", "Claude companion descriptor");
    const companion = JSON.parse(readFileSync(join(root, "companion", "companion.json"), "utf8"));
    const claude = JSON.parse(readFileSync(join(root, ".claude-plugin", "plugin.json"), "utf8"));
    if (!isDeepStrictEqual(claude, createClaudePluginManifest(definition, { runtimeProfile: true, companion }))) throw new Error("AGDF_PORTABLE_PROFILE_INVALID: runtime Claude manifest differs from canonical projection");
    declaredPath(root, claude.hooks, "Claude companion hooks");
    for (const module of JSON.parse(readFileSync(join(root, claude.hooks), "utf8")).modules ?? []) declaredPath(root, `./companion/${String(module).replace(/^[.][/]/u, "")}`, "Claude companion module");
  } else {
    const claudePath = join(root, ".claude-plugin", "plugin.json");
    const hosts = [settings, fallback, ...(existsSync(claudePath) ? [JSON.parse(readFileSync(claudePath, "utf8"))] : [])];
    for (const host of hosts) {
      if (["hooks", "mcp", "mcpServers", "app"].some((key) => Object.hasOwn(host, key))) throw new Error("AGDF_PUBLIC_PLUGIN_CONTRACT_INVALID: optional capability in skills-only profile");
    }
    for (const path of ["hooks", "mcp", "mcp.json", ".mcp.json", "app.json", ".app.json", ".agdf/control", "node_modules"]) {
      if (existsSync(join(root, path))) throw new Error(`AGDF_PUBLIC_PLUGIN_CONTRACT_INVALID: optional discovery/content ${path}`);
    }
  }
  if (portable && !isDeepStrictEqual(portable, createPortablePluginManifest(definition, { publicCandidate: profile === "public" }))) throw new Error("AGDF_PORTABLE_PROFILE_INVALID: portable identity/settings differ from canonical projection");
  return { portable, settings, files };
}

export function inventory(root, { exclude = [] } = {}) {
  const excluded = new Set(exclude);
  return listCandidateFiles(root).filter((path) => !excluded.has(path)).map((path) => ({
    path,
    sha256: createHash("sha256").update(readFileSync(join(root, path))).digest("hex"),
  }));
}
