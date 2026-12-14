-- Counters are created on demand. No customer data or secrets.
CREATE TABLE ideare_usage_counters (
  counter_key TEXT PRIMARY KEY NOT NULL,
  counter_value INTEGER NOT NULL CHECK (counter_value >= 0),
  expires_at INTEGER
);
CREATE INDEX ideare_usage_expiry ON ideare_usage_counters(expires_at);
