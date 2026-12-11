# Continue from Build 76 — Spark and standalone Workspace email

Read `BUILD_76_REPORT.md` and `BUILD_76_SETUP.md` first. Build 76 supersedes Build 75's Cloud Functions setup. Do not deploy the historical Cloud Functions files retained in this cumulative archive; the active Firebase configuration has no functions deployment.

The public website is one directory above this file. Progress saves directly through the Firebase browser SDK on Spark, with Firestore rules enforcing access. A standalone Apps Script project under collegeapps@aplusskills.net processes notification events, scheduled reminders, and outgoing mail. No Google Sheet, public script web-app endpoint, SMTP credentials, service-account key, or Blaze upgrade is required by this design.

Next: review the actual current Firestore rules, configure account bindings, verify the published website, create/authorize the standalone Apps Script project, and verify the actual sender. No production changes or real emails have been performed. The historical 794-case register is not a production certification; rendered browser review and actual mailbox delivery remain open.
