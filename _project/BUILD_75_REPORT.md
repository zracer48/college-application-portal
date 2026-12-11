# Build 75 — Existing portal and application integration

The user's current working website is now the public website shell. Build 74's application is integrated under `application/`, with Firebase-authenticated student/staff routing and durable application-service calls. The cumulative backend, prior test suites, and acceptance evidence are retained in `_project/`.

## Delivered behavior

- Students sign in using the existing Firebase project and see their existing landing page. Open My Application now opens the integrated application on the same website.
- Staff/admin accounts go directly to the staff dashboard and student selector. Browser login-mode selection cannot grant a role; every API request checks the token and server-managed role binding.
- The 42 original non-home/non-README files are byte-for-byte preserved, including all PDFs, resource pages, SAT/ACT pages, Desmos scripts and styles. The 17 existing landing-page links with fixed destinations are retained. The dynamic Google Sheets application destination is replaced; the personal documents-folder destination still comes from the existing student record.
- Staff can save application fields, colleges, accounts, exams, Common App, UC, college trackers, family tasks, and staff completion history. Family saves are limited to assigned application task statuses. Runtime restoration preserves task-row references, follow-ups, notifications' deduplication state, and completed-college suppression.
- Blank applications do not contain demonstration students, tasks, or colleges. The existing preview role switch is removed. Missing configuration produces an explicit setup/service message with no fabricated student data.
- Saves carry revisions and retry IDs. Conflicts block silent overwrites; failed saves retain unsaved changes and expose a retry. Internal runtime data is excluded from family API responses, and direct browser access to the state document is denied.

## Verification

| Batch | Result | Scope |
| --- | --- | --- |
| Expanded integrated-page tests | 111/111 | Real page controls/scripts in jsdom with mocked Firebase transport; includes preserved assets/links, login routing, save/reopen, family restrictions, staff completion history, failed-save retry and conflicts |
| Firebase Auth/Firestore integration | 52/52 | Local emulators, actual auth tokens, API requests, transactions, isolation, malformed request rejection, direct-state rule denial, deduplication and projection persistence |
| Cumulative regression run | 106/106 | 73 suites and 33 syntax checks; includes the initial integration batch. The integration batch was subsequently expanded and rerun separately as reported above. |
| Public-package checks | 125/125 | Public script syntax, backend entry-point syntax and local HTML asset/link resolution |

Evidence: `Build75-DOM-Results.json`, `Build75-Firebase-Results.json`, `Build75-Regression-Results.json`, `Build75-Package-Checks.json`, and `Build75-Original-Site-Manifest.json`. Reproduction tests are included. Test fixtures are synthetic. No production credentials, data writes, deployment, live emails, or live account access were used.

## Scope and next phase

The 794-case acceptance register remains historical Build 74 local/service-contract evidence at 792/794. This merge adds integration evidence; it does not assert that all 794 cases were rerun against a deployed website. E2E-019 (rendered browser review) and FINAL-008 (actual mail provider/sender) remain open. jsdom is not a visual browser.

The ZIP can be extracted into the existing GitHub repository root while preserving its folders. The new application is not operational against live data until the included backend/rules are configured and deployed to the existing Firebase project and the role/student bindings are created. Existing student landing pages/resources retain their previous Firebase access path. Follow `BUILD_75_FIREBASE_HANDOFF.md` next; it supersedes the historical integration instructions.

This implementation uses a revisioned whole-application state document as the integrated UI source of truth. Profile/exam documents feed the pre-existing scheduled jobs. There is no automatic import from students' Google Sheets and no new immediate-mail delivery worker in this merge; the existing scheduled outbox delivery still requires actual provider setup. Node tests here ran on the available Node 24 runtime; the declared Cloud Functions Node 22 runtime and deployed trigger wiring still require staging verification.
