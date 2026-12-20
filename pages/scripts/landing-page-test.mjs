import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pagesRoot = fileURLToPath(new URL("..", import.meta.url));
const homepagePath = resolve(pagesRoot, "dist", "index.html");
const sourcePath = resolve(pagesRoot, "src", "pages", "index.astro");
const layoutPath = resolve(pagesRoot, "src", "layouts", "BaseLayout.astro");
const stylePath = resolve(pagesRoot, "src", "styles", "global.css");

assert.equal(existsSync(homepagePath), true, "built homepage must exist");

const html = readFileSync(homepagePath, "utf8");
const source = readFileSync(sourcePath, "utf8");
const layout = readFileSync(layoutPath, "utf8");
const styles = readFileSync(stylePath, "utf8");
const expectedSectionIds = ["home", "problem", "how-it-works", "meet-pit", "outcomes", "proof", "setup", "responsibility"];
const pitScript = '<script type="module" src="/assets/meet-pit.js"></script>';
const exactHero = {
  audience: "For engineering teams using coding agents on real repositories",
  title: "Agent speed needs a control system.",
  lead: "AGDF controls when agent output may count as delivery progress.",
  formula: "In Formula 1, the engine creates speed. Rules, evidence, strategy and human decisions determine what happens next. AI-assisted delivery has the same challenge: agent output is fast, but teams still need approved scope, visible evidence and controlled transitions.",
};

const normalize = (value) => value.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const visibleText = (value) => normalize(value
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
  .replace(/<[^>]+>/g, " "));
const countWords = (value) => [...new Intl.Segmenter("en", { granularity: "word" }).segment(value)].filter((part) => part.isWordLike).length;
const occurrences = (haystack, needle) => haystack.split(needle).length - 1;

function sectionEntries(document) {
  return [...document.matchAll(/<section\b([^>]*\bdata-home-section\b[^>]*)>([\s\S]*?)<\/section>/gi)].map((match) => ({
    attrs: match[1],
    body: match[2],
    id: match[1].match(/\bid="([^"]+)"/i)?.[1],
  }));
}

function mutateHomeSection(documentSections, from, to) {
  return documentSections.map((section) => section.id === "home" ? { ...section, body: section.body.replace(from, to) } : section);
}

function validateCore(document) {
  const sections = sectionEntries(document);
  assert.deepEqual(sections.map((section) => section.id), expectedSectionIds, "homepage must expose exactly eight approved sections in order");
  assert.equal((document.match(/<section\b/gi) ?? []).length, 8, "homepage sections must not be nested or duplicated");
  assert.equal((document.match(/<h1\b/gi) ?? []).length, 1, "homepage must contain exactly one h1");
  assert.equal((document.match(/<h2\b/gi) ?? []).length, 7, "every post-Hero section must contain one h2");
  assert.equal((document.match(/<script\b/gi) ?? []).length, 1, "only the PIT module may run");
  assert.ok(document.includes(pitScript), "only the PIT module may run");
  assert.doesNotMatch(document, /<[^>]+\son[a-z]+\s*=/i, "no inline handlers");
  return sections;
}

function validatePit(document, body) {
  const header = document.match(/<header\b[^>]*>([\s\S]*?)<\/header>/i)[1];
  const menus = [...header.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/gi)];
  assert.equal(menus.length, 2);
  for (const [, menu] of menus) {
    assert.equal(occurrences(menu, 'href="#meet-pit"'), 1, "each menu needs one PIT link");
    assert.match(menu, /href="#how-it-works"[^>]*>How it works<\/a>\s*<a href="#meet-pit"[^>]*>Meet PIT<\/a>/);
  }
  const copy = visibleText(body.replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ""));
  for (const phrase of ["Meet PIT. Your AI Race Engineer.", "current run", "blockers", "what’s next",
    "All tests passed. Green light?", "PIT informs. You decide.", "Codex", "Cockpit support",
    "Open PIT for this project.", "Claude Code", "off by default", "AGDF module", "/agdf-companion",
    "Run it again to turn PIT off."]) {
    assert.ok(copy.includes(phrase), "missing static PIT guidance: " + phrase);
  }
  assert.match(body, /href="#setup"/);
  assert.equal((body.match(/<video\b/g) ?? []).length, 2);
  assert.equal((body.match(/<input\b[^>]*\bchecked\b/g) ?? []).length, 1);
  assert.match(body, /name="pit-language" value="en" checked/);
  for (const [lang, label] of [["en", "English"], ["de", "Deutsch"]]) {
    const base = "/assets/meet-pit/" + lang;
    const template = body.split(`<template id="pit-${lang}">`)[1]?.split("</template>")[0];
    assert.ok(template?.includes(`src="${base}.mp4"`) && template.includes(`poster="${base}.jpg"`), "PIT film language mismatch");
    assert.match(template, /<video\b[^>]*controls playsinline preload="none"/);
    assert.doesNotMatch(template, /\s(?:autoplay|loop)\b/i);
    assert.equal(occurrences(template, "<track "), 1);
    assert.ok(template.includes(`kind="captions" label="${label}" srclang="${lang}" src="${base}.vtt"`), "PIT captions mismatch");
    for (const ext of ["mp4", "vtt"]) assert.ok(body.includes(`href="${base}.${ext}"`), "missing direct PIT link");
    for (const ext of ["mp4", "vtt", "jpg"]) assert.ok(statSync(resolve(pagesRoot, "dist", base.slice(1) + "." + ext)).size > 0);
    const cues = readFileSync(resolve(pagesRoot, "dist", base.slice(1) + ".vtt"), "utf8");
    assert.ok(cues.startsWith("WEBVTT") && cues.includes(lang === "de" ? "Funkcheck" : "Radio check"));
  }
}

function validateWordLimit(text) {
  const words = countWords(text);
  assert.ok(words <= 2200, `homepage word count ${words} exceeds hard maximum 2200`);
  return words;
}

function validateInstallation(body) {
  const intro = visibleText(body.match(/<p class="section-lead">([\s\S]*?)<\/p>/)?.[1] ?? "");
  assert.match(intro, /^Use the first command for Codex and the second for Claude Code\./,
    "Installation introduction must identify Codex first and Claude Code second");
  const commands = body.match(/<pre\b[^>]*><code>([\s\S]*?)<\/code><\/pre>/)?.[1] ?? "";
  assert.deepEqual(commands.trim().split(/\r?\n/).map(normalize), [
    "npx --yes @agdf/cli@latest codex",
    "npx --yes @agdf/cli@latest claude",
  ], "Installation command order must match the introduction");
  assert.match(body, /href="https:\/\/github\.com\/arndtgold\/ai-native-governance-delivery-framework\/blob\/main\/INSTALL\.md"[^>]*>\s*See every installation path/);
}

function validateHeroVideo(body) {
  const players = [...body.matchAll(/<video\b([^>]*)>([\s\S]*?)<\/video>/gi)];
  assert.equal(players.length, 2, "Hero must offer automatic and manual playback without client scripts");
  assert.equal(players.filter(([, attrs]) => /\sautoplay\b/.test(attrs)).length, 1);
  for (const [, attrs, children] of players) {
    for (const flag of ["controls", "muted", "playsinline"]) {
      assert.match(attrs, new RegExp("\\s" + flag + "\\b"), "Hero video requires " + flag);
    }
    assert.doesNotMatch(attrs, /\sloop\b/);
    assert.match(attrs, /preload="none"/);
    assert.match(attrs, /poster="\/assets\/agdf-poster\.jpg"/);
    assert.match(children, /<track\b[^>]*kind="captions"[^>]*src="\/assets\/agdf\.en\.vtt"/);
    const source = children.match(/<source\b[^>]*>/)?.[0] ?? "";
    assert.match(source, /src="\/assets\/agdf\.mp4"/);
    if (/\sautoplay\b/.test(attrs)) {
      assert.match(source, /media="\(scripting: none\) and \(prefers-reduced-motion: no-preference\)"/);
    } else {
      assert.doesNotMatch(source, /\smedia=/);
    }
  }
}

function validateHero(documentSections) {
  const documentById = Object.fromEntries(documentSections.map((section) => [section.id, section]));
  const documentText = visibleText(documentSections.map((section) => section.body).join(" "));
  const documentHeroText = visibleText(documentById.home.body);
  validateHeroVideo(documentById.home.body);
  for (const [label, copy] of Object.entries(exactHero)) assert.equal(documentHeroText.includes(copy), true, `Hero must preserve exact ${label} copy`);
  assert.match(documentById.home.body, /Agent:<\/strong>\s*&nbsp;speed/);
  assert.match(documentById.home.body, /AGDF:<\/strong>\s*&nbsp;delivery control/);
  assert.match(documentById.home.body, /People:<\/strong>\s*&nbsp;decisions/);
  assert.match(documentById.home.body, /href="#setup"[^>]*>Install AGDF<\/a>/);
  assert.match(documentById.home.body, /href="https:\/\/github\.com\/arndtgold\/ai-native-governance-delivery-framework"[^>]*>View on GitHub<\/a>/);
  assert.equal(occurrences(documentText, "Formula 1"), 1, "Formula 1 analogy must occur exactly once");
  for (const forbidden of ["telemetry", "operating system", "runtime", "orchestration", "race control"]) {
    assert.equal(documentHeroText.toLowerCase().includes(forbidden), false, `Hero analogy must not imply ${forbidden}`);
  }
  return { documentById, documentText, documentHeroText };
}

function validateControlLoop(loopSection) {
  const orderedLoop = ["Approved scope", "Evidence", "Gate", "Transition"];
  const loopIndexes = orderedLoop.map((label) => loopSection.body.indexOf(`>${label}</h3>`));
  assert.equal(loopIndexes.every((index) => index >= 0), true, "control loop must render all four steps as h3 headings");
  assert.equal(loopIndexes.every((index, position) => position === 0 || index > loopIndexes[position - 1]), true, "control loop steps must preserve approved order");
}

function validateOutcomes(body) {
  const diagram = body.match(/<figure\b[^>]*aria-labelledby="change-title"[^>]*>([\s\S]*?)<\/figure>/)?.[1];
  assert.ok(diagram, "the change example needs a named figure");
  const text = visibleText(diagram);
  for (const label of ["Governance", "Project knowledge", "Traceability", "Code analysis", "Evidence validity", "Change impact"]) {
    assert.ok(text.includes(label), "missing capability: " + label);
  }
  assert.equal((diagram.match(/<h3\b/g) ?? []).length, 6);
  assert.match(visibleText(body), /Opening a decision must never grant approval/);
  assert.match(text, /In AGDF’s own repository/);
  assert.match(text, /Reviewers match the scenario to the test by hand/);
  assert.match(text, /Keep .*stay approved.* Renew .*fresh approval.* Recheck .*evidence/);
  assert.match(visibleText(body), /Explore the architecture/);

  const links = [...body.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  for (const [lang, label, file] of [
    ["en", "English", "10-agdf-capabilities.md"],
    ["de", "Deutsch", "10-agdf-faehigkeiten.md"],
  ]) {
    const matches = links.filter(([, attrs]) => attrs.includes(`hreflang="${lang}"`));
    assert.equal(matches.length, 1, "expected one chapter link for " + lang);
    const [, attrs, content] = matches[0];
    assert.ok(visibleText(content).startsWith(label), "wrong chapter label for " + lang);
    const path = "docs/architecture/" + file;
    assert.ok(attrs.includes(`href="https://github.com/arndtgold/ai-native-governance-delivery-framework/blob/main/${path}"`), "wrong chapter target for " + lang);
    assert.ok(existsSync(resolve(pagesRoot, "..", path)), "missing chapter " + path);
  }
}

const protectedPhrases = [
  "Skills-only public candidate",
  "without adding an AGDF-operated MCP server",
  "Advisory until verified",
  "Installation alone does not prove enforcement",
  "OpenAI owns verified publisher identity",
  "not an OpenAI product",
  "plugin-scoped resource checks",
  "Individual standalone skills",
  "identical cross-host behavior",
];

function validateProtectedCopy(text) {
  for (const phrase of protectedPhrases) assert.equal(text.includes(phrase), true, `homepage must preserve public-plugin boundary: ${phrase}`);
}

function validateFragments(document) {
  const fragmentIds = new Set([...document.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const match of document.matchAll(/href="#([^"]+)"/g)) assert.equal(fragmentIds.has(match[1]), true, `local fragment #${match[1]} must resolve`);
}

function validateMetadata(document) {
  assert.match(document, /<title>AGDF — Agent speed needs a control system\.<\/title>/);
  assert.match(document, /<meta name="description" content="For engineering teams using coding agents on real repositories: AGDF keeps scope approved, evidence visible and delivery decisions under human control\.">/);
  assert.match(document, /<link rel="canonical" href="https:\/\/agdf\.iself\.eu\/">/);
  for (const field of ["og:title", "og:description", "og:url", "og:image", "twitter:title", "twitter:description", "twitter:image"]) {
    assert.equal(document.includes(field), true, `metadata must include ${field}`);
  }
  const socialImageUrl = document.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  assert.ok(socialImageUrl, "Open Graph image URL must be present");
  const socialImagePath = new URL(socialImageUrl).pathname;
  assert.equal(existsSync(resolve(pagesRoot, "public", socialImagePath.slice(1))), true, "Open Graph image must resolve to a shipped asset");
}

function validateImageBudget(paths, sizeOf = (path) => {
  const assetPath = resolve(pagesRoot, "public", path.slice(1));
  assert.equal(existsSync(assetPath), true, `referenced local image must exist: ${path}`);
  return statSync(assetPath).size;
}) {
  const bytes = paths.reduce((total, path) => total + sizeOf(path), 0);
  assert.ok(bytes <= 8_570_997, "referenced local image bytes must not exceed baseline");
  return bytes;
}

const sections = validateCore(html);
const { documentById: byId, documentText: homepageText, documentHeroText: heroText } = validateHero(sections);
const wordCount = validateWordLimit(homepageText);
console.log(`Landing-page visible word count: ${wordCount} (editorial target 1500–1800; hard maximum 2200)`);
assert.equal(visibleText(byId.problem.body).includes(problemComparisonTitle("without")), true);
assert.equal(heroText.includes(problemComparisonTitle("without")), false, "before/after comparison must live outside Hero");
assert.equal(visibleText(byId.problem.body).includes("Agent activity is not delivery progress."), true, "Problem must state the activity-to-delivery distinction");
assert.equal(heroText.includes("AGDF controls when agent output may count as delivery progress."), true, "Hero must state AGDF's delivery-control role concretely");
const problemText = visibleText(byId.problem.body);
for (const positioningClaim of [
  "Specification methods, coding workflows and orchestration frameworks help agents plan, build and collaborate.",
  "AGDF controls whether that agent output may count as governed delivery progress.",
  "That transition requires approved scope, explicit human authority and evidence that supports the claim.",
  "Because the control state is recorded in the repository, later agents and reviewers can see what was approved, what was proven and what may happen next.",
]) {
  assert.equal(problemText.includes(positioningClaim), true, `Problem must preserve defensible positioning: ${positioningClaim}`);
}
for (const unsupportedComparison of ["superior", "better than", "the only framework"]) {
  assert.equal(problemText.toLowerCase().includes(unsupportedComparison), false, `Problem must not claim ${unsupportedComparison}`);
}
for (const competitor of ["OpenSpec", "Spec Kit", "BMAD", "Superpowers", "Compound Engineering", "Ruflo", "Aperant"]) {
  assert.equal(homepageText.includes(competitor), false, `homepage must not name competitor: ${competitor}`);
}
assert.equal((byId.problem.body.match(/data-governed-transition/g) ?? []).length, 1, "Problem must contain exactly one governed-transition visual");
for (const transitionClaim of [
  "From agent output to governed delivery",
  "Plans",
  "Code",
  "Tests",
  "May this count as delivery progress?",
  "Shown in the AGDF interaction",
  "Current gate, blocker and next allowed action",
  "Recorded in .agdf/control/",
  "Scope, approvals, evidence references and run state",
  "AGDF reports the blocker and stops the governed workflow",
  "The transition may count as governed delivery progress",
]) {
  assert.equal(problemText.includes(transitionClaim), true, `Problem visual must preserve truthful transition copy: ${transitionClaim}`);
}
assert.match(byId.problem.body, /<figure[^>]*data-governed-transition[^>]*aria-labelledby="governed-transition-title"[^>]*aria-describedby="governed-transition-description"/);
assert.equal(visibleText(byId["how-it-works"].body).includes("From agent output to governed delivery"), false, "Transition visual must stay inside Problem");
assert.equal(homepageText.includes("Fast output is not the same as governed delivery."), false, "superseded Problem thesis must not remain");

validateControlLoop(byId["how-it-works"]);
const pit = byId["meet-pit"].body;
validatePit(html, pit);
assert.ok(statSync(resolve(pagesRoot, "dist/assets/meet-pit.js")).size > 0);
validateOutcomes(byId.outcomes.body);

validateProtectedCopy(homepageText);
for (const awkwardPhrase of ["active context", "expected-release source", "it does not impersonate either", "merely because", "recorded at the level they actually prove"]) {
  assert.equal(homepageText.toLowerCase().includes(awkwardPhrase), false, `first-reader copy must avoid unclear phrase: ${awkwardPhrase}`);
}

assert.equal(homepageText.includes("Install for your coding agent"), true);
validateInstallation(byId.setup.body);
assert.equal(homepageText.includes("Installable AGDF plugin"), true);
for (const href of ["/privacy", "/terms", "/support"]) assert.equal(html.includes(`href="${href}"`), true, `homepage must link ${href}`);
assert.match(html, /https:\/\/github\.com\/arndtgold\/ai-native-governance-delivery-framework\/tree\/main\/docs\/handbook/);

validateFragments(html);
validateMetadata(html);

for (const token of ["data-reveal", "data-skill", "skill-modal", "lightbox", "scroll-progress", "nav-spy", "nav-menu-panel"]) {
  assert.equal(`${source}\n${layout}\n${styles}`.includes(token), false, `obsolete homepage owner must be removed: ${token}`);
}
const htmlTagsWithoutClasses = [...html.matchAll(/<[^>]+>/g)].map((match) => match[0].replace(/\sclass="[^"]*"/gi, ""));
assert.equal(htmlTagsWithoutClasses.some((tag) => /(?:^|\s)hidden(?:\s|=|>)/i.test(tag)), false, "homepage must not use the hidden attribute for script-dependent initial state");

for (const file of ["agdf.mp4", "agdf-poster.jpg", "agdf.en.vtt"]) {
  const asset = resolve(pagesRoot, "dist", "assets", file);
  assert.ok(statSync(asset).size > 0, "missing or empty built asset " + file);
}
const localImages = [...new Set([...html.matchAll(/(?:<img\b[^>]*\bsrc|<video\b[^>]*\bposter)="(\/[^"?#]+)"/gi)].map((match) => match[1]))];
const imageBytes = validateImageBudget(localImages);
console.log(`Landing-page local image payload: ${imageBytes} bytes across ${localImages.length} unique assets`);
assert.ok(imageBytes <= 8_570_997, "referenced local image bytes must not exceed baseline");
for (const removed of ["race-control-track-visual.jpg", "author.png", "claude-agdf-plugin-ui.png", "opencode-agdf-plugin-proof.png", "codex-gate-check-proof.png", "codex-uat-ready-proof.png"]) {
  assert.equal(localImages.some((path) => path.endsWith(removed)), false, `homepage must not reference retired asset ${removed}`);
}
assert.ok(localImages.filter((path) => /(?:proof|plugin-ui)\.(?:png|jpe?g|webp)$/i.test(path)).length <= 1, "homepage may reference at most one proof screenshot");

// Mutation probes prove that the critical validators fail closed.
assert.throws(() => validateOutcomes(byId.outcomes.body.replace("10-agdf-capabilities.md", "10-agdf-faehigkeiten.md")), /wrong chapter target for en/);
assert.throws(() => validateOutcomes(byId.outcomes.body.replace("by hand", "automatically")), /by hand/);
assert.throws(() => validateInstallation(byId.setup.body.replace("Claude Code", "GitHub Copilot")), /Installation introduction/);
assert.throws(() => validateInstallation(byId.setup.body.replace(/(@latest )(codex|claude)\b/g,
  (_, prefix, agent) => prefix + (agent === "codex" ? "claude" : "codex"))), /Installation command order/);
assert.throws(() => validateCore(html.replace('id="responsibility" data-home-section', 'id="responsibility"')), /eight approved sections/);
assert.throws(() => validateCore(html.replace("</main>", '<section id="extra" data-home-section></section></main>')), /eight approved sections|nested or duplicated/);
assert.throws(() => validateCore(html.replace('id="home"', 'id="temporary"').replace('id="problem"', 'id="home"').replace('id="temporary"', 'id="problem"')), /eight approved sections/);
for (const replacement of ["", pitScript + pitScript, pitScript + "<script>void 0</script>", pitScript.replace("meet-pit", "other")]) {
  assert.throws(() => validateCore(html.replace(pitScript, replacement)), /only the PIT module/);
}
assert.throws(() => validateCore(html.replace("<body", '<body onload="void 0"')), /no inline handlers/);
assert.throws(() => validatePit(html.replace('href="#meet-pit"', 'href="#setup"'), pit), /one PIT link/);
assert.throws(() => validatePit(html, pit.replace("en.vtt", "de.vtt")), /captions mismatch/);
assert.throws(() => validatePit(html, pit.replace("de.mp4", "en.mp4")), /language mismatch/);
assert.throws(() => validatePit(html, pit.replace("<video ", "<video autoplay ")), /autoplay/);
assert.throws(() => validatePit(html, pit.replace("PIT informs.", "PIT decides.")), /static PIT guidance/);
assert.throws(() => validateWordLimit("word ".repeat(2201)), /exceeds hard maximum/);
assert.throws(() => validateControlLoop({ body: byId["how-it-works"].body.replace(">Gate</h3>", ">Missing</h3>") }), /all four steps/);
assert.throws(() => validateProtectedCopy(homepageText.replace(protectedPhrases[0], "removed phrase")), /public-plugin boundary/);
assert.throws(() => validateFragments(html.replace('href="#setup"', 'href="#missing-destination"')), /must resolve/);
assert.throws(() => validateMetadata(html.replace('<link rel="canonical" href="https://agdf.iself.eu/">', "")), /canonical/);
assert.throws(() => validateMetadata(html.replace('property="og:title"', 'property="malformed-title"')), /og:title/);
assert.throws(() => validateHero(mutateHomeSection(sections, exactHero.title, "Altered Hero")), /exact title copy/);
assert.throws(() => validateHeroVideo(byId.home.body.replace(" muted", "")), /requires muted/);
assert.throws(() => validateHeroVideo(byId.home.body.replace("no-preference", "reduce")), /prefers-reduced-motion/);
assert.throws(() => validateHeroVideo(byId.home.body.replace("(scripting: none) and ", "")), /scripting/);
assert.throws(() => validateHero(mutateHomeSection(sections, "People:<\/strong>", "Owners:</strong>")), /People/);
assert.throws(() => validateHero(mutateHomeSection(sections, "controlled transitions.", "controlled transitions. Formula 1")), /exactly once/);
assert.throws(() => validateHero(mutateHomeSection(sections, exactHero.formula, `${exactHero.formula} AGDF runtime.`)), /must not imply runtime/);
assert.throws(() => validateImageBudget(["/synthetic-regression.png"], () => 8_570_998), /must not exceed baseline/);

console.log("Landing-page structure, copy, boundary, metadata, PIT fallback and payload tests passed");

function problemComparisonTitle(kind) {
  return kind === "without" ? "Coding agent without AGDF" : "Coding agent governed by AGDF";
}
