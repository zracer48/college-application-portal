# Build 76 — Spark + standalone Workspace email setup

This replaces Build 75's Cloud Functions setup. Keep the existing Firebase project `college-application-program`, its Spark plan, the existing GitHub Pages site, existing Authentication users, and existing student/Desmos data. No production changes have been performed by the assistant.

## 1. Review and merge the live rules

Open Firebase → Firestore → Rules. Copy/save the complete current live rules before making changes. The packaged `firestore.rules` preserves the recovered `/students/<uid>` and `/desmosProgress/<uid>/lessons/<lessonId>` ownership rules and adds the new planning namespaces. Compare it against the actual live rules and retain any other existing permissions; screenshots of the Data tab do not establish the full live rules.

The new rules give staff control of application details and private workflow/history. A family can update only a status on an existing task in its assigned application, together with a matching immutable event. It cannot change assignment text, profile data, another student's application, staff runtime, role bindings, recipients, email content, or delivery receipts. Invalid combined writes are denied atomically.

Publish the reviewed rules when ready to configure/test the new website. Do not deploy Cloud Functions or choose Firebase Hosting. The current `firebase.json` contains only Firestore and local emulator configuration.

## 2. Assign accounts and student records

Keep each existing Firebase Authentication user and `/students/<Auth UID>` record unchanged. The old student record still supplies the landing-page name, documents folder, SAT/ACT links, and Desmos access. The old `googleSheetUrl` field can remain; Build 76 no longer uses it for Open My Application.

Create role documents manually through the Firebase console (not through the browser app):

- `planningUsers/<staff Auth UID>`: string field `role` = `staff` (or `admin` for the administrator).
- `planningUsers/<student Auth UID>`: string `role` = `family`; string `studentId` = the chosen student ID.
- `planningStudents/<student ID>`: string `name` = the student's name; optional string `graduationClass` = e.g. `2027`.

Using the student's existing Auth UID as their student ID is convenient. An additional family account can point at the same student ID, but it also needs its own existing-style `/students/<its UID>` landing-page record. Do not convert a real student's account into a staff account. If the current collegeapps test login should become staff, intentionally assign that UID the staff/admin role; use a separate student login for testing the family route.

No application records are automatically imported from Google Sheets or from a previously deployed Build 75 `portalState` document. If Build 75 was already used with real data, stop before initializing blank applications and migrate those records first. The supplied working site uses the old Sheets links and this build has not accessed their data.

Optional administrator settings remain at `planningSettings/global`, field `brightFuturesByClass`. Use the existing specified graduation-year threshold structure. Application screens read this configuration directly.

## 3. Publish and verify the website

Extract the full ZIP into the existing repository root, maintaining folder structure. The original resource/PDF/Desmos files are preserved. The public entry point is root `index.html`; `application/index.html` is the application module. The `_project/index.html` file is a historical development preview, not the live entry point.

Keep the existing Pages publishing arrangement. `_config.yml` excludes `_project` under normal Jekyll branch-root publishing; do not add `.nojekyll` for that setup. The website needs no private secret, server URL, or Apps Script URL. Root `firebase-config.js` retains the existing Firebase public web configuration.

As staff, select the intended student. Opening a new assigned student initializes blank application forms, without demo identity/tasks/colleges. Fill in the actual profile and verify changes survive a reload. Then test the student's existing landing page, resources, application access, a task status change, and the staff follow-up after reopening. Save failures are visible; the app uses online server-confirmed reads and transactions rather than treating cached/offline changes as successfully saved.

## 4. Create the script project — no spreadsheet

1. Sign into **collegeapps@aplusskills.net** in your browser.
2. Go to https://script.google.com and choose **New project**. Name it **A+ Skills Application Notifications**. This is a standalone project. Do not open or create a Google Sheet.
3. Replace the initial `Code.gs` content with the complete contents of `apps-script/APlusPlanningAutomation.gs`. This single file includes all needed code. Do not also paste the component files under `apps-script/source/`.
4. Open Project Settings and enable showing `appsscript.json`. Replace its contents with the packaged `apps-script/appsscript.json`. It sets the New York time zone, V8, and permissions for Firestore, outgoing mail, external requests, trigger creation, and the executing account's email address.
5. Save and run `configurePlanningAutomation` once. Approve Google's authorization prompts using the collegeapps Workspace account. This function starts with `SEND_ENABLED=false`; it does not send mail.
6. In Project Settings → Script Properties, set:

| Property | Value |
| --- | --- |
| `FIREBASE_PROJECT_ID` | `college-application-program` |
| `PORTAL_URL` | Your complete HTTPS GitHub Pages URL ending in `/application/index.html`, with no query string or fragment |
| `SEND_ENABLED` | `false` during connection setup |

The script enforces that the effective execution account is exactly `collegeapps@aplusskills.net`. It uses MailApp to send on that account's behalf and sets the same reply-to address. It never embeds an SMTP password, mail-provider API key, or service-account JSON key in the website.

## 5. Give the script owner Firestore access

The script uses the collegeapps Google user's OAuth token to call Firestore's REST API. Those calls use Google Cloud IAM, not the website's Firebase role document. Being a Firebase Authentication login alone does not grant IAM access.

In the Google Cloud console for the **same existing Firebase project**, open IAM. If `collegeapps@aplusskills.net` already has sufficient project/database access, no extra grant is needed. Otherwise grant that Google account **Cloud Datastore User** (`roles/datastore.user`) for the project. This grants database read/write access for the automation; it does not require a billing-plan upgrade. Keep script editor access limited to trusted administrators because the authorized script can access application records.

The Firestore API is ordinarily already enabled for the existing database. If verification reports `SERVICE_DISABLED`, inspect the indicated API/project in the error rather than creating a new Firebase project or enabling billing. Workspace admin authorization policies may need administrator approval for the script's requested scopes.

Run `verifyPlanningConnection`. Its execution log should show the expected sender, student count from the first page, remaining email-recipient allowance, and sending disabled. Fix any permission error before proceeding. No email is sent by this verification.

## 6. Test and enable delivery

When ready to send the setup email, change `SEND_ENABLED` to `true` and manually run `sendPlanningSetupTest`. It sends one clearly labeled test only to `collegeapps@aplusskills.net`. Inspect the received From address and delivery. This actual Workspace test remains outstanding; local verification did not access your mailbox.

Run `installPlanningTrigger`. It creates one five-minute trigger for `runPlanningAutomation` under the collegeapps account and removes duplicate triggers for that handler created by the same account in this project. Do not install copies in multiple projects. No public web-app deployment is required.

Run `runPlanningAutomation` once and inspect its execution log. Then test a controlled student task completion and its staff notifications. The trigger continues running without an open website or a Google Sheet. Delivery generally waits for a timer run; backlog, quotas, or trigger delay can extend that wait.

To pause sending, set `SEND_ENABLED=false`. Events/reminders can still be queued, but delivery stays in preview mode. To stop all automation, remove the time trigger in Apps Script.

## 7. Monitor queued and uncertain mail

`planningMail` is the durable queue. Successful sends are marked `sent`; pending recipients remain `pending` if quota is unavailable. Invalid messages are marked `invalid`. Scheduled reminders that no longer apply are marked `cancelled` before delivery. The worker handles at most 25 recipients per run and checks the account's actual remaining quota.

MailApp does not accept an idempotency key. If an execution is interrupted after sending begins, the outcome may be uncertain; the record is held as `sending` and subsequently `needsReview`, rather than automatically risking a duplicate. For a `needsReview` record, check the Workspace email logs, available sent-message evidence, and/or recipient delivery before an administrator intentionally marks it `sent` or resets it to `pending`. Absence from a Sent folder alone does not establish that delivery failed. Do not reset already successful records.

The published Apps Script allowance is typically 1,500 recipients/day for eligible paid Workspace accounts, with trial/account and other Google limits possible. A notification addressed separately to three people consumes three recipients. The script uses `MailApp.getRemainingDailyQuota()` at runtime. Spark's Firestore read/write/storage limits also still apply; the design removes a mandatory Blaze dependency, not all usage ceilings.

## Storage and automation design

- `planningStudents/<sid>/application/main`: public-to-authorized-family application details, a map of immutable-to-family task metadata plus editable status, ordered task IDs, and a revision. Staff details remain JSON text to preserve worksheet-shaped arrays; family-editable task state is structurally separate so rules can inspect it.
- `planningStudents/<sid>/workflow/main`: staff-only runtime, completion history, notification deduplication and family-status baseline.
- `planningStatusEvents/<request ID>`: atomic immutable task-change event. The script derives recipients/content from the validated task snapshot, not from family-provided email fields.
- `planningMail/<deterministic ID>`: staff or script-created message with recipient-specific delivery state. Browsers cannot modify delivery receipts.
- `planningAutomation/<sid>`: script-only scheduled-scan checkpoint.

Task IDs remain stable when rows reorder. Saves include a revision and retry ID; a stale session cannot silently overwrite another session. A family edit becomes a staff follow-up on the next staff application load independently of email automation. The script alone queues family-completion emails, so reopening the staff application does not duplicate those messages. Scheduled Bright Futures and exam reminders inspect current saved application data without anyone signing in.

Application progress works without the email script being authorized. Mail events accumulate until it is configured. The application has explicit size guards (up to 400 family task rows per student, bounded document payloads), and rejects oversize updates visibly.

## Official references checked for this build

- Standalone projects: https://developers.google.com/apps-script/guides/standalone
- Trigger ownership: https://developers.google.com/apps-script/guides/triggers/installable
- MailApp and recipient quota: https://developers.google.com/apps-script/reference/mail/mail-app
- Apps Script quotas: https://developers.google.com/apps-script/guides/services/quotas
- Firestore REST authentication: https://firebase.google.com/docs/firestore/use-rest-api
- Firestore IAM: https://firebase.google.com/docs/firestore/security/iam
- Atomic rules validation: https://firebase.google.com/docs/firestore/security/rules-conditions
- Firestore Spark/free quotas: https://firebase.google.com/docs/firestore/quotas
