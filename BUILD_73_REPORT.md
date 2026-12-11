# Build 73 — cumulative acceptance development

Build 73 continues directly from the delivered Build 72 ZIP. No production systems, Firebase projects, Sheets, Forms, Drive files or email services were changed.

| Measure | Build 72 | Build 73 |
|---|---:|---:|
| Fully verified / Passed combined | 674 | **698** |
| Requirements | 794 | 794 |
| Local functional acceptance | 84.89% | **87.91%** |
| Remaining requirements | 120 | **96** |

**24 additional requirements closed:** BRANCH-158–165 and BRANCH-167–182. The original IDs, scenarios, expected behavior and authority columns remain unchanged. This is the established local-functional acceptance metric, not production certification.

## Corrections delivered

1. Deterministic audit cleanup is restricted to the selected student. Other students’ college/exam records survive an audit against an empty expected set.
2. Audit reconstruction preserves existing ED, ED1, ED2 and REA agreement statuses. It defaults blank fields without replaying a decision-plan edit over completed or received agreements.
3. Completion-history matching compares source content. Changed notes, category or reference metadata can reactivate work; regenerated audit dates and object property order do not resurrect unchanged work. Existing history remains immutable. Legacy history without usable fingerprints remains conservatively protected.
4. Application audit reconstruction now applies audit-specific status routes. Imported legacy statuses and original audit banner fields are handled independently of edit-handler dropdown routes. Existing conditional visibility guards and the UC submitted exception remain in force.
5. RECEIVED cleanup removes the corresponding obsolete family contributions before staff restoration.
6. Closed/reopened college state is tracked independently for each student.
7. Existing Common App, UC and tracker tasks receive source wording/note corrections without resetting dates or family completion. Staff notes indicating family completion are retained. The audit screen description was updated accordingly.

## Executed verification

| New suite | Passing assertions |
|---|---:|
| Source audit switch / reconstruction / correction matrix | 79,488 |
| Student isolation and ED reconstruction regressions | 42 |
| Completion history, content changes and reopening isolation | 352 |
| **Total added assertions** | **79,882** |

The active audit matrix covers 25 source statuses at 265 workbook audit fields, excluding one disclosed source conflict: **6,624 scenarios**. It checks destination centers, task wording, notes, reference labels, missing-task repair, RECEIVED family cleanup, stale-content repair, preserved dates/completion, repeat execution and empty notification outboxes. The oracle executes the recovered audit switch with in-memory adapters; it is not a browser or a real Apps Script deployment.

The same final matrix was also executed against unmodified Build 72 modules, and failed as expected. `Phase4-Build73-Audit-Active-Before.json` preserves that diagnostic evidence. Its failure count includes missing newly introduced report fields and is not a count of separate defects. Focused Before reports preserve the other reproduced regressions.

**Cumulative regression: 63 Node test suites and 24 JavaScript/CommonJS syntax checks passed — 87/87.** Python support scripts also parsed successfully. Earlier Build 71/72 suites were rerun. No new browser tests ran; the previously established environment restriction remains, and no browser acceptance was credited.

## Explicit limits and remaining work

`Phase4-Build73-Remaining-Acceptance.csv` contains all 96 outstanding requirements.

| Stage | Remaining |
|---|---:|
| 4.11 — audit and reconciliation | 32 |
| 4.12 — permissions and related integration | 22 |
| 4.2 — profile / Bright Futures | 18 |
| 4.8 — family task center | 7 |
| 4.9 — staff task center | 6 |
| 4.7 — college tracker end-to-end | 4 |
| 4.3 — SAT/ACT | 3 |
| 4.5 — Common App end-to-end | 2 |
| 4.6 — UC end-to-end | 1 |
| 4.10 — integration | 1 |

BRANCH-166 remains partial: the generic source audit routes YES to Elena even for UC B117, whereas the original edit workflow treats that field as final submission and clears review work. The website preserves final submission; this difference is recorded, not counted as exact source parity.

The 23 terminal audit branches remain partial for cross-cycle portal aliases and legacy import behavior. This build does not certify full audit-controller side effects, conflicting portal cycle states, rendered controls, authenticated authorization, durable storage, distributed concurrency, delivery retries or production scheduling. The role selector is still a preview, and browser state is session-only; isolated backend prototypes are not an integrated authenticated backend.

The remaining work cannot honestly be represented as completed by adding more mock assertions. Browser and backend requirements require the corresponding executable integration, while remaining source conflicts and local audit cases require further development. No requirement was removed, waived or counted twice.

## Reproduction

Extract the flat ZIP, serve the directory locally or open `index.html`, and run:

```sh
python phase4-run.py --node-only --report Phase4-Build73-Regression.json
```

Read `START_HERE.md`, the acceptance register, this report and the remaining-requirements CSV before continuing. Historical build reports and manifests remain included; `Build73-SHA256-Manifest.json` is authoritative for the current package.
