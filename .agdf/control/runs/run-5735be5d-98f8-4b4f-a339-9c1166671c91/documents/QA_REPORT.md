# QA Report: Companion activity structure slice

Status: draft
Gate: QA
Gate approval: open
Based on: TP, implementation evidence, task-plan review
Date: 2026-11-17
Owner: Claude (agent, qa-gate)

## 1. QA Decision

Decision: `revise`

Technical QA is `revise` because one evidence obligation of the approved TP cannot be met: SCN-008 names macOS
PR CI, and the PR CI matrix has no macOS runner. Everything else is fulfilled and evidenced. The open finding is
evidence-only and of low severity; it is proposed for explicit acceptance in the QA Deviation Acceptance section.

## 2. TP Coverage

- delivered_result: The Companion activity structures each have one owner: one activity policy in Core
  (`packages/core/lib/companion/activity.js`) with a byte-checked Claude Companion copy, one Codex hook profile
  module for build and integrity check, one bounded lock-wait helper for the journal and the activity store, and
  link-safe Codex store reads; the Core activity tests now run in PR CI on Linux and Windows (commits f66735b5 and
  d41ba108 on PR #80).

| task_id | Status | Evidence |
|---|---|---|
| T-001 | done | CD+Tests, TP Review |
| T-002 | done | CD+Tests, TP Review |
| T-003 | done | CD+Tests, TP Review |
| T-004 | done | CD+Tests, TP Review |
| T-005 | done | CD+Tests, TP Review; `run-lock-test.js` runs in CI through `test:run-lock` |
| T-006 | done | CD+Tests, TP Review; file-link and junction cases pass on Linux (local container and PR CI) and Windows CI |
| T-007 | done | CD+Tests; compatibility evidence refreshed again for d41ba108 |

All five criteria AC-001 to AC-005 are covered by executed scenarios; AC-004 is covered on Linux and Windows,
not on macOS (section 4).

## 3. Evidence

- Code Review (`CODE_REVIEW.md`): pass, no normalized finding.
- TP Review (`TP_REVIEW.md`): pass, no normalized finding.
- Clean Implementation Review (`CLEAN_IMPLEMENTATION_REVIEW.md`): pass, no normalized finding.
- CD+Tests (`CD_TESTS.md`): all scenarios pass on Windows 11 locally, with the file-link case of SCN-008 skipped
  for lack of the symlink privilege.
- Evidence record for d41ba108 (CI wiring and SCN-008 link proof): the two Core activity test files were not part
  of any npm chain, so CI never ran them; d41ba108 adds them to `test:companion-run-view` with a delta review.
- SCN-008 in a Linux container (Docker `node:22-bookworm-slim`, Node 22.23.5, non-root): file-link and junction
  cases pass; 17 of 17 tests in the three Companion and lock test files pass.
- PR CI run 44085425785 at d41ba108: 183 checks green; SCN-008 file-link and junction cases pass in `CI / Install · Linux22 3of4`, `CI / Install · Linux24 3of4` and `CI / Install · Win22 9of11`. `CI / MCP · Win22 6of8` failed once in `companion-journal.test.js` and passed on rerun (see Risks).

## 4. Missing Evidence

- qualification_limits: SCN-008 is not observed on macOS, because the PR CI matrix has no macOS runner and no
  macOS host is available; no native Claude Code or Codex host observation was captured, since the slice changes
  no visible behaviour.

The full Core suite still shows the four known Windows symlink-privilege failures locally; they are in files
this slice does not touch.

## 5. Risks

- delivery_risks: On macOS the linked-store protection is unobserved; a defect there would at worst let the
  Cockpit read or quarantine-write through a planted link in the user's own plugin data directory. In an unlocked
  `readCodexActivity`, a store replaced exactly between open and `lstat` makes one Cockpit poll show no activity.
  The pre-existing Companion journal reservation lock can drop one of two concurrent approval reservations on a
  slow Windows host (one CI attempt failed, rerun and 10 local runs passed); it is unchanged by this slice.

23 further pre-existing Core test files on `main` are referenced by no npm script and therefore never run in CI;
this is outside the slice and handled in the separate Run run-cc6f5d1f-88f0-43e8-91ba-85a614233d97.

## 6. Required Next Step

Present this report for `Approval: QA` as approval with deviations (QA Deviation Acceptance section). After
acceptance, continue to UAT, which must carry the accepted deviation forward; OR records
`qa_acceptance: accepted_with_deviations` with the exact proposal digest.

## 7. Gate Approval

Approve this QA decision only with:

`Approval: QA`

## Normalized Findings

| finding_id | gap_type | routing_target | gap_status | evidence | required_next_step |
|---|---|---|---|---|---|
| QA-001 | evidence_gap | evidence_obligation | resolved | `companion-activity-test.js` and `codex-companion-activity-test.js` were referenced by no npm script, so PR CI for f66735b5 never ran SCN-008; commit d41ba108 adds them to `test:companion-run-view` and PR CI run 44085425785 runs them on Linux and Windows | none |
| QA-002 | evidence_gap | evidence_obligation | open | The approved TP names macOS PR CI for SCN-008; `scripts/ci-plan.mjs` defines only Ubuntu (Node 22, 24) and `windows-latest` (Node 22), and no macOS host is available | Run `node --test packages/core/test/codex-companion-activity-test.js` on a macOS host or a macOS CI runner and record the result |

## QA Deviation Acceptance
```json
{
  "schema_version": "1",
  "reviewer": "Claude (agent, qa-gate)",
  "usage_scope": "Merge of PR #80 for AGDF development and internal use; no macOS qualification of the linked-store protection.",
  "deviations": [
    {
      "finding_id": "QA-002",
      "severity": "low",
      "risk": "The linked-store protection of the Codex activity store is not observed on macOS.",
      "consequence": "A macOS-specific defect would stay undetected until a macOS run; the same POSIX code path passes on Linux.",
      "follow_up": "Run codex-companion-activity-test.js on macOS once a macOS host or CI runner is available, or add a macOS runner to the CI matrix.",
      "owner": "AGDF maintainer"
    }
  ]
}
```

## AGDF Approval Summary (de; source=en)

- Ergebnis: Die Companion-Aktivitätsstrukturen haben je einen Owner (eine Policy in Core mit geprüfter Kopie, ein Hook-Profilmodul, ein Warte-Helfer, linksichere Speicherlesung); die Core-Aktivitätstests laufen jetzt in der PR-CI auf Linux und Windows.
- Grenzen: SCN-008 ist auf macOS nicht beobachtet, weil die PR-CI keinen macOS-Runner hat; kein nativer Host-Nachweis, da keine sichtbare Änderung.
- Risiken: Ein macOS-spezifischer Fehler im Link-Schutz bliebe bis zu einem macOS-Lauf unentdeckt; 23 weitere ältere Core-Testdateien auf main laufen nie in der CI (eigener Run run-cc6f5d1f); der unveränderte Journal-Sperrwettlauf ließ einen Windows-CI-Versuch einmal scheitern.
