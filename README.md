# Frictionless AI — Quality Engineering Lab

**We are here to automate.**

A self-contained, reproducible quality engineering portfolio: a small demo commerce application and a Playwright + TypeScript framework covering the browser, API and selected accessibility behaviors.

This project intentionally uses an original **local demo application**, synthetic products and fictional customer data. It performs no real payments, production transactions, or outbound email. It is not connected to any employer or customer environment.

![Demo storefront with cart and checkout](docs/demo-desktop.png)

## What this demonstrates

- Maintainable page objects and typed Playwright fixtures.
- End-to-end coverage of search, cart logic, pricing, and simulated checkout.
- API contract and negative-path tests, including server-side price calculation.
- Browser tests configured for Chromium, Firefox, WebKit and a mobile emulation profile.
- Automated axe-core checks and keyboard-only checks of representative page states.
- GitHub Actions, execution reports, structured test results and failure traces.

## Run locally

Requires Node.js 22.12 or later and npm. First extract the ZIP or clone the repository, then change into the project folder.

```bash
npm ci
npx playwright install
npm run typecheck
npm test
npm run report
```

On Linux, use `npx playwright install --with-deps` if browser dependencies are missing. The Playwright configuration automatically starts the demo server at `http://127.0.0.1:4173`. Do not run the server manually at the same time as the test suite: the runner intentionally refuses to reuse an existing server.

To explore the demo separately:

```bash
npm run demo
```

Visit http://127.0.0.1:4173 and enter only fictional data.

### Targeted commands

| Command | Coverage |
|---|---|
| `npm run test:e2e` | Desktop Chromium + mobile emulation browser journeys |
| `npm run test:api` | API contracts and input validation |
| `npm run test:a11y` | Automated accessibility rules and selected keyboard checks |
| `npm run test:cross-browser` | Desktop Chromium, Firefox and WebKit |
| `npm run test:ui` | Interactive test explorer |
| `npx playwright test --grep @smoke` | Critical smoke checks across configured projects |
| `npm run report:summary` | Markdown summary from the JSON result |

The default test command includes all projects. `PLAYWRIGHT_CHROMIUM_EXECUTABLE` is an optional path to an existing Chromium executable for local constrained environments; leave it unset on ordinary installations and in CI.

## Architecture

```
tests
├── e2e/                Browser scenarios
├── api/                Direct HTTP contract tests
└── a11y/               axe + keyboard behavior
          │
          ▼
framework/fixtures/     Typed shared fixtures
framework/pages/        Semantic locators and reusable actions
          │
          ▼
demo/public/            Original responsive demo storefront
demo/server.mjs         In-memory product catalog and order API
          │
          ▼
Playwright reporters    HTML · JSON · JUnit · failure traces
.github/workflows/      CI on pushes and pull requests
```

See [test strategy and coverage](docs/test-strategy.md) and the [sample run record](docs/verified-run.md) for scope and limitations.

## CI/CD

Import the contents of the project into a GitHub repo (recommended name: `frictionless-automation`). Keep GitHub Actions enabled. The workflow installs from the lockfile, runs strict TypeScript checking, installs supported browsers, executes all test projects, and uploads reports even if a test fails.

Download `frictionless-test-reports` from a successful or failed workflow run. Reports show execution outcomes and, when available, failure screenshots and traces.

## Adapt this framework for a client

1. Obtain authorization and agree on non-production targets, test accounts, permitted actions, and deletion/cleanup rules.
2. Replace demo-specific page objects and API contracts with the client's independently written bindings.
3. Define critical user journeys, test data, and explicit quality gates.
4. Add project-level credentials through CI secrets, never commit them.
5. Agree on reporting, CI execution frequency, triage and maintenance.

The demo configuration deliberately uses a fixed local URL. It is **not** a production-targeting tool and should not be pointed at third-party sites without authorization.

## Limitations

This is a portfolio starter, not a production commerce platform or comprehensive accessibility certification. There is no live payment integration, login, persistent storage, security assessment, performance testing, physical device farm, or real screen reader validation. Mobile coverage is browser emulation. The axe scan checks automated rules for selected states; manual accessibility coverage is still necessary. The project uses synthetic test data, not client case studies.

An open-source or commercial license can be selected by the project owner before redistribution; no explicit license grant is included in this starter.
