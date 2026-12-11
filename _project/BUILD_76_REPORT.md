# Build 76 — Spark persistence and standalone Workspace email

Build 76 replaces Build 75's Cloud Functions connection with direct Firebase browser-SDK persistence and Firestore rules. It retains the merged original website, application screens, role-based navigation, and workflow calculations. The active setup has no Cloud Functions endpoint or functions deployment; no Blaze upgrade is needed for these components within Spark/Workspace usage limits.

## Changes

- `spark-store.js` implements staff/student listing/loading/saving through Firestore SDK reads and transactions. `firebase-session.js` uses it instead of an HTTP service. Public Firebase configuration retains the existing project and removes the functions URL.
- Application details, structured family task metadata/statuses, and staff-only runtime are stored separately. Rules constrain a family edit to one existing assigned task's status and its matching immutable event. Family edits cannot change other fields, forge mail recipients, inspect private staff runtime, or cross student boundaries.
- Revision/retry protection prevents silent lost updates. A denied stale revision is identified as a conflict instead of a misleading general permission error. Reads request the server rather than reporting cached/offline data as current.
- Stable task identities survive row reordering. Family status changes become staff follow-ups when staff next loads the application; this does not depend on the email worker. Restored task references are rebound ignoring the status field, so family edits do not disconnect workflow rows.
- The standalone Apps Script project reads queued events and current application data, creates recipient-specific mail jobs, runs Bright Futures and exam reminders, and sends through the collegeapps Workspace account. It is not bound to a spreadsheet and has no public web-app endpoint or service-account key.
- The script enforces the sender account, starts with sending disabled, checks remaining recipient allowance, installs one five-minute trigger, and retains unsent recipients for future runs. Successful sends are not resent; uncertain outcomes are held for manual review because MailApp has no idempotency-key API. Obsolete scheduled reminders are cancelled before delivery.
- One installable `apps-script/APlusPlanningAutomation.gs` bundle and manifest are included. Its component sources and tests are also retained. The single-file bundle exactly contains the tested source files.

## Verification results

| Test batch | Passed | Evidence |
| --- | --- | --- |
| Integrated page behavior and preservation | 114/114 | `Build76-DOM-Results.json` |
| Direct Spark store, rules, and actual Apps Script REST adapter | 52/52 | `Build76-Spark-Results.json` |
| Automation core: reminders, quota, deduplication, uncertain sends, cancellation | 38/38 | `Build76-Mail-Results.json` |
| Single-file setup bundle, sender guard, timer installation, test-email gating | 16/16 | `Build76-Setup-Results.json` |
| Cumulative regression and syntax | 109/109 | `Build76-Regression-Results.json` |
| Public scripts/assets, no active Functions endpoint, and script bundle integrity | 162/162 | `Build76-Package-Checks.json` |

The cumulative run covers 75 suites and 34 syntax checks and includes the DOM/mail batches; do not sum these as unique original requirements. The setup bundle has an additional targeted test after that run.

The Spark batch executes the actual shared direct-store implementation using authenticated Firebase client SDK calls against local Auth/Firestore emulators. It also executes the actual Apps Script REST adapter against those emulator documents, processes task events, and persists delivery receipts with a simulated MailApp. Negative permission tests deliberately produce permission-denied messages; all expected denials and allowed operations passed.

The original site's 42 non-home/non-README assets are byte-preserved and its 17 fixed landing-page links retained. Google Sheets is no longer the application destination; personal Drive documents links and all Desmos resources remain.

## Scope and remaining setup

No live Firebase project, Google Workspace mailbox, billing setting, account role, or production database was modified. No real email was sent. Apps Script authorization/IAM access, actual sender delivery, published website round trips, and rendered mobile/desktop review remain to be performed with the owner. Local Node tests used Node 24 and Firebase client SDK 13.5; the website retains its original Firebase CDN SDK 12.4. Browser-module loading and Google's actual Apps Script runtime must still be checked during live setup. jsdom checks behavior rather than rendered pixels.

The original 794-case acceptance register remains historical at 792/794 local/service-contract verifications, with E2E-019 and FINAL-008 open. This architecture change adds separate evidence in `Build76-Integration-Register.csv`; it does not assert a new full 794-case production certification. Historical Cloud Functions files and tests are retained for cumulative recovery only and are not part of this build's active deployment.

Read `BUILD_76_SETUP.md` next. The current live rules must be reviewed before publishing the replacement; Data-tab screenshots alone are insufficient. If Build 75 was already used with real application data, migrate its state before initializing blank records. There is no automatic Google Sheets data import in this build.

## Reproduce

From `_project`, install the lockfile dependencies, then run:

```sh
npm test
npm run test:integration
npm run test:mail
node build76-setup.test.cjs
npm run test:spark
```

The Spark tests require local Java-compatible emulators and reject non-loopback emulator addresses. They use only `demo-aplus-build76`. Tests contain synthetic data and a simulated mail sender. Do not point them at production. No Firebase Functions emulator is started.
