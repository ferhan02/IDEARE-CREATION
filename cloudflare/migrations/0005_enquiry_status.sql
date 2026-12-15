-- Staff-only enquiry classification, independent of customer-editable design status.
CREATE TABLE ideare_enquiry_status (
  kind TEXT NOT NULL CHECK(kind IN ('cabinet','home')),
  reference TEXT NOT NULL,
  disposition TEXT NOT NULL CHECK(disposition IN ('open','in_review','confirmed','unsuccessful')),
  legal_hold INTEGER NOT NULL DEFAULT 0 CHECK(legal_hold IN (0,1)),
  closed_at TEXT,
  source_version TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version >= 1),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by TEXT NOT NULL,
  PRIMARY KEY(kind,reference),
  CHECK((disposition='unsuccessful' AND closed_at IS NOT NULL) OR (disposition<>'unsuccessful' AND closed_at IS NULL))
);
CREATE INDEX ideare_enquiry_retention ON ideare_enquiry_status(disposition,legal_hold,closed_at);
