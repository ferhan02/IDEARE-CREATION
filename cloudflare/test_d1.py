"""Validate migration SQL with SQLite without contacting the production database."""
from pathlib import Path
import sqlite3
root = Path(__file__).resolve().parent
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
for p in sorted((root / "migrations").glob("*.sql")):
    db.executescript(p.read_text(encoding="utf-8"))
tables = {r[0] for r in db.execute("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%'")}
assert len(tables) == 39, tables
assert 'ideare_usage_counters' in tables
assert 'ideare_enquiry_status' in tables
assert 'ideare_retention_jobs' in tables
assert not db.execute("PRAGMA foreign_key_check").fetchall()
assert db.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
public = {"cabinet_categories","cabinet_templates","colors","dgtango","door_styles","finishes","handles","topmix"}
for table in sorted(tables):
    count = db.execute('SELECT COUNT(*) FROM "' + table + '"').fetchone()[0]
    if table in public:
        assert count > 0, table
        print(table, count)
    else:
        assert count == 0, table
assert db.execute("SELECT COUNT(*) FROM cabinet_templates").fetchone()[0] >= 100
print("39 tables; catalogue seeds only; integrity and foreign key checks passed.")

# Catalogue index regression checks on the actual seeded SQLite database.
# The material API should use the ordered active-product index and avoid a
# full sort before LIMIT 48. Supplier filtering should use the NOCASE index.
for table in ("topmix", "dgtango"):
    material_sql = (
        f"SELECT id,product_code,product_name,image_path AS image,category,series FROM {table} "
        "WHERE is_active=1 AND (product_code LIKE ? OR product_name LIKE ?) "
        "ORDER BY product_name LIMIT 48"
    )
    plan = [r[3] for r in db.execute("EXPLAIN QUERY PLAN " + material_sql, ("%%", "%%"))]
    assert any(f"{table}_active_name_code" in detail for detail in plan), plan
    assert not any("TEMP B-TREE FOR ORDER BY" in detail for detail in plan), plan
    rows = db.execute(material_sql, ("%%", "%%")).fetchall()
    assert len(rows) == min(48, db.execute(f"SELECT COUNT(*) FROM {table} WHERE is_active=1").fetchone()[0])
    assert [r[2] for r in rows] == sorted(r[2] for r in rows)
    print(table, "material query plan:", plan)

hpl_base = " UNION ALL ".join(
    f"SELECT id,'{table}' source_table,supplier,brand,product_code,product_name,finish_code,category,series,image_path FROM {table} WHERE is_active=1"
    for table in ("topmix", "dgtango")
)
supplier_sql = f"SELECT COUNT(*) n FROM ({hpl_base}) catalogue WHERE supplier = ? COLLATE NOCASE"
plan = [r[3] for r in db.execute("EXPLAIN QUERY PLAN " + supplier_sql, ("Topmix",))]
for table in ("topmix", "dgtango"):
    assert any("SEARCH" in detail and f"{table}_active_supplier_nocase" in detail for detail in plan), plan
assert db.execute(supplier_sql, ("Topmix",)).fetchone() == db.execute(supplier_sql, ("TOPMIX",)).fetchone()
print("HPL supplier query plan:", plan)

# Enquiry status metadata is independent of customer design status.
db.execute("INSERT INTO ideare_enquiry_status(kind,reference,disposition,legal_hold,closed_at,source_version,version,updated_by) VALUES ('home','synthetic','open',0,NULL,'v1',1,'staff@example.invalid')")
try:
    db.execute("UPDATE ideare_enquiry_status SET disposition='unsuccessful' WHERE reference='synthetic'")
except sqlite3.IntegrityError:
    pass
else:
    raise AssertionError("Unsuccessful records require an explicit closure date")
db.execute("UPDATE ideare_enquiry_status SET disposition='unsuccessful',closed_at='2026-01-01',legal_hold=1 WHERE reference='synthetic'")
assert db.execute("SELECT COUNT(*) FROM ideare_enquiry_status WHERE disposition='unsuccessful' AND legal_hold=0").fetchone()[0] == 0
db.rollback()
print("Enquiry classification constraints passed.")
