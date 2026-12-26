# Brownfield Review: Resolve four MCP dependency warnings in PR #105

Gate: Brownfield Review
Type: Brownfield Review
Mode: post_ur_review
Status: done

## Run

- run_id: run-69977552-ee89-4fb0-b013-a50070d65058
- related_ur: .agdf/control/runs/run-69977552-ee89-4fb0-b013-a50070d65058/documents/UR.md
- current_gate: Brownfield Review
- reviewer: Codex
- reviewed_at: 2026-12-26

## Objective

Size the remediation on codex/release-0.34.0 at 3df33bebbd6192872597fda2c75ce9ddd902b4d6. The approved [UR](UR.md) requires the four warnings to be resolved, the verified runtime to keep working and a separate agent to check the corrected candidate before the PR update.

## UI / UX Impact Routing

- delivery_context: brownfield
- ui_ux_impact: none
- ui_ux_impact_reason: Existing local MCP use, host status, registration choices and recovery remain unchanged. No new UI or preview is requested.
- ux_intent_definition_required: no
- ux_intent_definition_result: not_applicable

## Existing-System View

| Area | Existing owner or artefact | Evidence | Impact |
|---|---|---|---|
| Product semantics | plugins/agdf/meta/agdf-mcp-capability.json and packages/mcp-server/src/server.js | Local stdio with primary 2026-07-28 and compatibility 2025-11-25. Remote transport remains disabled. | none |
| Source of truth | packages/mcp-server/package.json and package-lock.json | Server and test client pinned to 2.0.0. Zod 4.5.4 is shared. Only the dev client brings cross-spawn 7.0.6. | medium |
| Runtime path | packages/core/lib/runtime/plugin-provenance.js and packages/cli/lib/mcp-lifecycle/ | Core covers three dependency directories. CLI and Core enforce 2.0.0, including the version seen on reuse. | high |
| UI / UX | packages/cli/lib/mcp-lifecycle/service.js | Qualification matches the SDK version. Older evidence must never promote a new version to supported. | none |
| Persistence / data | packages/cli/lib/mcp-lifecycle/package.js and plugin-runtime.js | Existing markers bind identities to SDK contents. Cached images and explicit unverified installs need distinct treatment. No Run or data migration. | low |
| Tests / QA | packages/mcp-server/test/{sdk-digest,package,provenance}.test.js and packages/cli/scripts/{mcp-lifecycle,plugin-mcp-runtime}-test.js | Exact versions and package sets are asserted. The current suite assumes three runtime packages. Preserve strict assertions for the new set. | medium |
| Release / operations | scripts/sync-plugin-mcp.js, scripts/write-mcp-sdk-digest.mjs, RELEASE.md | The locked tree feeds the plugin. The npm package declares dependencies for consumer resolution. Verify both. Preserve AGDF 0.34.0. | medium |

## Architecture Impact

- architecture_relevance: relevant
- architecture_impact: high
- architecture_reason: The set of third-party code admitted to a verified executable changes. A version bump alone would leave admission tied to the previous SDK and the digest blind to the new dependency.
- architecture_evidence: The [2.6.0 server manifest](https://registry.npmjs.org/@modelcontextprotocol%2fserver/2.6.0) requires @opentelemetry/api, Core 2.6.0 and Zod. The SDK generator follows production dependencies. MCP_SDK_RUNTIME_ENTRIES at packages/core/lib/runtime/plugin-provenance.js:265 covers only server, core and zod. The writer and reader both depend on that inventory. The current CLI staging checks at package.js:303–310 and Core admission at plugin-provenance.js:631–648 require SDK 2.0.0.
- architecture_missing_evidence: Test the actual 2.6.0 installation, complete byte coverage, mixed and prior images, protocol behavior and telemetry boundary in the corrected candidate. The affected owners and expected behavior are known.
- architecture_next_owner_and_action: Use the existing Core integrity and CLI lifecycle owners. Define the expected acceptance and refusal outcomes in PRD, then map changes and compatibility treatment in SD.

## Reuse And Parallel-Structure Risk

| Finding | Evidence | Risk | Required action |
|---|---|---|---|
| problem — affected runtime and developer packages | [Baseline review](../../run-20f70327-f783-4c9e-bc69-2059ff18c07d/documents/CODE_REVIEW.md#risks) and the MCP lockfile | warn | Keep package ownership in packages/mcp-server. Recheck both audit scopes and actual resolved versions. |
| problem — verified inventory would omit new executable bytes | runtimeSdkClosure follows the lock, while digestMcpSdkRuntime reads the fixed Core inventory. Recomputing a digest alone cannot prove coverage. | warn | Preserve exact membership and byte validation. Require refusal when only the new dependency changes. |
| problem — release and consumer version checks are coupled | profile.js, service.js, plugin-runtime.js, package.js, plugin-provenance.js and the capability profile reference 2.0.0. | warn | Coordinate these existing paths, including the explicit override. Preserve prior evidence under its own identity and keep development packages out. |

## Mode / Slice Decision

- decision: structured_delivery
- required_next_gate: PRD
- scope_reason: authority_policy_security_depth — Core and the CLI decide which installed code can execute under a verified identity. Adding a runtime package to that trust decision requires security acceptance criteria. Reject structured_slice because authority_boundary fails. See Structured Depth Evidence.
- evidence: Approved UR sections 3–7, Architecture Impact and Structured Depth Evidence below. Quick Task is insufficient for the change in runtime admission. Verified Change excludes security effects and requires one canonical owner.
- transparency_note: The security effect is decisive. Keep the work limited to remediation and compatibility. The branch name and the number of files do not determine the route.

## Structured Depth Evidence

- depth_policy_version: 1
- depth_facts_status: complete
- primary_reason_code: authority_policy_security_depth
- decisive_full_depth_triggers: authority_policy_security_depth
- rejected_alternative: structured_slice
- missing_or_conflicting_facts: none
- depth_evidence_refs: UR sections 3–7, Existing-System View, Architecture Impact and Reuse And Parallel-Structure Risk above, CG-MCP-DISPATCH-ADAPTER

| check_id | result | evidence |
|---|---|---|
| coherent_outcome | pass | One corrected MCP dependency set in PR #105 with both audit scopes and working packaged consumers. |
| authority_boundary | fail | The existing verified image covers three SDK directories. The corrected image must also account for a new executable dependency at installation and reuse. |
| owner_consumer_coordination | pass | Core, CLI and the server are delivered from the same candidate. No independent external cutover. |
| full_depth_impacts_absent | fail | Verification of shipped executable bytes changes at a security boundary. No new protocol, transport or release process is requested. |
| migration_propagation_bounded | pass | The reviewed lockfile, generated SDK evidence, consumer checks and package assembly are local to the release. No persistent schema change. |
| failure_recovery_local | pass | Disposable installation and upgrade fixtures can exercise refusal and retry without replacing user installations. |
| independently_acceptable | pass | The commissioned reviewer can assess the exact final source and packages independently of the benchmark or any Windows job scheduling change. |

## PRD / SD Open Questions

| Question | Required gate | Impact |
|---|---|---|
| How will the existing owners keep historical identity separate from current admission and include the new library in every relevant check? | SD | warn |

## Context Graph Impact

- context_graph_impact: none
- context_graph_refs: CG-MCP-DISPATCH-ADAPTER, CG-QUALITY-CONTRACT
- context_graph_required_action: none
- context_graph_gate_effect: none
- context_graph_evidence: Existing rules separate runtime identity, observed operation and acceptance. Record package-specific evidence in this Run. Reassess if the integration contract changes.

## Next Permissible Step

- next_allowed_action: Prepare the focused PRD for the approved dependency remediation.
- forbidden_until_then: No implementation, claimed verification or PR update.

## Quality Outlook

- quality_outlook: Reuse the lock, digest, package, lifecycle and stdio tests. Have a separate reviewer independently verify remediation, closure, refusal and actual use on the same candidate. Report Windows CI separately.
