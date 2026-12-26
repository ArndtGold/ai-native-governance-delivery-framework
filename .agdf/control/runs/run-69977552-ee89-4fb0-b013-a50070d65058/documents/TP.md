# TP: Secure the MCP dependencies in AGDF 0.34.0

Status: draft
Gate: TP
Gate approval: open
Based on: SD
Date: 2026-12-26
Owner: AGDF maintainers
Traceability contract: criteria-chain-v1
Planning Decisions contract: tp-decisions-v1

## 1. Task List

Work on codex/release-0.34.0 against PR #105 baseline 3df33bebbd6192872597fda2c75ce9ddd902b4d6. The [PRD](PRD.md) owns acceptance and the [SD](SD.md) owns the technical choices. Use the existing release worktree. Keep disposable fixtures and test data outside real installations and governing Runs.

| task_id | Task | Owner | Dependencies |
|---|---|---|---|
| T-001 | Capture the baseline, prepare the matching dispatcher and update just the affected direct and transitive dependencies in both manifests and locks. Compare actual resolution and audits. | Package implementer | Approved TP and confirmed baseline |
| T-002 | Extend Core inventory, staging, reuse, retained-version checks, qualification and capability metadata. Extend the existing negative tests and independent fixture expectations. | Core and CLI implementer | T-001 |
| T-003 | Regenerate SDK evidence, UI and plugin resources and release packages through their owners. Check reproducibility, membership and real launcher behavior. | Packaging implementer | T-002 |
| T-004 | Test the three archives, a clean npm consumer and registered package validation. | Package tester | T-003 |
| T-005 | Run the existing MCP and affected UI and lifecycle suites. Close uncovered protocol, failure, offline and recovery cases against the packages. If required for compatibility, adjust only the affected request or error boundary and rebuild and retest its dependants. | MCP implementer and integration tester | T-003, T-004 |
| T-006 | Freeze the candidate and commission one independent preventive and corrective assessment. Resolve findings through their original owners and replay changed critical effects. | Code Review coordinator and separate reviewer | T-004, T-005 |
| T-007 | Reconcile the reviewed files with the proposed PR change. At the authorized update, identify the pushed revision and attach actual CI status and remaining limits. | PR maintainer | T-006 and applicable delivery decisions |

## 2. Verification Traceability

| criterion_id | design_decision_id | task_id | scenario_id | expected_result | evidence |
|---|---|---|---|---|---|
| AC-001 | SDD-001 | T-001 | SCN-001 | Original server and Zod findings reproduce in production. Full audit also identifies client and cross-spawn. The corrected server tree resolves SDK 2.6.0 and clears all four without a new high or critical finding. | Server baseline and candidate npm audit JSON and npm ls paths |
| AC-001 | SDD-002 | T-001 | SCN-002 | Both locks and installations resolve Zod 4.6.7 and cross-spawn 7.1.1 at every applicable path. The UI resolves client and Core 2.6.0. Its three original warnings clear in both scopes without a new high or critical finding. | Manifest and lock diff, UI audit JSON, npm ls and npm explain in both trees |
| AC-002 | SDD-001 | T-003 | SCN-003 | Two builds agree on the SDK lock, package identities, digest and UI resources. The generated SDK contains exactly server and Core 2.6.0, Zod 4.6.7 and API 1.9.1. | sdk-digest.test.js, mcp/sdk files and build comparisons |
| AC-002 | SDD-002 | T-004 | SCN-004 | All three local archives install together as 0.34.0. Server and Core actually load patched dependencies. No test client or cross-spawn occurs in the production Node SDK. Registered validation refuses an incompatible installation. | Archive hashes, fresh npm tree, resolved module paths and mcp-lifecycle-test.js |
| AC-002 | SDD-003 | T-003 | SCN-005 | The normal launcher installs exactly the reviewed SDK. Its measured paths and bytes agree with the locked bundle. An unexpected package or shadow resolution prevents admission of that image. | Launcher result, installed tree and marker, plugin-mcp-runtime-test.js |
| AC-002 | SDD-005 | T-005 | SCN-006 | Both self-contained resources use corrected browser modules, exclude cross-spawn and fit the existing 4 MiB limit each. No new transport, exporter or attempted outbound communication appears in the exercised paths. | Vite rendered-module origins, two manifests, UI and gating results and offline observations |
| AC-003 | SDD-003 | T-002 | SCN-007 | A clean image qualifies and reuses unchanged. Changing only API bytes, omitting the API or mixing versions prevents verified execution of the affected image on installation and reuse. Clean recovery works. | Digest comparison, provenance.test.js and plugin-mcp-runtime-test.js admission and process observations |
| AC-003 | SDD-004 | T-002 | SCN-008 | Previous qualification and an explicit override cannot promote a current image. Historical inspection preserves matching retained installations. Foreign or damaged roots are left intact. | CLI lifecycle, runtime retention and override test results with before and after identities |
| AC-004 | SDD-005 | T-005 | SCN-009 | Both negotiated protocols expose the expected tools, return a valid local inspection consistent with the CLI and terminate cleanly. | Archive consumer results and isolated stdio responses with process exits |
| AC-004 | SDD-005 | T-005 | SCN-010 | Invalid inputs and missing capabilities retain their distinct error behavior. Rejected calls cause no dispatch or state change. Valid follow-up calls still succeed. | Protocol, tool-errors, cockpit-gating and packaged wire tests with execution counts |
| AC-005 | SDD-006 | T-006 | SCN-011 | A separate agent records predictions before seeing the author's assessment, replays the warnings, challenges admission and verifies runtime behavior on the fixed candidate. Critical corrections have an independent replay. | Original agent return linked from Code Review with candidate hashes and disposition |
| AC-005 | SDD-006 | T-007 | SCN-012 | The reviewed product files match the proposed change and subsequently the pushed revision. PR evidence distinguishes local checks, independent findings and actual CI state. | Product diff and hashes, PR #105 head, description and check links |

## 3. Test Plan

### Execution order and reusable checks

Use the release worktree on macOS x86_64 with Node 22.22.3 and npm 12.1.0 as the local reference. Record actual versions on each host. Run commands from the repository root unless a package directory is named. Use fresh temporary home, host configuration, data and project roots. Retain the source identity, platform, command, status and decisive output in the existing Run evidence and review records. Do not copy credentials, real Run data or private host configuration.

1. Confirm HEAD, branch and working changes. Check the [baseline review](../../run-20f70327-f783-4c9e-bc69-2059ff18c07d/documents/CODE_REVIEW.md#risks) against the original manifests and lockfiles. Before editing, run `npm ci --ignore-scripts` at the root and `npm run build:prepare` to supply dist/npm/create-agdf at 0.34.0. Preserve baseline inputs for replay. Use the same registry and audit scopes before and after. Investigate changed advisory data against the four identifiers in the [UR](UR.md). Confirm the candidate pins server and development client to 2.6.0 in the server project, client and Core to 2.6.0 in the UI and Zod to 4.6.7 in both. Resolve @opentelemetry/api 1.9.1 and cross-spawn 7.1.1 through the locks.
2. In packages/mcp-server and packages/control-ui use `npm ci --ignore-scripts`, `npm ls --all --json`, `npm audit --json` and `npm audit --omit=dev --json`. Capture exit statuses and valid advisory data. Explain unexpected versions with `npm explain`. Check full paths including nested copies, direct pins, integrity entries and the dispatcher's local resolution. Keep unrelated lock changes out. A transport error or incomplete response supplies no audit result.
3. After the Core inventory and clean SDK install agree, run `npm run mcp:sdk-digest`, `npm run build:prepare` and `npm run build`. For a diagnosed source_snapshot_changed only, reinstall MCP dependencies against the prepared dispatcher, run `npm run compatibility:record`, review the resulting evidence and retry. Investigate other failures at their owner. Repeat the build comparison once from the same inputs. Compare the SDK artifacts and both HTML digests. Run `node scripts/verify-ci.mjs --stage runtime` and `node scripts/verify-ci.mjs --stage built-runtime`.
4. Run `node scripts/verify-ci.mjs --stage ui-tests`, `node scripts/verify-ci.mjs --stage archives`, `npm --prefix packages/cli run test:mcp-lifecycle`, `npm --prefix packages/cli run test:plugin-mcp-runtime` and `npm --prefix packages/mcp-server test`. The MCP suite already includes SDK digest, package, provenance, protocol, tool error and cockpit gating checks. Reuse component results from a completed suite on identical inputs. Run focused components separately only for fault isolation, a changed input or missing proof.
5. In an empty npm project outside the repository, install the absolute paths of create-agdf-0.34.0.tgz, agdf-mcp-server-0.34.0.tgz and agdf-cli-0.34.0.tgz from dist/tarballs together with `npm install --omit=dev --ignore-scripts --no-audit --no-fund`. Do not copy node_modules or use a workspace link. Resolve dependencies from the importing packages. Use the real preparation path with local server and dispatcher tarball specs for the managed-root exercise. Use a separate test client outside the consumer. Block external connections after preparation and count attempted connections in the exercised processes. Record the scope of any network observation.

### Scenario execution

| criterion_id | scenario_id | test_route | environment | prerequisites_permissions | owner | expected_evidence | unavailable_action |
|---|---|---|---|---|---|---|---|
| AC-001 | SCN-001 | Compare the four server audit reports and both installed SDK trees from steps 1 and 2. | Local Node 22 | Baseline files, dispatcher build and npm registry read access | Package tester | Package, advisory, severity and production versus development paths at each revision | Keep the missing scope open and retry with a working registry. |
| AC-001 | SCN-002 | Repeat step 2 for the UI and compare all Zod and cross-spawn paths against the server tree. | Local Node 22 | Both locks and registry responses | Package tester | UI full and production differences and resolved paths in each project | Restore clean installs and isolate any unresolved dependency path. |
| AC-002 | SCN-003 | Compare step 3 output and sdk-digest.test.js to the four explicit package identities. Exercise stale metadata rejection in a fixture. | Clean local build | Locked installs, build tools and writable generated outputs | Packaging tester | Reviewed list, expected-sdk.json, sdk-runtime-digest.json and reproducible output hashes | Resolve the first generation discrepancy and rebuild from the reviewed inputs. |
| AC-002 | SCN-004 | Run steps 4 and 5, inspect nested resolutions, then supply an inconsistent dependency in a disposable managed root. | Isolated npm consumer | Three tarballs, npm access during setup and temporary data root | Package tester | Normal npm resolution, CLI versions and managed root acceptance or refusal | Recreate the missing archive or registry access before crediting clean resolution. |
| AC-002 | SCN-005 | Invoke the generated mcp/agdf-mcp-launch.js with --surface codex --data pointing to a temporary root and --prepare. Compare real paths and inventory, then test extra and redirected copies in isolated fixtures. | Plugin with normal locked acquisition | Built plugin, npm during preparation, temporary filesystem and override unset | Runtime tester | Preparation result, resolved paths, package set, integrity status and denied substitutions | Recreate a normal install and leave real acquisition unverified until observed. |
| AC-002 | SCN-006 | Inspect rendered modules with the build-mcp.mjs Vite settings for mcp.html and decision.html. Compare manifests to shipped HTML. Exercise the UI gates and offline sessions from steps 4 and 5. | UI build and isolated local processes | UI lock, generated resources and observable connection guard | Integration tester | Module versions, resource size, digest, MIME and URI parity, instrumentation configuration and observed connection attempts | Restore build or observation support and mark the unobserved surface explicitly. |
| AC-003 | SCN-007 | Extend the existing digest, provenance and launcher tests with the admission sequence below. | Temporary staged and cached plugin roots | Isolated fixture writes and access to launcher diagnostics | Runtime tester | Before and after verification status, selected image, execution and recovery for each variant | Repair fixture isolation and repeat the missing state transition before a positive review. |
| AC-003 | SCN-008 | Exercise retention, registration and override cases below with the CLI suites in step 4. | Disposable host and data roots | Historical fixture identity, separate caches and per-process environment | CLI tester | Marker, qualification, active path, diagnostics and preservation of old files | Restore a valid prior fixture and leave the affected compatibility claim open. |
| AC-004 | SCN-009 | Run the archive suite and repeat discovery, agdf_inspect doctor and CLI doctor on the fresh step 5 consumer for 2026-07-28 and 2025-11-25. Close stdin and observe exit. | Packaged CLI and local stdio | Prepared consumer, synthetic project and external test client | Integration tester | Negotiated version, tool list, matching report fields excluding time, drained replies and clean exit | Restore the missing protocol fixture and rerun that exchange. |
| AC-004 | SCN-010 | Exercise rejected requests and recovery below in both packaged sessions. Reuse the gating wire and tool-error tests for detailed classifications. | Packaged stdio and controlled dispatch counter | Protocol fixtures, generated resources and isolated state | Integration tester | Request IDs, bounded errors, dispatch counts, unchanged state and successful follow-up | Restore the failing observation point and retest that boundary. |
| AC-005 | SCN-011 | Run the independent assignment below before a positive Code Review and QA. | Fresh agent context and separate temporary roots | Exact candidate, approved requirements, failure steps, npm access and separate reviewer | Independent reviewer | Prediction, actions, results, side effects, gaps and replay tied to identical product files | Keep affected findings open and obtain a fresh independent assessment for missing claims. |
| AC-005 | SCN-012 | Compare the candidate file list and hashes with the proposed diff, then check the actual PR head and required jobs after the authorized update. | Local Git and GitHub PR #105 | Reviewed identity, repository read access and authorized PR update for remote comparison | PR maintainer | Local comparison before update, remote head, checks and limitations after update | Withhold an unmatched update or clean merge recommendation and reconcile the changed files or pending jobs. |

### Decisive failure and recovery observations

- Compare the original digest reader on two otherwise equal disposable trees differing only in the new API package with the corrected reader on the same pair. This demonstrates coverage of a new dependency. The baseline did not require that API. Confirm the effective launch decision separately.
- Start with a valid prepared image, then reuse it without acquisition. From fresh copies independently alter one API code file, remove one API file, omit the whole package, mix a previous Core with the new server and introduce a shadow dependency. Exercise acquisition before publication and reinspection before execution. Capture the reason and image identity immediately. No affected image may run as verified. If automatic recovery selects a clean generation, prove it ran from that generation. Reinstall or repair cleanly and retry. Confirm retained roots are unchanged.
- Inspect a supported earlier release with its original three-package identity and separately a stale 0.34.0 image using SDK 2.0.0. Neither may qualify the updated runtime. Enable AGDF_MCP_ALLOW_UNVERIFIED_SDK only inside a disposable process, observe the unverified status, unset it and demonstrate that normal verified use requires the complete current image. Compare retained, foreign and damaged root contents before and after.
- For each protocol send a malformed method request, an invalid tool input, a known application error and a valid follow-up. Distinguish invalid parameters (-32602) from tool errors. Check the 2026 missing UI capability response (-32021 and requiredCapabilities) and the existing 2025 capability behavior independently. Compare dispatch counts and state before proceeding to the next request. Verify bounded output and all outstanding response IDs at shutdown.

### Independent review and decision timing

The critical effect is verified execution of third-party code. Record product paths and content hashes, including new files, locks, generated delivery inputs and archive identities. Give a fresh agent with no implementation or decisive-proof contribution the approved rules, original warnings, reproduction steps and candidate coordinates. Check supplied context for prior verdicts or solution details. Require its predictions before showing the author's conclusions or implementation. Ask it to repeat both audit scopes, inspect the actual package set and runtime behavior, challenge admission and recovery and check relevant side effects. Preserve discrepancies at each transition. Reference the actual return and limits in Code Review. An exposed prediction needs a fresh assessment of that claim. Repeat affected critical checks after a correction. Unchanged evidence remains tied to its source.

Complete local change-specific evidence and independent review before positive technical QA. Compare the proposed product files before updating PR #105. A change to a reviewed file requires impact assessment and renewed affected evidence. The remote portion of the final scenario becomes observable only after the update. Keep it pending in earlier records. Check the pushed SHA against the reviewed files and report actual check links before any merge decision.

Use `node scripts/ci-plan.mjs --matrix true --scope all --suite cli` and the guardrails and verify-agdf workflows to reconcile the required Linux Node 22 and 24 and Windows Node 22 jobs. The CLI smoke inventory includes the MCP tests. Inspect the specific failed or incomplete partition. Earlier Windows results provide no candidate evidence. No applicable nightly is declared. Keep the complete pre-tag checks in RELEASE.md for the release decision, including CLI and wrapper smoke, MCP, plugin runtime integrity and Pages build. Reuse valid results on identical inputs and platforms. Do not rerun suites merely because the gate changed.

## Planning Decisions

| Decision | Source | Status | Resolution | Owner |
|---|---|---|---|---|
| Build, fixture and evidence order | SD: Verification sequence | resolved | Capture the original findings before editing. Regenerate after clean installation, exercise disposable plugin and archive consumers, then commission independent review on fixed product hashes. Keep grouped observations in the Run and link actual PR checks by revision. | AGDF delivery lead |
| Review scope and timing | TP | resolved | Group the four corrections and the critical runtime challenge in one separate assignment. Repeat affected critical cases after a change. Reconcile the remote revision only after the PR update. | Code Review coordinator |

## 4. Brownfield Scope

Use the [Brownfield Review](BROWNFIELD_REVIEW.md) and the SD browser finding. Inspect packages/mcp-server and packages/control-ui manifests, locks and existing suites, packages/core/lib/runtime/plugin-provenance.js, packages/cli/lib/mcp-lifecycle, plugins/agdf/meta/agdf-mcp-capability.json and the launcher fixtures in scripts/support/plugin-mcp-fixture.js. Keep exact inventory assertions independent of the generator. Inspect scripts/write-mcp-sdk-digest.mjs, scripts/sync-plugin-mcp.js, the UI builder, scripts/verify-ci.mjs and scripts/test-package-consumers.mjs. The archive fixture uses a prepared SDK, which explains the additional fresh installation. Preserve historical evidence and review generated differences against their source owners.

## 5. Out Of Scope

No change to the AGDF version, approval authority, permissions, visible workflows, protocol set, telemetry export, transport, host support, unrelated dependencies, CI budget or benchmark. No modifications to live user installations. No merge, tag, publication or deployment.

## 6. Risks And Blockers

An uncorrected advisory, new high or critical finding, inconsistent package set, unexpected execution, changed permission, lost recovery or protocol regression requires correction and targeted replay. Missing decisive evidence, a stale candidate or an inconclusive independent return prevents a supported positive finding. Report any unavailable observation and its recovery owner. Keep pending remote checks separate from local conclusions. A Windows timeout leaves that job unverified and the existing budget in force. Escalate a required change in accepted scope or design to its existing owner.

## 7. Next Step

Review this task and test plan. Implementation may begin after explicit TP approval.

## AGDF Approval Summary (de; source=en)

- Ziel: Die vier Sicherheitswarnungen in PR #105 für AGDF 0.34.0 beheben. Der Plan umfasst sieben Aufgaben und zwölf Prüfszenarien.
- Umsetzung: Die ursprünglichen Warnungen festhalten, die betroffenen Abhängigkeiten von Server und Browseransichten aktualisieren und die Pakete neu erzeugen. Beide Paketbäume mit und ohne Entwicklungsabhängigkeiten prüfen.
- Paketprüfung: Die bestehenden Tests übernehmen ein vorbereitetes SDK. Deshalb werden die drei fertigen Pakete zusätzlich in einem leeren Verzeichnis installiert. Beide Protokolle müssen gültige Anfragen verarbeiten, ungültige ablehnen und sauber beenden.
- Sicherheitsprüfung: Eine einzelne veränderte oder fehlende Datei der neuen Bibliothek, gemischte Versionen und frühere Freigaben dürfen keinen geprüften Start des betroffenen Stands ermöglichen. Anschließend die Wiederherstellung testen.
- Unabhängige Prüfung: Ein separater Agent hält seine Erwartungen vorab fest und prüft denselben Stand vor der Aktualisierung von PR #105. Kritische Korrekturen werden gezielt nachgeprüft.
- Grenzen: Die Umsetzung und Tests stehen aus. Die GitHub-Prüfungen einschließlich Windows werden dem tatsächlich hochgeladenen Stand zugeordnet. Das Zeitlimit bleibt unverändert. Kein Merge und keine Veröffentlichung.
- Nächster Schritt: Die Freigabe erlaubt die Umsetzung und die geplanten Tests.
