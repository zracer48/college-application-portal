# Phase 3 functional baseline — Build 25
Development baseline frozen for Phase 4 acceptance testing, not production approval. Runtime code unchanged from Build 24. All 22 unit files and three Chromium scripts rerun. See raw reports. Browser navigation script logs rather than asserts; review each width/role/overflow/error result. Tests inline assets, not deployed HTTP. The original 794 acceptance entries are carried forward without marking them passed: unit and browser checks have not been mapped individually to source acceptance IDs.

## Open requirements and risk register
- P4-01: verify all source dropdown branches, formulas, dates, group cleanup, portal inheritance and exact email templates against original scripts and workbooks.
- P4-02: audit replay ordering, conflicting contributions, obsolete profile records and ambiguous application discrepancies; verify correction idempotence and completion history across reopening.
- P4-03: stable task/student/college IDs; duplicate names, renamed/deleted assignments, exact row and tracker links; manual staff tasks and multi-student aggregation.
- P4-04: completed staff fingerprints can reactivate when source data changes; verify intended lifecycle and history preservation.
- P4-05: verify role restrictions, responsive layout, real HTTP asset loading and all interaction paths; preview role switch is not authentication.
- P5-01: persistent authoritative state, transaction concurrency, durable suppression/history, configurable graduating-class thresholds, secure credentials and Firestore rules.
- P5-02: real scheduled jobs, per-recipient delivery idempotency, retry/cancellation, verified sender; no actual delivery in preview.
- P6–8: authenticated staff roles, security and multi-user tests, existing portal integration.

## Phase 4 execution
Use Phase4-Acceptance-Register.csv. Preserve source IDs and expected behavior. Record actual result, build, evidence and defect ID for each executed case. Mark pass only with direct evidence; distinguish blocked backend-dependent cases from failures. Start with formula and permission checks, then status transitions, task lifecycle, audit and notification parity. Fix failures and rerun affected cases and regression suite. Do not deploy this baseline to production.
