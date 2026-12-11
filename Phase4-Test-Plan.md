# Build 72 execution note

Current results: 60 Node suites and 24 JS/CJS syntax checks pass. New tests total 43,904 passing assertions across 14,246 scenarios. Browser tests were not run in this build. See BUILD_72_REPORT.md for scope and remaining work.

The raw original-source application probe intentionally retains 150 task-identity differences; the separate specification test applies the two documented identity decisions and passes. Do not treat the diagnostic probe's nonzero exit as an unreported runtime regression, or claim it is exact source parity.

Historical plans follow.

---

# Build 71 execution note

Current tests and limitations are in BUILD_71_REPORT.md. `python phase4-run.py --node-only` runs 57 executable Node suites and 21 syntax checks. Full mode runs all `browser-*.py` scripts, including final-acceptance suites omitted by the older runner. Browser code accepts CHROMIUM_EXECUTABLE; Python Playwright must be installed. No browser runs succeeded in this environment. Do not count prepared assertions as executed.

The recovered plan follows for historical context.

---

# Phase 4.1 — Test environment and execution plan

Build 26; runtime unchanged from Build 25. All 794 original IDs and expectations retained. No acceptance cases marked passed.

- Stage 4.10: 1 cases
- Stage 4.11: 63 cases
- Stage 4.12: 22 cases
- Stage 4.2: 65 cases
- Stage 4.3: 31 cases
- Stage 4.4: 22 cases
- Stage 4.5: 141 cases
- Stage 4.6: 164 cases
- Stage 4.7: 265 cases
- Stage 4.8: 13 cases
- Stage 4.9: 7 cases

Run `python phase4-run.py` with Node.js, Python Playwright and Chromium at /usr/bin/chromium. Each suite starts fresh; navigation output is checked for 72 successful rows and no runtime errors. Browser assets remain inlined; HTTP deployment is not tested.

For each case inspect original source, set synthetic inputs, execute action, compare all expected effects, record evidence and defect ID. Multi-field cases require every applicable field. Backend-dependent cases are deferred, not passed. Re-run affected tests after fixes. Mixed reconciliation/email cases are grouped in 4.11 for cross-module testing.
