# Build 72 — cumulative acceptance development

Build 72 continues directly from the delivered Build 71 ZIP. No production website, Firebase project, Sheet, Form, Drive file or email service was modified.

## Result

| Measure | Build 71 | Build 72 |
|---|---:|---:|
| Fully verified / Passed combined | 506 | **674** |
| Total requirements | 794 | 794 |
| Local acceptance | 63.73% | **84.89%** |
| Remaining partial requirements | 288 | **120** |

**168 additional requirements advanced:** BRANCH-001–134, MAIL-053–078, and MAIL-001–003 / MAIL-005–009. Original IDs, expected behavior and scenarios are unchanged.

This is the established local-functional acceptance metric, not production certification. Email requirements explicitly permitting mocked delivery are tested with mocks. No new browser or backend-security claims were credited.

## Website corrections

- Tracker transitions now remove only the task contributions specified by their source branch. Assignment, review, received, portal-issue and check-back transitions preserve unrelated centers and surviving notes/completion metadata. Existing records refresh their dates/references rather than being indiscriminately deleted and recreated.
- Family tracker reference labels use columns A/E; staff references use B/F; application-status references use I2.
- Tracker notification addresses are trimmed before deduplication and queuing. REQUEST SENT - PENDING notifications remain restricted to B41 as in the source.

The defect register records these corrections. Before/after tracker evidence is included; the preliminary comparison also helped correct the test adapter's handling of preserved notes.

## Source ambiguities resolved

Two inherited website behaviors were verified as necessary corrections to the recovered source: retaining native bracketed label text and keeping the five separate UC Review rows independent. `BUILD_72_DESIGN_DECISIONS.md` explains both decisions and the distinction between original-source comparison and specification acceptance.

Preliminary Before reports also include test-adapter setup errors (UC notes-column selection and tracker notes preservation); those were corrected before final verification and are not counted as website defects. The final original comparison still records **150 identity-related differences**. They have not been hidden or counted as exact source matches. The specification oracle applies the two explicit corrections and passes all cases. Original recovered files remain untouched.

## Executed tests

| Added acceptance suite | Scenarios | Passing assertions |
|---|---:|---:|
| Common App / UC specification branches | 12,060 | 36,180 |
| College tracker source-handler comparison | 1,692 | 6,768 |
| Profile mocked-email comparison | 494 | 956 |
| **Total** | **14,246** | **43,904** |

The application batch covers every declared status at each applicable runtime row, fresh and stale subsection tasks, original email output, task categories/notes/reference labels, unrelated-task preservation and unchanged-update suppression. It includes imported legacy values, not only dropdown-visible values.

The tracker batch covers all configured dropdown fields, both address profiles, stale current/prior-cycle records, conditional groups, a second school, dates and portal carryover, exact mocked messages and repeat suppression. It also exercises the imported COMPLETE - MISSING INFORMATION alias.

The profile batch executes recovered Bright Futures/voter notification handlers against website notifications. It covers both voter rows; status/settings combinations; recipient variants; August/September cycle rollover; canonical reminder dates and adjacent days; Florida/submission/disabled gates; and repeated sweeps. MAIL-004 remains partial for custom reminder-date wording.

Cumulative regression: **60 executable Node suites plus 24 JavaScript/CommonJS syntax checks passed — 84/84**. Historical suites were rerun after the tracker changes. There were **no successful Build 72 browser runs**; the prior environment blocker remains, and no workaround of that restriction was attempted.

## Remaining work

`Phase4-Build72-Remaining-Acceptance.csv` lists all **120** outstanding requirements with their current evidence and limitations.

| Acceptance stage | Remaining |
|---|---:|
| 4.11 — audit / reconciliation and related end-to-end cases | 56 |
| 4.12 — permissions and related integration checks | 22 |
| 4.2 — profile / Bright Futures | 18 |
| 4.8 — family tasks | 7 |
| 4.9 — staff tasks | 6 |
| 4.7 — college tracker end-to-end cases | 4 |
| 4.3 — SAT/ACT | 3 |
| 4.5 — Common App end-to-end cases | 2 |
| 4.6 — UC submission end-to-end case | 1 |
| 4.10 — remaining integration case | 1 |

The next largest local group is audit/reconciliation: cross-cycle aliases, conflicting statuses, completion protection, safe reconstruction and repeated runs. Family/staff and application end-to-end interaction checks need a working browser. Authentication, durable state, concurrent user updates, real sender/delivery verification and scheduled execution require the later backend/integration phases; a local Map-based prototype does not satisfy those requirements.

## Run and package

```sh
python phase4-run.py --node-only --report Phase4-Build72-Regression.json
```

In an environment with Python Playwright and working Chromium:

```sh
CHROMIUM_EXECUTABLE=/path/to/chromium python phase4-run.py
```

The raw-source diagnostic may be run separately with `node phase4-build72-applications.probe.cjs`; its documented differences are expected. Read the design decisions before interpreting that result.

This flat ZIP includes every Build 71 package file plus the updated website, registers, source-reference fixtures, tests, reports and continuation notes. `Build72-SHA256-Manifest.json` is the current package manifest; earlier manifests/reports are historical. Keep the recovered master archive for the original materials and build history. This package is not a production deployment.
