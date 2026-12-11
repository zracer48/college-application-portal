# Build 71 — Phase 4 acceptance development

Continued directly from `APlus_Phase4_Testing_70_FLAT(1).zip`. No live website, Firebase, Google Sheet, Form, Drive file, authentication service or email provider was changed or contacted by the tests.

## Acceptance result

| Measure | Build 70 | Build 71 |
|---|---:|---:|
| Fully verified / Passed combined | 468 | 506 |
| Total requirements | 794 | 794 |
| Full acceptance | 58.94% | 63.73% |
| Remaining partial requirements | 326 | 288 |

38 entries, MAIL-015 through MAIL-052, advanced. These requirements explicitly specify **mocked delivery**. Their verification does not imply real email delivery, authenticated access, durable storage or browser acceptance. All IDs, original scenarios and expected behavior remain unchanged.

23 audit entries (BRANCH-135 through BRANCH-157) gained extensive direct evidence but remain partial. Browser execution, imported-state UI behavior and portal cross-cycle label alias cleanup remain uncertified.

## Defects corrected

1. **DEF-071-01 — stale terminal audit tasks.** The safe cleanup classifier omitted several terminal statuses for Common App/UC and omitted YES: READY TO SUBMIT for college trackers. It now recognizes the original audit switch's complete terminal list for explicitly present fields. Cleanup remains scoped to the current student and tracker; missing fields and unknown IDs are not treated as instructions to delete. This changes corrective audit behavior, not the separate edit-trigger routing rules.
2. **DEF-071-02 — duplicate parent recipient precedence.** Common App and UC deduplicated addresses case-insensitively but replaced the first address with the later parent spelling. The notification map now retains the first eligible trimmed family address, matching the original parent-email helper. Existing global family deduplication, staff routing and unchanged/notes-only suppression remain in place.

## Actual verification

| Added suite | Coverage | Passed assertions |
|---|---|---:|
| `phase4-build71-audit.test.cjs` | 265 workbook audit rows × 24 terminal/blank values = 6,360 scenarios; four task centers, unrelated college preservation, repeated cleanup, silent outbox | 57,240 |
| `phase4-build71-mail.test.cjs` | 3,304 Common App/UC status/address scenarios; actual recovered edit handlers, original label builders and mocked MailApp helpers | 13,000 |
| `phase4-build71-integration.test.cjs` | 24 composed cleanup/reconstruction batches; 12 preservation guards for absent state, other students, passive values and unknown IDs | 252 |
| **New assertions** | | **70,492** |

Cumulative regression: **57 executable Node test suites and 21 JavaScript/CommonJS syntax checks passed (78/78)**. Python test files also compiled successfully. The runner now executes the previously syntax-only `accounts-tests.js`, checks the isolated backend modules, supports `--node-only`, and includes all browser scripts in full mode.

Before correction, the new audit matrix recorded 24,584 failed assertions, and the new mail matrix recorded 492 failed assertions. Those are assertion counts, not separate defects. Both complete matrices passed after correction; before/after JSON evidence is included.

The mail oracle executes the recovered handlers with synthetic spreadsheet data and mocked task I/O, locking and MailApp. Only mail-call coverage instrumentation is added to the retained source logic. Expected labels come from the original workbook and original label functions, not the website's own label implementation. Address fixtures cover distinct recipients, surrounding whitespace, case-insensitive duplicate parents, and absent/invalid addresses. The inherited design deliberately suppresses unchanged/notes-only notifications and deduplicates across the whole family; those reliability decisions are not claims of verbatim Apps Script behavior in every edge case.

## Browser limitation

**No Build 71 browser assertions passed or were credited.** The system Chromium executable was missing. An official Debian Chromium binary could report its version, but launch failed because this execution environment disallowed its process socket. The cloud browser could not access the local HTTP server, and its policy prevented further control. Browser-dependent acceptance entries remain open.

`browser-build71-acceptance.py` is a prepared HTTP/browser suite, Python-syntax checked but not executed successfully. It must pass in a browser-capable environment before its assertions can be credited. Historical browser reports remain historical; they are not Build 71 reruns. The failed launch log and explicit blocked result are included.

## Reproduction and continuation

Use Node.js and Python 3. From this flat package:

```sh
python phase4-run.py --node-only --report Phase4-Build71-Regression.json
```

With Python Playwright and a working Chromium installed:

```sh
CHROMIUM_EXECUTABLE=/path/to/chromium python phase4-run.py
```

Full mode includes all browser scripts and may expose gaps in older test harnesses that were omitted by the earlier runner. Read each result; do not infer acceptance from process success alone.

Continue with browser validation of both fixes, portal audit aliases and conflicting cycle states, remaining application/tracker branches, and family/staff end-to-end workflows. Preserve partial status for unmet conditions. Firebase persistence/authentication, scheduled jobs, live delivery and integration with the existing portal remain later-phase work.

This ZIP is a complete cumulative flat development package, not a production release or a replacement for the recovered master archive. It retains every Build 70 package file, adds Build 71 evidence and documentation, and includes a SHA-256 manifest. Original recovered files and historical archives were not modified.
