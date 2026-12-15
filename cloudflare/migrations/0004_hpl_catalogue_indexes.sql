-- Target the HPL material API's ORDER BY product_name LIMIT 48
-- and case-insensitive supplier filtering on the combined HPL catalogue.
-- Partial indexes omit inactive products (including legacy header rows).
-- Apply once using D1 migrations; do not execute on the request path.
CREATE INDEX IF NOT EXISTS topmix_active_name_code ON topmix(product_name, product_code) WHERE is_active = 1;
CREATE INDEX IF NOT EXISTS dgtango_active_name_code ON dgtango(product_name, product_code) WHERE is_active = 1;
CREATE INDEX IF NOT EXISTS topmix_active_supplier_nocase ON topmix(supplier COLLATE NOCASE) WHERE is_active = 1;
CREATE INDEX IF NOT EXISTS dgtango_active_supplier_nocase ON dgtango(supplier COLLATE NOCASE) WHERE is_active = 1;
