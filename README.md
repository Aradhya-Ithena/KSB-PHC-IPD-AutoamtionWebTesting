# KSB IPD PHC UAT Automation

Playwright automation suite for the KSB Production History Card and
Traceability application. The suite performs read-only UAT validations in
Chromium and does not create, modify, delete, upload, or submit application data.

## Test Strategy

| Area | Coverage |
| --- | --- |
| Authentication | Login, signed-in profile, and logout |
| Dashboard | Stage cards, dashboard charts, date presets, custom ranges, and navigation |
| Reports and certificates | Filtering, report fetching, print, and checklist availability |
| MRP and QA | Dashboard cards, date controls, searches, and QA Report loading |
| Master data | Checkpoints, templates, mappings, pumps, stages, and product categories |
| Sales and uploads | Sales Order search and read-only OOH sample/upload controls |
| Access and display | Roles, Users, filters, theme, sidebar, and full-width display |

Each `test(...)` block represents one independently runnable test case. The suite
contains 45 test cases organized into six clearly named specification files.
All test specifications are stored directly under `tests/`; the directory does
not contain nested feature folders.

## Project Structure

```text
.
├── tests/
│   ├── access.spec.mjs
│   ├── application-shell.spec.mjs
│   ├── dashboard.spec.mjs
│   ├── master-data.spec.mjs
│   ├── reports.spec.mjs
│   └── sales-and-uploads.spec.mjs
├── support/
│   └── ui-helpers.mjs
├── artifacts/
│   ├── playwright-report/
│   └── test-results/
├── package.json
├── playwright.config.mjs
└── .env
```

| Specification file | Test areas |
| --- | --- |
| `tests/access.spec.mjs` | Profile, Roles, Users, filters, and logout |
| `tests/application-shell.spec.mjs` | Theme, display, sidebar, reload, and shell behavior |
| `tests/dashboard.spec.mjs` | Production dashboard, stage cards, charts, and date ranges |
| `tests/master-data.spec.mjs` | Checkpoints, templates, mappings, pumps, stages, and categories |
| `tests/reports.spec.mjs` | Reports, certificates, MRP, and QA Report |
| `tests/sales-and-uploads.spec.mjs` | Sales Orders and OOH upload controls |

## Prerequisites

- Node.js 20 LTS or newer
- Access to the UAT environment
- Valid UAT account credentials
- Network access to the configured UAT host

## Configuration

Create or update `.env` in the project root:

```dotenv
UAT_BASE_URL=https://your-uat-host.example
UAT_EMAIL=your-uat-username
UAT_PASSWORD=your-uat-password
UAT_SMOKE_SO=9976091529-100-1
UAT_ALLOW_MUTATIONS=0
```

Never commit `.env` or credentials. `UAT_SMOKE_SO` identifies the seeded Sales
Order used by report, MRP, and certificate checks.

## Installation

```powershell
npm install
npx playwright install chromium
```

## Running the Suite

```powershell
# Full suite
npm test

# Explicit read-only suite
npm run test:read-only

# Run a single specification file
npx playwright test tests/dashboard.spec.mjs

# Run one specification file with a test-name filter
npx playwright test tests/reports.spec.mjs --grep "Certificate"

# Open the latest HTML report
npm run report
```

Run one test with Playwright's grep option:

```powershell
npx playwright test --grep "Dashboard date presets"
```

Use headed mode for local debugging:

```powershell
npx playwright test --headed
```

## Execution Artifacts

Generated reports and failure evidence are stored under `artifacts/`:

- `artifacts/playwright-report/`: HTML report
- `artifacts/test-results/`: traces, screenshots, videos, and failure context

Playwright retains traces, screenshots, and videos only for failed tests.

## Read-Only Boundaries

The suite must not:

- Upload workbooks
- Submit or save certificates
- Add, edit, activate, deactivate, or delete users
- Change roles or application configuration
- Create or update business records

Upload inputs and mutation controls are validated only for visibility or
file-type constraints. Assertions for known UAT defects are intentional
regression checks and remain failures until the application behavior changes.
