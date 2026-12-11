# A+ Skills — Spark Website, Build 76

Use this build instead of Build 75. It keeps your existing website and college application screens, but saves application progress directly to Firebase Firestore on your existing **Spark** plan. There is no Cloud Functions API, Firebase Hosting requirement, external email provider, or Blaze deployment in the active setup.

## What stays the same

Students sign in → existing student landing page → **Open My Application** → their application.

Staff sign in → staff dashboard/student selector → selected student's application.

Your original resources, PDFs, Desmos lessons/progress, Google Drive documents links, and other landing-page links are preserved. Firebase remains the application's database; no Google Sheet stores or runs the application.

## What sends the emails

A **standalone Google Apps Script project**, created at https://script.google.com while signed into **collegeapps@aplusskills.net**, checks for queued notifications and due reminders on a five-minute timer. It sends as that Workspace account. No spreadsheet, website-open browser, public Apps Script web app, or service-account key is needed.

Application saves do not depend on the script running. Notification events remain in Firestore until automation processes them. Scheduled delivery is subject to available Workspace sending quota and trigger timing.

## Installation order

1. Review the current live Firestore rules before merging the new rules; retain existing rules and records for the original website.
2. Configure the new staff/family role bindings and student records in the existing Firebase project.
3. Upload this ZIP's extracted contents to the existing GitHub repository root, preserving the folders. Keep `index.html` at the repository root. Do not flatten `application/`.
4. Verify a staff and student save/reload, then create and authorize the standalone Apps Script project and its timer.

The step-by-step instructions are in `_project/BUILD_76_SETUP.md`. The script ready to paste is `_project/apps-script/APlusPlanningAutomation.gs`, with its accompanying `appsscript.json` manifest.

Keep using your Spark plan. This design removes the Cloud Functions billing dependency, but Firebase and Workspace usage limits still apply. Live permissions, Apps Script authorization, actual sender delivery, and rendered-page review have not been completed by this build. No production systems or mailbox were changed.

`_project` contains cumulative source, historical builds' evidence, and the new installation/test files. It is excluded from normal GitHub Pages/Jekyll branch-root publishing by `_config.yml`. The Cloud Functions code retained there is historical and is not part of the active deployment; the active `firebase.json` has no functions section. Start with the Build 76 setup guide, not the earlier build handoffs.
