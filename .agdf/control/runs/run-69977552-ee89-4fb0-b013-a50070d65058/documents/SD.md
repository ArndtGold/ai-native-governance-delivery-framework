# SD: Secure the MCP dependencies in AGDF 0.34.0

Status: draft
Gate: SD
Gate approval: open
Based on: PRD
Date: 2026-12-26
Owner: AGDF maintainers
Traceability contract: criteria-chain-v1
Design Decisions contract: sd-decisions-v1

## 1. Solution Overview

The [PRD](PRD.md) governs acceptance for [PR #105](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/105) at baseline 3df33bebbd6192872597fda2c75ce9ddd902b4d6. Update the two dependency trees that feed the MCP delivery. Rebuild the packaged server, its two HTML resources and the plugin through the existing pipeline. Extend the existing integrity check to the fourth runtime package and use the same check for installation and reuse.

The [Brownfield Review](BROWNFIELD_REVIEW.md) identified the Node dependency path. A separate production lock audit of packages/control-ui also reported the client, Zod and cross-spawn. A baseline Vite build in memory showed client, Core and Zod modules in both browser outputs. Neither output showed cross-spawn. This establishes build scope only. It does not show that an advisory is exploitable in a browser.

## 2. Ownership And Source Of Truth

- MCP package maintainers own packages/mcp-server/package.json and its lock. Keep create-agdf at 0.34.0 and preserve its local build resolution. The client and cross-spawn stay outside the production Node SDK.
- Control UI maintainers own packages/control-ui/package.json, its lock and scripts/build-mcp.mjs in that package. Its browser client is a distinct consumer. Preserve the existing ext-apps 2.0.3 integration, rendering and permissions.
- Core owns the expected SDK inventory and verification in packages/core/lib/runtime/plugin-provenance.js. scripts/write-mcp-sdk-digest.mjs produces sdk-runtime-digest.json. scripts/sync-plugin-mcp.js derives the plugin SDK manifest, lock and expected-sdk.json. Generated data must agree with the reviewed inventory.
- CLI maintainers own staging, inspection, launch and qualification in packages/cli/lib/mcp-lifecycle/. Keep plugins/agdf/meta/agdf-mcp-capability.json consistent with the server manifest. The existing MCP adapter owns protocol behavior. RELEASE.md governs release evidence.

## 3. Architecture Decisions

- SDD-001: Pin MCP server and development client to 2.6.0 in the server project, align the UI client and Core to 2.6.0 and lock Core 2.6.0 and @opentelemetry/api 1.9.1 in both trees; rationale: the [server](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/@modelcontextprotocol%2Fserver@2.6.0), [client](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/@modelcontextprotocol%2Fclient@2.6.0), [Core](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/@modelcontextprotocol%2Fcore@2.6.0) and [API 1.9.1](https://github.com/open-telemetry/opentelemetry-js/releases/tag/api%2Fv1.9.1) releases and npm manifests checked on 2026-12-26 show a common Core and an API requirement of ~1.9.0 for server and client; consequence: both builds acquire the API dependency while AGDF leaves [optional instrumentation](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/@modelcontextprotocol%2Fserver@2.5.0) disabled.
- SDD-002: Declare Zod 4.6.7 directly in both manifests and resolve cross-spawn 7.1.1 through the client in both locks; rationale: [Zod 4.6.7](https://github.com/colinhacks/zod/releases/tag/v4.6.7), [cross-spawn 7.1.1](https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.1), npm metadata and the four advisories in the [UR](UR.md) checked on 2026-12-26 support these fixes within the SDK ranges, and the repository lock cannot pin a package consumer's Zod; consequence: the server gains an explicit dependency on an existing runtime library and tests must check actual nested resolutions as well as root versions.
- SDD-003: Extend the fixed Core inventory with node_modules/@opentelemetry/api and require agreement with the entire locked production SDK and actual load paths before verified use; rationale: a digest over the old three paths would miss changes to the new dependency and a list inferred from installed files could omit missing files; consequence: staging and reuse must reject an incomplete, redirected, mixed or changed image and future changes to the inventory require explicit review.
- SDD-004: Select the current SDK contract by the independently expected AGDF release and keep historical inspection separate from current admission and host qualification; rationale: installations may coexist and previous evidence belongs to a particular SDK and entry point; consequence: the old 0.34.0 candidate must be prepared again and historical installations retain their own identity.
- SDD-005: Retain the stdio adapter, host capability checks and both protocol versions, limiting compatibility changes to the existing request and error boundaries; rationale: the 2.6.0 SDK can reject invalid method parameters earlier and can report missing client capabilities separately; consequence: compare wire responses and side effects with the expected behavior at each layer.
- SDD-006: Commission a separate reviewer on a fixed candidate after correction and before the PR update; rationale: a generator and its own tests can share an omission in their package lists; consequence: the reviewer derives expectations independently and repeats affected checks after any critical correction.

## 4. Integration Points

1. Build the matching local dispatcher, install the two reviewed locks cleanly, run the existing SDK digest writer and rebuild the plugin and archives. Compare runtimeSdkClosure with the Core inventory independently of the generated digest. Require exactly server 2.6.0, Core 2.6.0, Zod 4.6.7 and @opentelemetry/api 1.9.1 for the locked SDK. Check names, versions and bytes. Preserve existing file ordering and integrity format. Rebuild twice to detect stale outputs. Refresh only affected generated evidence.
2. In package.js and plugin-runtime.js, stage the locked production SDK and check the expected package set and digest before accepting the image. Core must repeat verification on reuse before execution. Ensure the server and Core resolve their dependencies inside the measured locations. Preserve the existing ownership, marker and path checks. Reject unexpected SDK packages or shadow copies. Surface the existing failure diagnostic and recover through existing repair or reinstall followed by a fresh check.
3. For registered npm installations, validate the actual server, Core, API and patched Zod resolution in the managed root. Keep the existing distinction between package validation and the plugin's locked digest assurance. Inspect a fresh archive consumer separately. A direct Zod pin still permits nested copies under third-party locks.
4. In profile.js and service.js, bind reuse and host evidence to the matching package, SDK and entry point. Retain the three-directory digest only for inspection of previously supported releases with their matching identity. Never select it because a file is absent or a local marker claims an older version. Leave retained, foreign or damaged installations in place. Keep AGDF_MCP_ALLOW_UNVERIFIED_SDK explicitly unverified and isolated from verified cache reuse.
5. Rebuild cockpit.html and decision.html from the UI lock. Preserve resource identity, MIME type, host gating, the 4 MiB HTML limit and manifest checks. Recheck rendered module origins and sizes. Keep the existing server.js stdio factory and ui-capability.js checks. Add no listener, telemetry provider, exporter, new host action or approval path.

## 5. Constraints And Compatibility

Keep AGDF 0.34.0, the existing Node 22 baseline and package-specific engine requirements, offline use after preparation and the existing host matrix. Preserve the 2026-07-28 and 2025-11-25 behavior, bounded errors and shutdown. Distinguish invalid specification parameters (SDK error -32602) from invalid tool inputs and application failures. Check capability errors against the negotiated protocol, including the newer -32021 response where applicable. No Tasks or Events adoption.

The [server manifest](https://registry.npmjs.org/@modelcontextprotocol%2fserver/2.6.0) and [client manifest](https://registry.npmjs.org/@modelcontextprotocol%2fclient/2.6.0) support the selected Node baseline. Registry metadata reviewed on 2026-12-26 listed maintained, non-deprecated versions under Apache-2.0 for the SDK and API and MIT for Zod and cross-spawn. The npm advisory query returned no matches for the selected versions. This preliminary check cannot establish a clean installation. Preserve notices and existing package checks. Keep compatible unrelated dependencies, CI budgets and release version unchanged.

## 6. Test And Evidence Strategy

- During implementation, compare baseline and candidate versions, dependency paths and full and production npm audits for both projects. Retain the audit responses and distinguish registry failures from findings. Review lock changes and generated differences. Reuse package, SDK digest, provenance, CLI lifecycle and plugin runtime tests. Update exact fixture expectations independently of the generator.
- Before QA, prove the new integrity boundary in disposable installs. Verify initial staging and unchanged reuse, change only an API file, remove the API, mix SDK versions and check prior qualification and the override separately. Observe whether execution and verified status are possible. Restore the complete image and retry. Also check that extra or redirected packages cannot substitute for measured code. Use the former inventory as a comparison for the API-only case. Never alter a user's installation.
- Before QA, run the MCP regression suite, UI type and relevant build and gating checks, and existing archive validation. Exercise an isolated consumer of the matching local tarballs independently of fixtures that copy the SDK. With network access disabled after preparation, check startup, discovery, valid calls, rejected input without a dispatch side effect, bounded errors and shutdown under both protocols. Inspect installed and rendered code separately. Check for new network or telemetry activity and record the limits of observation.
- Give a fresh independent agent the approved requirements, baseline and fixed candidate identity without the implementer's verdict. Record predictions before execution, observed failures and recovery, platforms, commands, results and gaps. Resolve discrepancies and independently replay critical changes before QA and PR update. Compare reviewed product file hashes to the proposed PR revision. Record the pushed revision and actual CI results separately.
- Use scripts/ci-plan.mjs, scripts/verify-ci.mjs and the guardrails workflow to identify required PR checks, including Windows. Require current results before a merge decision. The prior timeout remains a separate gap. No applicable scheduled nightly was identified. Retain the full RELEASE.md checks before any tag decision. This work authorizes neither merge nor publication.

## 7. Acceptance Traceability

| criterion_id | design_response | source_of_truth | design_decision_ids | compatibility_risk |
|---|---|---|---|---|
| AC-001 | Resolve the two input trees and compare both audit scopes and actual dependency paths. | MCP and UI maintainers, packages/mcp-server and packages/control-ui manifests and locks | SDD-001, SDD-002 | A second tree or nested copy could retain an affected version. |
| AC-002 | Compare locked production contents, generated plugin, HTML modules and a fresh archive consumer. | Packaging maintainers, scripts/sync-plugin-mcp.js and packages/control-ui/scripts/build-mcp.mjs | SDD-001, SDD-002, SDD-003, SDD-005 | Browser imports and consumer resolution differ from the Node SDK inventory. |
| AC-003 | Check the fixed package set, byte coverage and effective resolution on staging and reuse. Exercise refusal and recovery. | Core and CLI maintainers, plugin-provenance.js and mcp-lifecycle | SDD-003, SDD-004 | Historical markers, unverified cache entries or shadow copies could mask a mismatch. |
| AC-004 | Exercise the packaged stdio boundary with matching CLI and both negotiated protocols. | MCP maintainers, packages/mcp-server/src/server.js and ui-capability.js | SDD-005 | Early SDK rejection can change error classification or capability handling. |
| AC-005 | Bind independent observations and replay to reviewed product files and reconcile with the PR. | Independent reviewer and AGDF maintainers, Run review evidence and PR #105 | SDD-006 | Local results can become stale after edits or omit Windows behavior. |

## 8. Risks And Open Questions

Consumer dependency resolution, resource sizes, actual startup behavior and platform coverage remain empirical questions. Record any mismatch or unavailable evidence explicitly. Return a material change in scope to the responsible approval owner. No architectural choice remains open for task planning.

## Design Decisions

| Decision | Timing | Status | Resolution | Owner |
|---|---|---|---|---|
| Scope of the two build inputs | before_sd | resolved | Correct the same affected packages in the Node and browser builds. Preserve existing UI behavior and exclude the test client from the Node runtime. | AGDF package maintainers |
| Runtime assurance and prior versions | before_sd | resolved | Use the four-package SDK contract for this release. Preserve historical inspection separately and require fresh qualification for changed identities. | AGDF Core and CLI maintainers |
| Verification sequence | later_tp | deferred | Select exact commands, disposable fixtures and evidence locations based on reusable suites and the candidate build order. | Task Plan author |

## 9. Next Step

After design approval, prepare the task plan for the changes and their independent verification. Implementation requires a separately approved task plan.

## AGDF Approval Summary (de; source=en)

- Ziel: Die vier Sicherheitswarnungen in PR #105 für AGDF 0.34.0 beheben und den lokalen Betrieb erhalten.
- Umfang: Beide mitgelieferten Ansichten enthalten MCP-Client und Zod. Ihr eigener Paketbaum meldet drei der vier Warnungen. Deshalb werden auch dort die betroffenen Versionen aktualisiert. Die Bedienung bleibt gleich.
- Versionen: MCP-Server, Client und Core 2.6.0, Zod 4.6.7, cross-spawn 7.1.1 und @opentelemetry/api 1.9.1. Testclient und cross-spawn bleiben außerhalb der Node-Laufzeit. Die neue Bibliothek aktiviert keine Telemetrieübertragung.
- Integrität: Das Plugin prüft künftig alle vier Laufzeitpakete bei der Installation und beim erneuten Start. Fehlt die neue Bibliothek oder wurde sie verändert, darf der Start nicht als geprüft gelten. Frühere Freigaben werden nicht übertragen.
- Nachweis: Beide Paketbäume prüfen, eine frische Paketinstallation mit beiden Protokollen testen und Fehler sowie Wiederherstellung nachstellen. Ein separater Agent prüft denselben Stand vor der Aktualisierung von PR #105 unabhängig nach.
- Grenzen: Die Tests am korrigierten Stand und der Windows-Nachweis stehen aus. Das Zeitlimit bleibt unverändert. Kein Merge und keine Veröffentlichung.
- Nächster Schritt: Nach Freigabe folgt der Aufgabenplan. Die Umsetzung beginnt erst nach dessen Freigabe.
