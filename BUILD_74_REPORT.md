# Build 74 — verification and Firebase service handoff

**792/794 requirements verified (99.75%).** This is an increase of **94 requirements** from Build 73's 698/794. **Two requirements remain open:** E2E-019 (current visual browser review) and FINAL-008 (actual email-provider verified sender).

The original 794 IDs, scenarios, expected behavior and authority columns are unchanged. No requirement was deleted or waived. This metric represents local functional and backend service-contract acceptance; it does not mean production is deployed or every preview control is connected to Firebase.

## Completed work

- Executed the actual page scripts and controls with jsdom: every family/staff task position, profile options/transitions, application submission and approval, reminders, audit preservation and all current conditional groups.
- Corrected blank/invalid task status handling, cross-cycle portal alias cleanup and UC post-submission audit reconstruction.
- Restored SAT/ACT email reference links and verified navigation to all ten corresponding test slots.
- Added graduation-class configuration to the actual profile calculation and verified all nine independently configurable thresholds, plus Firestore-backed recalculation.
- Added Firestore planning rules, authenticated service handlers and a client adapter. Verified direct unauthorized reads/writes are denied, user-owned task updates persist, student/parent concurrent changes are independent and protected fields cannot be overwritten.
- Added Firestore transactions for family completion/reversal effects, durable recipient-level outbox records, delivery leases, retries after a separate worker process restarts, stable idempotency keys and Eastern-time scheduled jobs.
- Preserved recovered student/Desmos rule namespaces. New planning data uses separate namespaces. No production project was contacted or modified.

## Verification results

| Added batch | Assertions passed |
|---|---:|
| Portal alias cleanup | 5,043 |
| Task-center DOM controls | 1,328 |
| Profile DOM controls | 608 |
| UC submitted-state reconciliation | 255 |
| Custom reminder templates and frontend secret boundary | 190 |
| Auth/Firestore/HTTP/provider-protocol integration | 118 |
| SAT/ACT source scheduler and website links | 82 |
| Conditional-section DOM controls | 66 |
| Cross-workflow DOM integration | 53 |
| Graduation-class DOM calculation | 45 |
| **Total added assertions** | **7,788** |

Cumulative regression passed **72 Node test suites and 31 JavaScript/CommonJS syntax checks (103/103)**. The separate Firebase emulator suite passed **118/118 assertions**. Final backend syntax was rerun after the persistence-boundary correction. No new rendered-browser visual execution was credited.

The Firebase tests use actual Auth-emulator-issued tokens, Firestore rule enforcement, authenticated HTTP requests, persisted Firestore documents and a separate worker process. The email provider is a local HTTP protocol simulator; no real mail was sent. The emulator suite invokes the same task/recalculation handler core used by exported Cloud Functions. Deployed cloud trigger dispatch and frontend integration must be checked during staging.

The initial staff-reversal test incorrectly counted an unrelated fixture task sharing a group key; the fixture was corrected. The college-row integration also exposed Firestore's rejection of directly nested arrays; the API now wraps legacy college cells in row objects. These distinctions are not presented as dozens of separate product defects.

## Explicit design decisions

`BUILD_74_DESIGN_DECISIONS.md` records the source corrections and test boundaries:

- UC submission takes precedence over generic YES-to-review routing.
- Custom Bright Futures reminder dates use accurate countdown numbers rather than the source's fixed 31/16 days. All other original wording is retained; ten original-source differences are listed in the result file.
- Original Sheet cell-reference URLs map to website test-slot URLs. The rest of each scheduler message matches the original handler.
- Alias cleanup requires explicit source data and preserves conflicting active cycles for review.
- Backend verification is service-contract acceptance, separate from complete website/Firebase connection and production readiness.

## Remaining manual acceptance

| ID | Required evidence |
|---|---|
| E2E-019 | Inspect the current site in a real browser at mobile/tablet/desktop widths. jsdom does not establish pixel layout, scrolling or visual appearance. |
| FINAL-008 | Configure the actual provider and authorized sender, and verify its real identity rejection/sending behavior. The backend's fail-closed gate and provider simulator passed, but the actual provider account was not tested. |

See `Phase4-Build74-Remaining-Acceptance.csv` for both records. They are not marked passed.

## Next-phase handoff

Read `FIRESTORE_MANUAL_HANDOFF.md` before changing Firestore or deploying functions. It explains schema, permissions, configuration, provider contract, emulator reproduction and staging checks. The website is still a standalone preview until Firebase Auth, the API client and current controls are connected/configured. The role selector remains a preview control, not authentication. This build supplies and tests service components; it does not claim that this connection or live deployment has already happened.

The cumulative ZIP retains every Build 73 package filename, includes the updated website, rules, server/client code, lockfile, tests, evidence, registers and handoff instructions, and omits generated dependency directories and emulator/debug logs. Run `npm ci --ignore-scripts`, `npm test`, and `npm run test:firebase` to reproduce the respective batches. The current integrity manifest is `Build74-SHA256-Manifest.json`.
