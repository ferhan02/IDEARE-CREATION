"""Validate migration SQL with SQLite without contacting the production database."""
from pathlib import Path
import sqlite3
root = Path(__file__).resolve().parent
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
for p in sorted((root / "migrations").glob("*.sql")):
    db.executescript(p.read_text(encoding="utf-8"))
tables = {r[0] for r in db.execute("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%'")}
assert len(tables) == 37, tables
assert 'ideare_usage_counters' in tables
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
print("37 tables; catalogue seeds only; integrity and foreign key checks passed.")
