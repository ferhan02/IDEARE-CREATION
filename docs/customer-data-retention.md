# IDEARE customer data retention policy and operating procedure

Policy periods agreed 15 December 2026. Applies to online cabinet and home configurator customer data. This document records the internal policy and a manual review procedure; it does not implement automated deletion or certify legal compliance.

## Retention schedule

| Record | Review/deletion deadline | Start of period |
| --- | --- | --- |
| Unsubmitted cabinet drafts or saved designs | 30 days | Last customer activity |
| Unsuccessful cabinet/customer enquiries | 180 days | Explicit closure as unsuccessful |
| Unsuccessful home concepts | 180 days | Explicit closure as unsuccessful |
| Associated PDFs and design revisions | Same as parent record | Parent record's applicable retention period |
| Confirmed or active projects | Business and applicable legal requirements | According to project-specific obligations |

Do not use age alone to infer unsuccessful status. Active discussions, confirmed projects, legal holds, disputes and records needed for statutory obligations must be excluded from routine deletion and reviewed for continuing necessity. Keep only necessary data. Local browser storage and exports/backups need separate review and appropriate expiry.

## Responsibilities and manual review

Management assigns an authorized staff member to maintain a restricted retention register (record reference, last activity, closure date, disposition, project/hold status, review date and deletion outcome; avoid duplicating contact information). Review weekly initially. Mark unsuccessful only after a staff member determines the enquiry is closed; confirm any project linkage. Record the applicable deadline and remove eligible data promptly after checks. Resolve uncertain records with management rather than treating them as unsuccessful.

Production storage: D1 ideare_db holds designs, revisions, edit tokens, customer-related records and document metadata; R2 ideare-storage holds private PDFs and home-leads/<reference>.json. Keep the R2 public development URL disabled and no public custom domain. Restrict access to authorized staff. Do not add a blanket R2 object-expiration rule.

### Non-destructive initial D1 inventory

Run in the D1 console. This returns counts, not names or contact details:

```sql
SELECT status, COUNT(*) AS total
FROM designs
GROUP BY status;
```

Potential abandoned drafts for review (not a deletion list):

```sql
SELECT COUNT(*) AS draft_review_candidates
FROM designs AS d
WHERE d.status IN ('draft','saved')
  AND d.submitted_at IS NULL
  AND d.project_id IS NULL
  AND d.created_by_staff_id IS NULL
  AND d.approved_at IS NULL
  AND d.approved_by_customer = 0
  AND datetime(d.updated_at) <= datetime('now','-30 days')
  AND NOT EXISTS (SELECT 1 FROM inspiration_designs AS i WHERE i.base_design_id = d.id);
```

Check the retention register for active enquiries, linked customers, holds and actual last activity before any deletion. Do not run DELETE based solely on these queries.

### Coordinated removal requirements (not implemented)

Before deleting a record, confirm classification, permissions, dependencies and exact IDs/object keys. Prevent concurrent edits, revoke edit access, inventory dependent revisions/documents and any shared customer/project references. Use a durable deletion queue or equivalent retryable operation to remove the relevant private R2 objects and D1 data, verify both, reconcile failures, and record the outcome without storing personal details unnecessarily. Never delete a shared customer record without checking every remaining legitimate dependency. Include exports/backups in the retention process; prevent restored expired records from reappearing. Do not reset cumulative storage reservations without a separate audited reconciliation process.

The current D1 designs.status enum is draft/saved/submitted/quoted, not a reliable closed-lost or converted status. Home leads currently have a private R2 object with received_at but no reliable project disposition. The current staff dashboard is read-only. Until a secure status/closure/hold mechanism and deletion implementation are tested, use a restricted manual register and review; do not enable automatic expiration. A safe cleanup implementation requires dependency checks, retry/reconciliation, auditability and synthetic tests before any production deletes.

## Privacy notice and release checklist

Before public customer writes, provide a clear customer-facing notice in Bahasa Malaysia and English in both configurators, with a link before consent/save/submit. Verify the legal business identity and privacy contact, data categories and sources, processing purposes, recipient categories (including relevant service providers), required/optional fields and consequences of withholding them, access/correction and choice procedures, relevant overseas processing disclosures, and the above retention periods. Review the notice and operational process with management and obtain appropriate compliance advice where necessary. Do not claim that a consent checkbox alone establishes PDPA compliance.

References: Malaysia Personal Data Protection Act 2010 (Act 709), sections 7 and 10; https://www.pdp.gov.my/en/principles-of-personal-data-protection/ and https://www.pdp.gov.my/en/faq/.

Public customer writes remain disabled. This policy commit does not alter application behavior, database contents, R2 objects or deployment settings.


## Maintenance cleanup implementation (staged, not activated)

Migration 0006 adds a durable queue. cloudflare/retention-cleanup.mjs contains single-record preview, approval/queue and retry functions. The module is wired to the restricted staff maintenance route `/staff/retention/maintenance`. It remains disabled by default; no cron trigger or automated deletion is enabled. Do not enable the maintenance flag on the live Worker simply to try this feature.

Before activation: run the combined CI suite and synthetic D1/R2 runtime tests, apply migrations through the approved process, verify the authenticated maintenance-only invocation and explicit approval controls, and establish a maintenance window with customer writes disabled, all outstanding uploads drained and other D1/R2 writers paused. Check the restricted retention register, legal holds, related enquiries and any off-platform project linkage. Retention periods are measured from last draft update or explicit unsuccessful closure, not creation date alone. A reviewed preview is revalidated before the atomic D1 transaction. Unknown/shared PDF keys, cross-design relationships, linked customer/project records and stale classifications are excluded for manual review. On successful D1 removal, the queue retains the exact R2 keys; retry the same job after a storage failure, verify object absence, and record completion. The cumulative R2 allocation counter is deliberately not refunded. Review backups, exports and the audit-reference retention period separately. No live customer data was modified by this change.


### Operator activation and shutdown (after review and passing tests)

- Normal production deployments must set IDEARE_RETENTION_MAINTENANCE=0. No retention operator identities are preassigned. Management must authorize specific staff and configure IDEARE_RETENTION_OPERATORS with their exact Access email addresses (comma-separated); being authorized to view ordinary staff pages does not grant maintenance authority.
- Schedule a maintenance window. Disable public customer writes and verify the security configuration reports disabled on both production hosts. Ensure prior Worker deployments cannot serve writes, drain outstanding saves/uploads, and pause other database/storage writers. Set IDEARE_RETENTION_MAINTENANCE=1 only after these checks. The code rejects customer submissions and ordinary status edits in maintenance mode.
- Open the retention review and restricted maintenance page. Preview the exact cabinet database ID or home reference, verify off-platform linkage, holds and other legitimate retention needs, and type the specified DELETE confirmation. D1 removal is irreversible through this interface; a durable queue is created for private objects.
- Inspect the resulting job, type FINISH confirmation to verify and complete R2 removal, and retry only the same pending job after a failure. Resolve all pending jobs and any untracked objects before restoring submissions. Never delete files outside the approved job inventory.
- Disable maintenance, verify the route rejects access, and only then restore customer submissions through the approved production configuration. Retain the minimum necessary audit metadata according to a separately approved audit retention period. No production deletion, configuration change or test has been performed by this commit.
