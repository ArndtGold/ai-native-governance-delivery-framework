# UR: Prepare and validate AGDF 0.34.0

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-26
Owner: AGDF maintainers

## 1. Problem

PR #104 merged into main at 8a1a3acd7e47c16bf233a68dfb430b16fb8c3460. Its tree matches the reviewed head 98893c6c2 with 194 successful PR checks. All three public packages still list 0.33.1 as latest. Maintainers need a coherent 0.34.0 candidate and an accurate account of what the evidence supports.

## 2. Goal

Prepare a locally validated AGDF 0.34.0 release candidate from the merged changes since agdf-v0.33.1. Explain when independent verification applies, which review and revision defects were corrected and which risks remain before publication.

## Affected Users

Maintainers assessing the release, reviewers checking critical changes and users installing AGDF or approving revised documents.

## 3. Scope

- Use the existing release process to align create-agdf, @agdf/mcp-server, @agdf/cli, private Core, plugin manifests, distribution history, Pages and submission metadata. Refresh the generated evidence affected by those changes.
- Update the release notes, installation guidance and release links. Explain preventive and corrective review for critical changes, the focused stopping rule for routine work, validation of review evidence and the limits of revision number recovery after partial file loss.
- Check package identity and dependencies, generated assets, activation, distribution profiles, compatibility, runtime integrity, site build and focused regressions. Record candidate checks separately from PR and main CI.
- Assess the existing MCP dependency warnings for release impact. Separate runtime and development dependencies. Surface any required remediation for its own decision.

## 4. Non-Goals

No new product behavior, approval policy, dependency upgrades, host support expansion or release workflow changes. No commit, push, tag, publication or deployment in this preparation. The planned 0.35 benchmark remains separate.

## 5. Acceptance Signals

1. The release tool verifies the previous tag and availability of 0.34.0. All coupled sources and packaged outputs agree on the candidate and the reviewed profile history.
2. The release notes distinguish the candidate from the published version. They identify how critical claims are checked and when routine work stops. The historical Claude Code observation stays limited to its fixture. No higher detection rate is claimed.
3. The maintainer receives reproducible validation results, any omitted checks, outstanding dependency decisions and a clear statement of what remains before publication. A successful PR check alone cannot qualify the versioned candidate.

## 6. Existing Source Of Truth

RELEASE.md, scripts/set-version.mjs, scripts/release-bump.js and plugins/agdf/meta/distribution-profile-history.json define preparation. The previous tag points to 07a7d636c3a4a157aaf4e98b1c64f151fc04ad5d. [PR #104](https://github.com/ArndtGold/ai-native-governance-delivery-framework/pull/104), its [delivery report](https://github.com/ArndtGold/ai-native-governance-delivery-framework/blob/8a1a3acd7e47c16bf233a68dfb430b16fb8c3460/.agdf/control/runs/run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25/documents/OR.md) and docs/reviews/independent-verification-2026-12/ bound the claims.

## 7. Risks And Unknowns

The MCP lockfile audit reported three high findings and one critical finding. With development dependencies omitted it reported two high findings, for @modelcontextprotocol/server and zod. The critical cross-spawn finding appeared only in the full audit. Assess applicability before publication. Check generated fingerprints and the measured payload after version changes. Registry availability and main CI need a fresh check at handoff.

## 8. Next Step

Review the scope of the 0.34.0 preparation. After UR approval, assess the existing release procedure and select proportionate validation. Keep publication subject to a separate decision.

## AGDF Approval Summary (de; source=en)

- Ziel: Aus dem gemergten MR #104 einen lokal geprüften Release-Kandidaten für AGDF 0.34.0 vorbereiten. Auf npm ist für alle drei Pakete noch 0.33.1 aktuell.
- Umfang: Paketversionen, Plugins, Website und Installationshinweise abstimmen. Die Release Notes erklären den unabhängigen Prüfauftrag bei kritischen Änderungen, die Grenzen bei Routineaufgaben und die Korrekturen an Nachweisen und Versionsnummern.
- Erfolg: Maintainer können die Paketstände, Builds, Kompatibilität und gezielten Tests nachvollziehen. Grundlage sind RELEASE.md und die geprüften Ergebnisse aus MR #104. Die 194 grünen MR-Checks gelten für den Stand vor der Versionsänderung.
- Risiken: Der MCP-Audit meldet für Laufzeitabhängigkeiten zwei hohe Warnungen. Mit Entwicklungsabhängigkeiten kommen eine hohe und eine kritische hinzu. Die Bedeutung für die Veröffentlichung ist zu bewerten.
- Grenzen: Keine neuen Funktionen, Abhängigkeitsupdates oder Veröffentlichung. Die Benchmark-UR für 0.35 bleibt getrennt.
- Nächster Schritt: Nach Freigabe den bestehenden Release-Prozess prüfen und den Testumfang festlegen.
