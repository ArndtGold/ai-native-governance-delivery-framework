# Code Review: Keep a shown revision number reserved when its stored files are lost

## Scope

- run_id: run-ec19d57b-e4d1-4dcd-9836-fa5df7a850e9
- base: 2b30cc57 on codex/quality-0.34.0 with the uncommitted change of this Run
- reviewed diff: `packages/core/lib/control-state/run-presentation.js`, `packages/core/test/revision-candidate-test.js`; the derived files `plugins/agdf/meta/copilot-payload-baseline.json`, `docs/compatibility/` and one host compatibility observation
- final source sha256: run-presentation.js begins e73c31cb, revision-candidate-test.js begins c68c9548
- reviewer: Claude (agent), also the author of the change
- independent verification: six rounds by separate agents that did not write the change. Five were full rounds, the sixth was targeted at the final state.

## Correctness

| Part | Change | Review result |
|---|---|---|
| Recognition of a lost revision | Stored files are grouped by presentation ID. A missing or damaged record counts when a heading, a record statement, a proposal or a delivery mark proves a revision | Ordinary decision cards stay uncounted. Failed or concurrent reads are still reported |
| Readable number | An intact document heading reserves its number. Without one, a number still stated in the damaged record is used | A stated number can only raise the next number, never lower it |
| Unknown number | One number is skipped for each loss that is later than the newest intact record | A later intact record already covers an earlier loss, so the gap does not grow with each version |
| Same content again | The number is kept only if no used number is higher | Returning to earlier content after a loss gets a new number |
| Gate | Heading, proposal, record statement, then record name the document. An unknown document counts for all | A loss of one document does not change another when the remains name it |

## Normalized Findings

| finding | severity | gap_status | action |
|---|---|---|---|
| A number left free by a gap could hide a further loss | major | resolved | none |
| One loss caused a new gap after each approval | major | resolved | none |
| A readable number in a damaged record was ignored | major | resolved | none |
| An unreadable gate value excluded a loss | major | resolved | none |
| A too low stated number was trusted | major | resolved | none |
| A damaged record won over an intact heading | major | resolved | none |
| A cut record was not counted, and equal statements hid a loss | major | resolved | none |
| A document with changed line ends or an encoding mark was ignored | minor | resolved | none |
| One part of a new test could not fail | minor | resolved | none |

## Limits

The goal of the UR is met for every named acceptance signal. A small part of its general wording stays open. The owner accepted the following cases as documented limits on 2026-12-26. A permanent solution needs a changed storage format and a revised UR.

A number can still be used twice, as before this change:

- The remains have neither proposal nor delivery mark, and no number can be read in its stored form. Examples are an empty record as the only remainder, or a document alone whose first line was changed, such as a lone carriage return as line end, a cut directly after the number or a trailing space.
- The remains state something wrong but plausible: another document, a wrong number, or an older document in place of the right one. An intact heading then wins over a damaged record that still states the right number.
- A wrong clock or backdated files place a loss before the newest intact record.
- Several losses, one of them complete, so that nothing shows the earlier jump of the numbers.

New with this change, without double use of a number:

- If a later preparation is interrupted, or files are lost or copied between display and approval, the shown version must be presented again and gets a higher number.
- Numbers can be skipped when file times lie in the future or when the remains do not name their document.

## Tests

- The defect was reproduced on 2b30cc57: eight of twelve cases failed. The new regression cases cover each loss, several losses, other documents, repeat, saved receipt and seal.
- Changed versions of the source without single rules make the related tests fail. This was repeated for the final state.
- Core on the final state, Windows: 508 tests, 502 pass, 4 fail, 2 skipped. The four failures are `EPERM` while creating symbolic links, before changed code runs. CI has to cover them.
- The last verification found no regression. Undamaged Runs and ordinary cards give the same result as 2b30cc57.
- `build:prepare`, payload budget and `compatibility:record` pass on the final state. `git diff --check` is clean.
- Not run locally: Linux and other Node versions.

## Decision

- decision: pass
