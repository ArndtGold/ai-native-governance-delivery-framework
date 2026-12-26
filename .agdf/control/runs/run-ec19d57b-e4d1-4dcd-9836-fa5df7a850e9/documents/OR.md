# OR: Keep a shown revision number reserved when its stored files are lost

Gate: OR
Type: Orchestration Report
Report mode: OR-lite
Status: done

- run_id: run-ec19d57b-e4d1-4dcd-9836-fa5df7a850e9

## Result

- `packages/core/lib/control-state/run-presentation.js` recognizes a lost revision from any of its remaining files. New content and the return to earlier content get a higher number after a loss.
- Repeated presentation, saved receipt and seal name the same number. One loss causes one skipped number at most in the tested cases, not a further gap at every version.
- Other documents, undamaged Runs, stored formats, approvals and receipts are unchanged.
- The acceptance signals of the UR are met. A small part of its general goal stays open as the documented limits under Risk, accepted by the owner on 2026-12-26.

## Evidence

- Code Review recorded with decision pass and no open finding.
- Separate agents that did not write the change verified it in six rounds. The last one checked the final state and found no regression.
- The new regression cases cover each reproduced loss, several losses, other documents, repeat, receipt and seal. Changed versions of the source without single rules make them fail.
- Core on Windows: 508 tests, 502 pass, 4 fail, 2 skipped. The four failures are `EPERM` while creating symbolic links, before changed code runs.
- `build:prepare`, payload budget and `compatibility:record` pass on the final state.

## Risk

- A number can still be used twice, as before, when the remains no longer show a revision and its number in the stored form, when they state something wrong but plausible, when the clock or file times are wrong, or when one of several losses is complete.
- New: after an interrupted later preparation, or a loss or copy between display and approval, the shown version must be presented again and gets a higher number.
- New: numbers can be skipped when file times lie in the future or the remains do not name their document.
- A permanent solution needs a changed storage format and a revised UR.
- Linux, other Node versions and the four tests with symbolic links are not checked locally.

## Next Step

- The checks of pull request 104 decide about the parts that were not checked locally.
- The maintainers check the description of pull request 104 and the affected conclusions of run-6bfe6b00-a185-4d8f-9dc7-9da5a2f5dd25 against the new head. No merge, version change or release is part of this Run.
