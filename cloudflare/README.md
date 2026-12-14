# IDEARE Cloudflare migration — preview only

Target: Cloudflare Workers + D1 + private R2 for idearecd.com. This is an additive first step, not the complete migration. The production domain must not be attached to the preview Worker. The existing PHP source and legacy FTP workflow are retained for rollback; do not run the FTP workflow for the Cloudflare migration.

## Validate
Run the GitHub Actions workflow **Validate Cloudflare migration preview** manually. It builds a sanitized static asset directory, checks routing and runs a Wrangler packaging dry run. It does not publish or require Cloudflare credentials. Locally, from the repository root with Python 3, PHP CLI, Node and npm installed:

    python3 cloudflare/build.py
    node --test cloudflare/worker.test.mjs
    npx wrangler dev --config cloudflare/wrangler.jsonc

Only tracked public assets are copied. PHP is used at build time, not by Workers. No MySQL dump, private customer upload, PHP source or credential configuration is deployed. The About, Services, Location, inspiration shell, homepage, native home-builder shell, and file-derived concept/portfolio feeds are candidates for preview. The homepage uses its existing database-unavailable fallback. The home builder may lack backend functionality. No public production cutover or customer data collection is supported.

## Required before production

1. Convert the 36-table MariaDB schema and constraints to D1 SQLite migrations. Seed only reviewed public catalogue rows; never include customer, appointment, saved design, token or private document rows from the bundled dump. Back up operational data separately and validate schema and row counts before importing it through authenticated tooling.
2. Replace MySQL-dependent inspiration, project, HPL and stone queries with bound D1 queries and preserve filters, pagination and rendering. Replace designer catalog/material APIs, including legacy endpoint compatibility.
3. Port cabinet save/load/revision validation, secure edit-token hashing, expiry/revocation, CSRF and origin checks, design relationships, and document metadata. Use atomic D1 batches where needed. Keep private PDFs in a non-public R2 bucket, served only after authorization. Preserve exact client API response contracts.
4. Port home concept submissions, validation and private storage. Keep partner integration opt-in and credentials in Worker secrets.
5. Test both configurators end-to-end, legacy links, portfolio images, materials, mobile, saved-design access, privacy and security. Verify the 3D vehicle models and static asset limits. Do not use live customer records in previews.
6. Create production D1/R2 resources in the account, configure bindings and a separate production Wrangler configuration. Use manual GitHub deployment with Wrangler. Attach idearecd.com (and optionally www) as Worker Custom Domains only after the production tests pass, then retire the old FTP workflow. Never deploy the repository root as static assets.

See Cloudflare docs: https://developers.cloudflare.com/workers/static-assets/ and https://developers.cloudflare.com/d1/best-practices/import-export-data/ and https://developers.cloudflare.com/workers/configuration/routing/custom-domains/.

## Read-only catalogue milestone
The preview configuration binds DB to ideare_db and STORAGE to ideare-storage. Only public catalogue queries use D1; R2 is configured but unused. The cabinet designer shell and catalogue endpoints are available for preview validation. CSRF handshake is a preview compatibility response, not production authorization. Save/load, PDF upload, home submission, other database-backed pages and production domain remain blocked or unmigrated. Run the existing preview validation workflow again after this commit. No remote migrations or deployment are performed by validation.

## Local-only design persistence milestone
A local-only route (requires IDEARE_LOCAL_DESIGN_TEST=1 and localhost) ports the cabinet scene snapshot save/load, contact consent, token hashing/revocation, room/item records and baseline workshop review findings. A Node SQLite integration test applies the two migrations to an in-memory database and uses synthetic contacts. Public previews and the production domain still reject writes. This is not production parity: room features, detailed components, materials, shared geometry, template-range findings, production abuse controls, PDFs and home submissions remain to be ported. D1's 2 MB row limit motivates a conservative 1.5 MB request limit. Never use the local flag with a remote database.

## Local detail records milestone
Local cabinet save now derives provisional carcass/partition/shelf/door/drawer records, room openings, material selections, template-range findings and shared-element links in the same SQLite/D1 batch. The local integration test checks replacement on revision, foreign keys and rejection of an invalid door without a new revision. These are provisional concept records, not manufacturing specifications. Production write enablement, R2 PDFs, home submission, full browser tests and D1 emulator write limits remain unverified; no live data is used.

## Local private PDF milestone
The existing upload-pdf.php route now has a local-only R2 implementation. It requires CSRF, a valid unrevoked edit token and a submitted design; caps uploads at 5 MB with a bounded multipart read; checks PDF signature; uses random private object keys and stores document metadata linked to the current revision. One attachment per revision is allowed. Integration tests use an in-memory R2 mock and SQLite, not live resources. PDF signature checking is not malware scanning. Production abuse controls, aggregate quotas, orphan cleanup/reconciliation, authorized staff retrieval, actual D1/R2 emulator tests and public enablement remain pending. Never enable the local test flag against live resources.

## Local home submissions milestone
The native home configurator submission endpoint now validates plan version, geometry, roof details, vehicles, openings, consent and contact fields with the existing response contract. Local-only writes store private JSON under home-leads/ in R2. Tests use synthetic plans and a mock bucket. Session-based throttling has not been ported; production rate limits, storage quotas, staff retrieval, real emulator and browser testing remain mandatory. No public writes or live resource changes are enabled.

## D1 public page milestone
The HPL/stone catalogue and material library now render from D1 with search, filters, pagination, existing hero/dialog/header/footer and CSS. Projects and the public inspiration feed query only published rows and use safe public local images. Existing historical gallery/inspiration and stone data were not seeded; these show the original empty states until reviewed public records are imported. The inspiration API deliberately omits private base-design links. Homepage featured database records are still not dynamically rendered; concept/portfolio file feeds remain unchanged. Validation runs against the actual built templates and local SQLite, not the production database. No production deployment or public writes are enabled.

## Usage protection milestone (local tests only)
Migration 0003 introduces a shared counter table. In explicit guarded localhost mode, submissions require a same-origin request and a synthetic client identifier plus a secret of at least 32 characters. D1 atomic reservations enforce 100 total write attempts per UTC day and five per client per ten-minute window. Client keys use HMAC rather than raw IP addresses. PDF and home uploads reserve against an 8 GB cumulative allocation before R2 writes; no automatic refund or reset. This protects only uploads through these handlers, not account-wide billing. Limits may reject legitimate shared-network users or allow daily cap exhaustion; they are initial conservative defaults. Production needs trusted ingress, edge rate limiting, expiring-counter cleanup, staff access, reconciliation and a full storage/data review. Do not enable local flags remotely; public production hostnames remain blocked. Apply 0003 remotely only after validation and before production enablement. No live D1 or R2 changes are performed by CI.

## Actual Workers runtime validation
The manual preview workflow now additionally starts Wrangler/workerd with isolated, disposable local D1 and R2 resources, applies all three migrations locally and exercises HTTP routes, real local catalogue queries, cabinet save/load/revision, PDF attachments, home submissions, private-path blocking and rate limits. The test config contains fake resource names/IDs and synthetic test values only. Never deploy wrangler.local-test.jsonc or connect it to a remote resource. No actual customer data or production credentials are used. Browser UI interaction, production ingress/authorization, staff access, data parity and production deployment are separate outstanding milestones.

## Browser smoke validation
CI now installs pinned Playwright/Chromium and tests the actual local Workers runtime at desktop and phone viewports. Checks cover core public pages, the dark theme, missing local assets, uncaught JS errors, mobile horizontal overflow, HPL search and dialog, and both 3D editors' startup and stage transitions. External CDN dependencies and software WebGL must be available; failures are reported, not suppressed. Synthetic-only screenshots are retained as CI artifacts for seven days. This is smoke coverage, not complete visual parity or browser interaction coverage. Production access, staff retrieval, historical data review, deployment and domain attachment are still outstanding.

## Case-sensitive catalogue assets
The browser run on Ubuntu 24.04 exposed legacy lowercase topmix references. Repository audit found 929 distinct material image references, all present after correcting the Topmix directory case (520 mismatches). Normalize generated image URLs and legacy public asset requests without changing D1 or duplicating files. CI now verifies all seeded HPL image paths against the built static assets. Scope cabinet navigation selectors to their current panels. Browser checks remain strict; no failure suppression.
