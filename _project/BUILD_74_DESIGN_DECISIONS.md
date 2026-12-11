# Build 74 decisions

## DB74-01 — Submitted UC application takes precedence over generic YES

The original generic audit routes YES to Elena. The UC edit handler treats B117 YES as final submission, removes approval/submission tasks, and sends submission notifications. The more specific submission workflow takes precedence for B116 and B117. Build 74 removes stale contributions and prevents both fields being reconstructed after submission. The original source discrepancy remains disclosed; this is corrected specification behavior, not a claim of literal generic-source parity.

## DB74-02 — Reminder countdowns follow configured dates

The recovered secondary/final templates hardcode 31/16 days. Those counts agree with July 31/August 15, but become wrong when the owner configures other notification dates. Build 74 retains all original recipient, subject and body wording except the countdown numbers, which reflect the actual days until August 31. The independent template test lists each original-source difference and checks both canonical and custom dates. MAIL-004 is credited against this explicit correction, not against the erroneous fixed-count text on custom dates.

## DB74-03 — Website test-slot references replace Sheet cell URLs

The original scheduler's reference helper is adapted to the equivalent website test-slot URL. Email wording otherwise matches the recovered scheduler exactly, including its “Workbook Link” label. Every SAT/ACT slot has a navigable/focusable destination. Existing engine callers without a URL resolver retain their prior output for compatibility; the actual website supplies the resolver.

## DB74-04 — Conservative portal alias cleanup

Explicit terminal statuses or explicitly present blank values clear current/prior/later portal aliases, including raw imported captions, within the same student and tracker identity. Missing source fields do not imply blank. Conflicting active cycles are retained for review rather than being destroyed by a neighboring terminal field. Full audit-controller conflict resolution remains separate from the generic terminal-branch verification.

## DB74-05 — New planning namespace and component acceptance

The recovered Firebase rules only cover the existing student document and Desmos progress. New planning services use separate namespaces. Role assignments are server/admin-managed. Backend permission acceptance uses authenticated emulator requests, including direct rules enforcement and HTTP API checks. The existing preview still needs its Firebase client connection during the next integration phase. These counts measure the original register's local functional/service contracts, not overall production readiness.
