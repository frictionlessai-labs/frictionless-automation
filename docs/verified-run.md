# Sample run records

## Public-copy verification

On 27 December 2026, the prepared public copy passed `npm run typecheck` and all **59 test executions** on Windows, including Chromium, Firefox, WebKit, mobile emulation, API and accessibility projects. The test run took approximately 25 seconds; runtime and results may differ on another machine. Generated reports and raw artifacts are not included in this repository. A GitHub-hosted CI run has not yet been verified.

## Earlier local sample

This is a recorded execution of the included demo, not a customer engagement.

**Result: 49 passed, 0 failed, 0 flaky.** Runtime: approximately 11.7 seconds on a local execution environment with 3 workers; runtime varies by machine.

| Executed project | Passed | Failed |
|---|---:|---:|
| api | 15 | 0 |
| chromium | 10 | 0 |
| firefox | 10 | 0 |
| mobile | 10 | 0 |
| accessibility | 4 | 0 |

TypeScript strict type checking passed. Desktop Chromium, mobile emulation, Firefox, the API suite and both accessibility scans plus keyboard checks were executed. The local Chromium run used an alternate installed Chromium 158 headless executable because the Playwright Chromium download was unavailable in this environment. The standard Playwright installer remains the recommended setup. WebKit is configured but its full suite was not executed successfully here due to missing host libraries. A configured total of 59 executions includes 10 pending WebKit cases. GitHub Actions is supplied but not run on a GitHub-hosted runner yet.

## Example defect discovered and fixed

During the initial axe scan, the visible button caption was "Add to cart", but its accessible name was "Add Mechanical keyboard to cart" (and similar for each product). axe reported `label-content-name-mismatch` in both the catalog and populated checkout states. The accessible name was updated to begin with the visible label: "Add to cart: Mechanical keyboard". The page objects and keyboard test were updated accordingly, and both scans passed on the rerun.

An additional initial API test issue was fixed: malformed JSON is now passed as raw bytes, not a string that the client could automatically serialize into valid JSON.

These results describe the supplied demo only, not an accessibility certification or a promise of production quality. Re-run the tests after changing the project or its dependencies.
