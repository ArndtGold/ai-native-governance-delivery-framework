# UR: Restore docs/01-framework-ueberblick.md to the AGDF framework overview

Status: draft
Gate: UR
Gate approval: open
Requirements clarification: complete
Preview requirement: none
Date: 2026-12-17
Owner: Repository owner (requesting user)

## 1. Problem

`docs/01-framework-ueberblick.md` no longer contains the AGDF framework overview. Commit `f594e63f` (2026-09-26, an MCP and local plugin change) replaced it with a discussion paper titled "Diskussion: MGDF als Agentenrahmen für die Baufinanzierung". The commit message does not mention this replacement. README, manifest, both handbook editions and `docs/04-wissen-nutzbar-halten.md` still link to the page as the framework overview. The current text also contains 25 relative links whose targets do not exist in this repository.

## 2. Goal

Readers who follow the existing links reach the AGDF framework overview again, with its images displayed.

## Affected Users

Readers of the AGDF documentation who start from README, the manifest or the German or English handbook, and the maintainers of that documentation.

## 3. Scope

- Restore the text of `docs/01-framework-ueberblick.md` from commit `6593d25c` (2026-09-07), the last version before the replacement.
- Correct the six image paths in that text from `../assets/` to `assets/`. The images exist under `docs/assets/`; with the historical paths they would not be displayed.

Only this one file changes.

## 4. Non-Goals

- No editorial update of the restored text. Known example: it mentions six architecture diagrams, while the repository now contains ten.
- No repair of the other broken relative links found in `docs/architecture/` and `docs/reviews/`.
- No relocation of the MGDF discussion paper. It stays available in Git history and as an identical copy in the archived run `cockpit-draft-check-integration-20261009-01`.
- No commit, push, pull request or release.

## 5. Acceptance Signals

- The page title is "Framework-Überblick" and the text no longer contains "MGDF".
- Compared with commit `6593d25c`, only the six image paths differ.
- Every relative link and image in the page resolves to an existing file.
- `scripts/community-health-test.mjs`, which lists this page, passes.
- `git status` shows no other changed tracked file outside this Run's control records.

## 6. Existing Source Of Truth

- Git commit `6593d25c`, path `docs/01-framework-ueberblick.md`: restored content.
- `docs/assets/`: the six referenced images.
- `README.md`, `docs/00-manifest.md`, `docs/handbook/de/README.md`, `docs/handbook/en/README.md`: describe the page as the framework overview.
- `scripts/community-health-test.mjs`: existing documentation check.

## 7. Risks And Unknowns

- Assumption: the replacement was unintended. The repository does not state a reason; the user requested the restoration after being told about it.
- The restored text dates from September 2026 and may be outdated in details. This is accepted for this slice and listed as a non-goal.
- Low technical risk: one Markdown file, no runtime or package code. Whether the page is part of a distributed package is checked before the change.

## 8. Next Step

Review this UR and approve only with:

`Approval: UR`

After approval, Brownfield Review selects the smallest sufficient delivery path.

## AGDF Approval Summary (de; source=en)

- Problem: `docs/01-framework-ueberblick.md` enthält seit Commit `f594e63f` vom 26.09.2026 ein Diskussionspapier zu MGDF und Baufinanzierung statt des AGDF-Überblicks. README, Manifest und beide Handbücher verlinken die Seite weiter als Framework-Überblick.
- Ziel: Wer den bestehenden Links folgt, findet wieder den AGDF-Framework-Überblick, mit sichtbaren Bildern.
- Betroffene Nutzer: Leser der AGDF-Dokumentation und alle, die sie pflegen.
- Umfang: Text aus Commit `6593d25c` vom 07.09.2026 wiederherstellen und darin sechs Bildpfade von `../assets/` auf `assets/` korrigieren. Es ändert sich nur diese eine Datei.
- Nicht enthalten: keine inhaltliche Aktualisierung des alten Textes, keine Reparatur der übrigen defekten Links, kein Umzug des MGDF-Papiers, kein Commit und kein Push.
- Abnahmesignale: Titel „Framework-Überblick“, kein „MGDF“ mehr im Text, gegenüber `6593d25c` weichen nur die sechs Bildpfade ab, alle Links und Bilder der Seite lösen auf, der bestehende Doku-Test läuft durch.
- Maßgebliche Quellen: Git-Commit `6593d25c`, die Bilder unter `docs/assets/` und die Seiten, die auf den Überblick verweisen.
- Risiken und offene Punkte: Dass die Ersetzung ein Versehen war, ist eine Annahme. Der alte Text kann in Details überholt sein; er nennt zum Beispiel sechs Architekturdiagramme, heute sind es zehn. Das MGDF-Papier bleibt in der Git-Historie und als Kopie in einem archivierten Run erhalten.
- Nächster Schritt: Nach der Freigabe wird der kleinste ausreichende Umsetzungsweg gewählt und die Datei wiederhergestellt.
