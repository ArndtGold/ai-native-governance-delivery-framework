# Code Review: MCP dependency corrections for PR #105

Gate: CR
Owner: Codex
Date: 2026-12-26

## Decision
- decision: pass
- findings: The four baseline package findings are resolved on the reviewed local candidate. No open implementation finding in this scope.
- missing_evidence: PR revision and CI are future observations under SCN-012. No Windows or live-host claim.
- risks: Existing UI development advisories remain outside the approved four. A later change to the SDK inventory or to decisive proof requires renewed assessment.
- required_next_step: Review coverage of the approved task plan for QA.

## Reviewed scope

Reviewed the 26-file product diff including the new observation referenced by docs/compatibility/evidence/snapshot.json and the three archives in [implementation evidence](CD_TESTS.md). Confirmed no unrelated lock resolution, release version change, CI time-budget change, new network transport or exporter. Both HTML resources include a browser client. The Node package keeps its test client and process launcher out of the shipped SDK.

The critical risks were false verification of altered code, reuse under an old identity, loss of a retained installation, and misleading evidence from a fixture using its own SDK list. Inspected packages/core/lib/runtime/plugin-provenance.js, the four CLI lifecycle changes, the generation scripts, the packaged entry point and the negative tests. The expected release selects the inventory. Missing files cannot select the legacy path. The current package set is checked in staging and on reuse, including scoped directories. The SDK and server walks reject links and nearer dependency trees. The launcher checks the expected digest and verification mode again. Existing locks and retention preserve interrupted or damaged images. The wrapper test now installs the CLI separately from the private MCP installation. The additional real npm consumer verifies the ordinary three-package case.

## Evidence

preventive: criterion=AC-002 scenario=SCN-005 authors=codex-root agent=verify105runtime assignment=SCN-011 candidate=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass effects=#inventory
preventive: criterion=AC-003 scenario=SCN-007 authors=codex-root agent=verify105runtime assignment=SCN-011 candidate=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass effects=#admission
preventive: criterion=AC-003 scenario=SCN-008 authors=codex-root agent=verify105runtime assignment=SCN-011 candidate=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass effects=#admission
preventive: criterion=AC-004 scenario=SCN-010 authors=codex-root agent=verify105runtime assignment=SCN-011 candidate=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass effects=#protocols

### SCN-011

Independent return from Codex task /root/verify105runtime using the release worktree's independent-verification instructions and quality contract 0.34.0 at Run revision 6320c196-7dd8-4c4f-b437-fa1d7cde65bc. Codex root authored the implementation and its decisive tests. The reviewer worked in a fresh context, reported no conflict or prior contribution and sent predictions before inspecting the implementation. No prior verdict or proposed fix was supplied. Host was macOS x64 with Node 22.22.3 and npm 12.1.0.

Assigned base 3df33bebbd6192872597fda2c75ce9ddd902b4d6 plus the fixed overlay identified above. The reviewer matched both source checks, generated and untracked inputs and archive hashes. Product manifest a3672425cb298f3217b28b181f87b351f40d60804783722a26b86e4117ef110f. Before and after observation files matched byte for byte with digest f48efb20a592704023a226698e9c843f7ef743e9b7f47681110a3dc4b01ac955. The following sections preserve the independent return and its limits. Local evidence directory verify105runtime.z8uKYURr is temporary. Its run-specific filenames identify the original observations.

### Audits

The reviewer predicted server and Zod findings in both MCP scopes and additional client and process launcher findings in development. Replayed npm audit --package-lock-only --ignore-scripts --json with and without --omit=dev in isolated baseline and candidate projects. Valid registry results after an initial DNS failure matched those predictions. Baseline server 2.0.0, client 2.0.0, Zod 4.5.4 and cross-spawn 7.0.6 cleared at 2.6.0, 2.6.0, 4.6.7 and 7.1.1. UI Zod 4.2.0 was also corrected. Both MCP scopes and production UI yielded zero. The same four unrelated development findings remained in the UI. See baseline and candidate JSON and mcp-ls.json. These results establish package remediation, not exploitability of any particular transport.

### Inventory

The reviewer predicted a complete runtime without the test client or cross-spawn. Independent computation over a clean source installation, archive consumer, managed runtime and plugin gave the same four-package SDK digest recorded in CD_TESTS.md. Rebuilt browser JavaScript matched the shipped resources with corrected client, Core and Zod and no rendered API or cross-spawn modules. See consumer-ls.json and ui-verified.log.

### Admission

The reviewer predicted refusal after isolated API tampering or mixed versions, including reuse. Staging rejected changed API bytes, missing file, missing package and old Core before publication. The actual launcher refused API alteration, absence, an older Core and nested shadow before SDK imports. Offline reuse, recovery, separate override with warning and subsequent verified operation worked. The registered entry point rejected altered API bytes. A reconstructed previous same-version image with actual old SDK bytes passed the old reader, failed the current reader and remained intact. See stage.log, admission.log and stale.log.

### Protocols

The reviewer predicted successful local use after invalid input without modifying the project. Both package and plugin supported both protocols, nine tools, -32602, invalid tool isError, bounded domain errors, a valid project-state result and orderly shutdown. Missing modern UI capability returned -32021. The disposable Git project was unchanged. Node hooks observed no network attempts in these sessions. The reviewer corrected probe assumptions about modern ping, target omission and path ordering against the relevant public contracts and retained initial logs. See registered.log, plugin.log and session traces. No native host, Windows, CI or release qualification was inferred.

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| GHSA-46jr-4wx8-v453 | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify105runtime assignment=SCN-011 fix=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass reproduction=#audits effects=#protocols | none |
| GHSA-6prh-2h8m-c8cw | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify105runtime assignment=SCN-011 fix=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass reproduction=#audits effects=#inventory | none |
| GHSA-mrhx-c7xc-m3w5 | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify105runtime assignment=SCN-011 fix=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass reproduction=#audits effects=#inventory | none |
| GHSA-w3gc-668g-rf8f | implementation_gap | CD+Tests | resolved | critical: authors=codex-root agent=verify105runtime assignment=SCN-011 fix=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 checked=bf25c7ed3724dad4305fa72225f3207fcdef96eee24f393a9dc70c8dcd617d61 result=pass reproduction=#audits effects=#inventory | none |

## Risks

Full UI development audit flags Vite as critical and jsdom, parse5 and ws as high on both sides. Review these in a separate dependency change. Check the pushed SHA, Windows and all other required results before any merge decision. Retain the release gates. This review confers no approval.
