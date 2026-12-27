# Test strategy — demo store

## Objectives
Validate release-critical browsing, basket and simulated checkout behaviors in a deterministic local system. Demonstrate techniques transferable to a client engagement, without asserting production readiness.

| Test area | Scenarios | Evidence |
|---|---|---|
| Catalog | all products, prices, case-insensitive search, category filtering, empty results and recovery | UI assertions, direct API |
| Cart | adding products, quantity update, subtotal, removing an item, empty state, limits | UI assertions |
| Checkout | successful local simulated order, rejected invalid email, HTTP service failure and retry | UI and HTTP assertions |
| API | service health, product schema and IDs, query, missing endpoint, server-calculated totals, invalid/duplicate products, boundary quantities, malformed JSON, wrong content type | status and response assertions |
| Accessibility | axe scans of catalog and populated checkout; real keyboard skip link and add-to-cart behavior | axe JSON attachments, focus and text assertions |
| Responsive | viewport horizontal overflow and full E2E suite on a mobile emulation profile | dimension assertions and mobile project |

## Design principles
- Test independence: each UI test receives a fresh browser context. The demo server uses immutable catalog data and creates no persistent orders.
- Semantic selectors: role/name/labels rather than fragile CSS chains. Stable IDs are used for live regions and value outputs.
- Auto-waiting assertions rather than fixed sleeps.
- Explicit waits for relevant HTTP responses when validating the checkout contract.
- Real keyboard navigation for keyboard scenarios, with no click or focus injection by the tests.
- Simulated API error injection for resilience, separately from actual API contract tests.

## Release gates
Any failed automated test fails the CI job. Retries in CI are limited to one; review any flaky result rather than treating a retry as proof of stability. HTML, JUnit and JSON evidence are retained by the workflow. No public claim of WCAG conformance follows from these tests.

## Client-specific additions
Before applying the framework commercially, agree on the system under test, coverage boundaries, auth, test data management, environment guards, meaningful pass thresholds, and test ownership. Add cases for integrations, performance, security, manual accessibility and physical devices if the scope warrants them.
