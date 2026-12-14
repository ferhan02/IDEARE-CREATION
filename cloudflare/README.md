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
