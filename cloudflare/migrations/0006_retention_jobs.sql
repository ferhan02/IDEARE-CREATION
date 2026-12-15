-- Durable record of approved, single-record cleanup. No automatic triggers or scheduled deletes.
CREATE TABLE ideare_retention_jobs (
  job_id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('cabinet','home')),
  reference TEXT NOT NULL,
  source_version TEXT NOT NULL,
  object_keys_json TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','complete')),
  approved_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT,
  UNIQUE(kind,reference),
  CHECK((state='pending' AND completed_at IS NULL) OR (state='complete' AND completed_at IS NOT NULL))
);
-- Prevent a concurrent staff classification from recreating a deleted/queued enquiry.
CREATE TRIGGER ideare_retention_status_insert_guard BEFORE INSERT ON ideare_enquiry_status
WHEN EXISTS(SELECT 1 FROM ideare_retention_jobs j WHERE j.kind=NEW.kind AND j.reference=NEW.reference)
BEGIN SELECT RAISE(ABORT,'Enquiry is in retention cleanup'); END;
CREATE TRIGGER ideare_retention_status_update_guard BEFORE UPDATE ON ideare_enquiry_status
WHEN EXISTS(SELECT 1 FROM ideare_retention_jobs j WHERE j.kind=NEW.kind AND j.reference=NEW.reference)
BEGIN SELECT RAISE(ABORT,'Enquiry is in retention cleanup'); END;
