# UR: Resolve four MCP dependency warnings in PR #105

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-26
Owner: AGDF maintainers

## 1. Problem

The MCP lockfile at PR #105 commit 3df33bebbd6192872597fda2c75ce9ddd902b4d6 flags two runtime packages at high severity. Including development dependencies adds one high and one critical finding. The completed 0.34.0 preparation assessed these warnings and excluded upgrades. The maintainer now requests remediation and an independent check.

## 2. Goal

Remove all four package warnings on the existing 0.34.0 release branch. Preserve local MCP operation, package integrity and the separation between runtime and development dependencies. Give the maintainer an independent assessment of the exact corrected candidate.

## Affected Users

AGDF users running the local MCP server, maintainers building the plugin and contributors running the MCP tests, including Windows CI.

## 3. Scope

- Update @modelcontextprotocol/server and @modelcontextprotocol/client from 2.0.0 to 2.6.0. Resolve zod 4.5.4 to a patched version at least 4.6.6 and cross-spawn 7.0.6 to at least 7.1.1. Account for required transitive dependencies.
- Regenerate the MCP lockfile, SDK integrity data and affected package evidence with the existing tools. Make only compatibility changes needed for this update.
- Compare full and production audits, run the affected MCP and package checks and assign a separate agent to verify the corrected candidate before updating PR #105.

## 4. Non-Goals

No new transport, telemetry export, host capability, approval change, unrelated dependency update or CI time-budget change. No merge, tag, publication or deployment. The 0.35 benchmark stays separate.

## 5. Acceptance Signals

1. Reproducible installs and npm audits with and without development dependencies show all four reported packages remediated. No suppressions, new high or critical findings or manual edits to generated evidence conceal a failure.
2. The shipped SDK matches its expected digest, includes its required runtime dependencies and excludes the development client and cross-spawn. The actual packaged CLI and MCP server work together over stdio. Protocol, error handling and integrity checks still pass.
3. A separately commissioned reviewer derives expectations from the requirement, checks the exact candidate independently and reports observations and limitations. Any critical correction receives an independent replay. The PR contains the verified fix and a clear account of executed and outstanding checks.

## 6. Existing Source Of Truth

[PR #105](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/105), the [baseline assessment](../../run-20f70327-f783-4c9e-bc69-2059ff18c07d/documents/CODE_REVIEW.md#risks), packages/mcp-server/package.json, package-lock.json and sdk-runtime-digest.json in that package, scripts/write-mcp-sdk-digest.mjs, scripts/sync-plugin-mcp.js and RELEASE.md.

The relevant patched ranges are documented for [server](https://github.com/advisories/GHSA-46jr-4wx8-v453), [client](https://github.com/advisories/GHSA-6prh-2h8m-c8cw), [Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) and [cross-spawn](https://github.com/advisories/GHSA-w3gc-668g-rf8f).

## 7. Risks And Unknowns

SDK 2.6.0 adds @opentelemetry/api. Check the generated dependency set and behavior. A clean source audit alone cannot establish what the installed plugin loads. The prior Windows job timeout remains a separate CI concern.

## 8. Next Step

After UR approval, review dependency ownership and compatibility effects, then select the proportionate delivery and verification route.

## AGDF Approval Summary (de; source=en)

- Ziel: Die vier npm-Warnungen in PR #105 für AGDF 0.34.0 beheben. Zwei betreffen die Laufzeit, zwei die Entwicklung und Windows-Tests.
- Umfang: MCP-Server und Testclient auf 2.6.0 aktualisieren, Zod auf mindestens 4.6.6 und cross-spawn auf mindestens 7.1.1. Paketstände und Integritätsnachweise mit den bestehenden Werkzeugen erneuern.
- Erfolg: Beide npm-Audits bestätigen die Behebung. CLI und MCP funktionieren aus den Paketen. Ein separat beauftragter Agent prüft denselben Stand unabhängig nach. Danach wird PR #105 aktualisiert.
- Risiken: Das SDK bringt eine weitere Bibliothek mit. Lieferumfang und Verhalten werden geprüft. Keine neue Telemetrie, keine Änderung am Windows-Zeitlimit und keine Veröffentlichung.
- Nächster Schritt: Nach Freigabe die betroffenen Komponenten prüfen und den passenden Testumfang festlegen.
