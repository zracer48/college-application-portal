# Build 74 — Firebase handoff

No production project was contacted or modified. Acceptance used **demo-aplus-build74**, Firebase Authentication and Firestore emulators, authenticated REST/API requests and synthetic accounts. The original standalone website remains a preview until the Firebase client is connected and configured. Passing these service contracts is not a production deployment certificate.

## Files

- `firestore.rules`: adds the `planningUsers`, `planningStudents`, `planningSettings` and `planningOutbox` namespaces. The recovered `/students` and `/desmosProgress` permissions are retained. The original rules are included separately for comparison.
- `firebase-functions.cjs`: authenticated API, task-change processing, profile recalculation, settings recalculation and an 08:00 America/New_York scheduled job.
- `firebase-planning.cjs`: shared handler implementation, transactions, persistent recipient delivery state and lease-based worker coordination.
- `firestore-client.js`: authenticated API client. Its caller supplies a Firebase Auth user's `getIdToken()` callback. Client-supplied roles are never trusted.
- `firebase-delivery-worker.cjs`: independent delivery worker using server environment configuration; also used for the worker-restart test.
- `firebase.json`, `firestore.indexes.json`, `package.json`, `package-lock.json`: local reproduction and deployment definitions.

## Reproduce before deployment

Use Node 22 for the configured Cloud Functions runtime and Java 21 or later for the pinned emulator version. This execution environment ran the tests with Node 24.24.0; deployment runtime behavior still needs a staging check. The Firebase CLI may announce future Java requirements; the lockfile preserves the tested CLI version.

```sh
npm ci --ignore-scripts
npm test
npm run test:firebase
```

The Firebase test refuses non-loopback emulator hosts and uses a demo project ID. It clears only that demo project's emulator documents at startup. It creates synthetic Auth accounts and does not send real email. Run emulators and tests with `emulators:exec` so they share an execution environment. No Firebase login or production credentials are required for this suite.

## Manual / next-phase integration

1. Back up and review the production rules before replacing them. Review the additive planning namespaces and compare `Firestore-Original-Recovered.rules.txt`. Do not remove existing application rules that are outside the recovered material.
2. Create the planning data and user bindings through a trusted administrative environment. Example role binding: `planningUsers/<Firebase Auth UID>` with `{role: "family", studentId: "S1"}`. Staff/admin records use `role: "staff"` or `"admin"`. Client creation or editing of these bindings is denied.
3. Student root documents contain `name` and optional `graduationClass`. Profile fields live in `planningStudents/S1/profile/main`. Trackers use independent document IDs and a `values` map. Family tasks have `center`, `status`, `assignment`, `college`, `category`, `notes`, `reference`, optional `trackerId`, and a server-established `groupKey`. Student and parent contributions for the same assignment share the group key. Do not derive tracker identity from its displayed college name.
4. Common App/UC documents use `{values: {...}}`; college rows use `{rows: [{cells: [...]}]}` because Firestore rejects directly nested arrays. The authenticated API converts legacy college row arrays at the persistence boundary. Account rows are objects; do not import real account passwords until the credential-storage integration is reviewed. Exam documents use `SAT` and `ACT` objects containing `history` and `future` inputs; derived scores are recalculated, not accepted as client fields.
5. Deploy the reviewed rules/functions into a staging project first, selecting that project explicitly. Set the public portal URL and authenticated API URL, connect Firebase Auth and the `PlanningClient` methods to the website's current local controls, and verify reload/round-trip behavior there. The packaged preview does not automatically become authenticated when the rules are deployed. Complete that application connection in the next integration phase; do not present the preview role selector as a login system.
6. Configure the server-only parameters `PLANNING_PROVIDER_URL`, `PLANNING_MAIL_FROM`, `PLANNING_PORTAL_URL`, and the Secret Manager secret `PLANNING_PROVIDER_TOKEN`. No provider credential belongs in browser files or Firestore client-readable documents. The provider adapter expects authenticated POST endpoints `verified-sender` and `send`; map this contract to the actual selected email provider. The latter must honor the supplied stable `idempotencyKey`. The included provider test is a local protocol simulator, **not verification of your actual provider account**.
7. Review sender identity in the live/staging provider and perform its authorized test before closing FINAL-008. Use a provider with durable idempotency semantics appropriate to the retry window. Worker receipts prevent resending recorded successes; the provider idempotency key covers a response/receipt interruption, subject to that provider's retention policy.
8. Review the current site in a real browser at mobile, tablet and desktop widths before closing E2E-019. The DOM suite executes controls and page scripts but does not render pixels or establish visual layout.

## Known boundaries

This build verifies planning permission contracts, selected Firestore-backed services and local website behavior separately. It does not claim that every preview workflow has already been connected to Firestore, that deployed triggers/scheduler dispatch have run in your cloud project, or that live email delivery and visual review are complete. A staff-field update through the API recalculates profile values; direct Firestore updates rely on the deployed recalculation trigger. The emulator suite invokes the same handler core directly after authenticated writes; production trigger wiring must be checked during staging deployment.

References used for the emulator/runtime setup:

- https://firebase.google.com/docs/emulator-suite/connect_firestore
- https://firebase.google.com/docs/emulator-suite/connect_auth
- https://firebase.google.com/docs/rules/unit-tests
- https://firebase.google.com/docs/functions/manage-functions
