# Build 72 — source compatibility and task identity

These decisions resolve two inconsistencies between recovered code and the project's requirement to model tasks by their source coordinate. No original scripts, workbooks or production systems were edited.

## DB72-01: native bracketed label text is not a status

The Common App source has labels such as `Parent 1 [Mother]`, `Parent 2 [Father]`, and `RESIDENCY [FLORIDA ONLY]`. Its generic status-stripper removes any trailing bracketed text. Some cleanup paths apply that stripper to the native label, so the label no longer matches the existing status-tagged task.

The website retains native label text and identifies the task by its source row. This preserves the intended cleanup without deleting part of the task's identity. Build 72 keeps this existing website behavior.

The independent specification oracle uses the recovered routing, email and task-helper functions, but recognizes only actual declared statuses as removable suffixes. This is an explicit correction to the reference behavior, not a claim that the recovered source is unchanged in that oracle mode.

## DB72-02: identical captions on different rows remain separate tasks

The UC workbook has five rows captioned `Review`. The original task helpers identify an item by student, college and normalized assignment text. An update to one Review row can therefore affect another Review row.

Within a student's preview, the website identifies these tasks by source row. Updating one row must not remove, update or merge another row's contribution merely because their captions match. Build 72 retains that existing row-based behavior. Authenticated multi-student identity remains a later backend requirement.

The specification oracle protects other Review rows while executing the recovered task helper. It does not change email templates, routing rules or status transitions. The raw-source probe retains the original matching behavior for comparison.

## Evidence and acceptance treatment

- `Phase4-Build72-Applications-Results.json`: **150 differences** against unmodified recovered matching behavior. These differences are retained, not represented as source-parity passes.
- `Phase4-Build72-Applications-Specification-Results.json`: **36,180 passing assertions across 12,060 scenarios**, using the two explicit identity corrections above.
- `phase4-build72-applications.probe.cjs`: diagnostic comparison against the original source; a nonzero exit reports the documented differences. It is not an executable acceptance suite in the cumulative runner.
- `phase4-build72-applications.test.cjs`: executable local acceptance suite for the specification behavior.

BRANCH-001–064 are accepted against the specification behavior with these documented corrections. This does not certify browser rendering, authentication, persistence, real delivery or verbatim reproduction of the two source bugs.

## Existing design differences retained

The inherited preview deduplicates family recipients globally, suppresses unchanged/notes-only notifications, and treats website source rows independently. Bright Futures custom reminder dates use a dynamic countdown rather than the original hardcoded 31/16-day wording. MAIL-004 remains partial because that last difference is outside this build's exact-template certification.
