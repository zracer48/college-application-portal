# Build 75 — Existing Firebase integration handoff

This document supersedes the integration instructions in the historical Build 74 handoff. The website integration is implemented in Build 75. Production configuration and deployed verification remain next. No production resources were modified.

## Existing project and website

The uploaded working website identifies Firebase project **college-application-program**. Its public web configuration is preserved in root `firebase-config.js`. Existing `/students/<Auth UID>` records continue to power the student landing page and documents-folder link. The existing SAT/ACT and Desmos pages are byte-for-byte unchanged.

The new application lives at `application/index.html` on the same GitHub Pages site, using the same Firebase Auth project and browser session. Staff use `staff.html`. The root login form offers student/family and staff entry, but trusted role records control access.

## Manual configuration sequence for the next session

1. Confirm the existing GitHub Pages URL and current Firebase rules. Preserve/back up the current deployed rules before merging the new planning rules in this directory. The recovered legacy rules are not assumed to include later changes to the live project. Retain existing `/students` and `/desmosProgress` permissions.
2. Confirm Email/Password authentication and the existing Pages domain in Firebase Auth. The same existing website domain does not need a GitHub IP address. If testing under another domain, authorize that domain separately.
3. In the Firebase console or a trusted Admin SDK environment, create `planningUsers/<Firebase Auth UID>` bindings. A student/family binding is `{role: "family", studentId: "<student-id>"}`; staff use `{role: "staff"}` and administrators `{role: "admin"}`. Never allow browser writes to role bindings. Existing student login UIDs remain unchanged.
4. Create one `planningStudents/<student-id>` record per student with `name` and optional `graduationClass`. Using the existing student's Auth UID as the student ID is convenient; additional authorized family accounts may map to the same student ID. Keep the existing `/students/<uid>` landing-page record. Creating planning records does not copy Google Sheets data: populate or import actual application records deliberately after confirming the desired mapping.
5. From this `_project` directory, install the pinned dependencies and deploy the reviewed Firestore rules and the included functions to the explicitly selected existing project. The functions entry point is `firebase-functions.cjs`; the integrated routes are implemented in `portal-api.cjs`. No Firebase Hosting deployment is needed. Test in staging before exposing the new application to families.
6. Confirm the deployed `planningApi` URL. Root `firebase-config.js` currently uses `https://us-east1-college-application-program.cloudfunctions.net/planningApi`. Update that one setting if the deployed URL differs. The HTTP function enables CORS for the GitHub Pages browser client and verifies Firebase bearer tokens for every application operation.
7. Configure the server-only mail provider parameters and secret already required by Build 74: `PLANNING_PROVIDER_URL`, `PLANNING_MAIL_FROM`, `PLANNING_PORTAL_URL`, and `PLANNING_PROVIDER_TOKEN`. Use the full new application URL for the portal parameter. The provider adapter still requires its verified-sender/send contract to be mapped to the actual mail service. Never put service-account credentials or provider secrets in GitHub or browser files. The included daily scheduled job drains the durable outbox; immediate provider delivery has not been newly implemented in this merge.
8. As staff, open the student selector and initialize each assigned application. New applications start with blank forms and no demonstration tasks or example college. Enter/import the student's actual information. Family access then opens the initialized record. Review graduation-year thresholds in `planningSettings/global`.
9. Check a real student login, the preserved student landing page and resource links, a staff login and student selection, edits after logout/relogin, a student task completion, and a cross-student denial. Review actual mobile/desktop appearance and the configured mail provider before launch.

## Integrated persistence design

`planningStudents/<student-id>/portalState/main` contains the complete application/workflow state as JSON text, a monotonically increasing revision, the last request identifier, the updating UID, and the update time. JSON text preserves the original worksheet-shaped nested arrays and runtime task relationships without Firestore's directly-nested-array restriction. Reads/writes to this document are denied to all browser Firestore clients; only the authenticated backend accesses it.

- `portalStudents`: staff/admin student list.
- `portalLoad`: server-authorized application load; family responses omit internal workflow runtime/history/notification metadata.
- `portalSave`: staff/admin full application save, input shape/size checks, optimistic concurrency, idempotent retry, profile/exam projections, durable notification enqueue.
- `portalFamilyStatus`: assigned-family/staff status-only transaction. It cannot modify profile fields, tasks' text, staff roles, or another student's state. Family completion/reversal updates the saved staff follow-up workflow and queues recipient-specific notifications.

Staff task completion history, notification deduplication state, task-to-row references, and completed-college suppression survive reopening. Profile and exam documents are maintained as projections for the existing scheduled backend. The integrated UI reads `portalState` as its source of truth; do not use the historical component API to independently edit its projections. The historical standalone preview and service tests remain for regression evidence.

The browser autosaves, shows successful or failed save status, retries an interrupted save with the same request ID, warns before leaving with unsaved changes, and blocks further editing on a revision conflict until reload. It does not silently merge concurrent whole-application staff edits. Accounts and application data are not persisted in localStorage. The state size guard is 750,000 UTF-8 bytes; a capacity error is explicit rather than a silent data loss.

## Reproduce locally

Use the Node runtime specified in `package.json` and a compatible Java installation for Firebase emulators. From `_project`:

```sh
npm ci --ignore-scripts
npm test
npm run test:integration
npm run test:firebase
```

The integration DOM test uses synthetic accounts and a mocked transport. The Firebase suite verifies actual Auth tokens, rules, transactions, and persistence in local emulators only. The suite hard-rejects non-loopback emulator addresses and uses the demo project `demo-aplus-build75`. Live trigger dispatch, provider delivery, Cloud Functions runtime deployment, and visual layout remain deployment/manual checks.
