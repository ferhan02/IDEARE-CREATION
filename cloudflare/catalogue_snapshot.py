"""Create public-only catalogue snapshots. Never export customers, designs or credentials."""
import argparse
import json
import os
from pathlib import Path
import sqlite3
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist" / "_ideare-rendered"
HPL = " UNION ALL ".join(
    f"SELECT id,'{t}' source_table,supplier,brand,product_code,product_name,finish_code,category,series,image_path FROM {t} WHERE is_active=1"
    for t in ("topmix", "dgtango")
)
STONE = ("SELECT id,'casero_stone_sintered' source_table,'Sintered Stone' stone_type,'Casero Stone' brand,product_code,product_name,surface_finish surface,thickness_mm thickness,slab_size_display slab_size,collection series,'Sintered Stone' category,primary_image image_path FROM casero_stone_sintered WHERE is_active=1 "
         "UNION ALL SELECT quartz_id id,'casero_stone_quartz' source_table,'Quartz Stone' stone_type,'Casero Stone' brand,sku product_code,quartz_name product_name,finish surface,available_thickness thickness,'' slab_size,series_name series,'Quartz Stone' category,image_file image_path FROM casero_stone_quartz WHERE available=1")
CABINET = {
    "categories": "SELECT id,name,slug FROM cabinet_categories WHERE is_active=1 AND slug<>'demo-cabinets' ORDER BY sort_order",
    "templates": "SELECT id,category_id,name,slug,description,default_width,default_height,default_depth,min_width,max_width,min_height,max_height,min_depth,max_depth,geometry_type,allow_custom_dimensions,base_price FROM cabinet_templates WHERE is_active=1 AND slug<>'demo-base-cabinet' ORDER BY sort_order",
    "doors": "SELECT id,name FROM door_styles WHERE is_active=1 ORDER BY sort_order",
    "handles": "SELECT id,name FROM handles WHERE is_active=1 ORDER BY sort_order",
    "finishes": "SELECT id,name FROM finishes WHERE is_active=1 ORDER BY sort_order",
}

def remote_reader():
    account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
    token = os.environ["CLOUDFLARE_API_TOKEN"]
    db = json.loads((ROOT / "wrangler.production.jsonc").read_text())["d1_databases"][0]
    assert db["database_name"] == "ideare_db"
    endpoint = f"https://api.cloudflare.com/client/v4/accounts/{account}/d1/database/{db['database_id']}/query"
    def query(sql):
        req = Request(endpoint, data=json.dumps({"sql": sql}).encode(),
                      headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
        with urlopen(req, timeout=60) as response:
            data = json.load(response)
        if not data.get("success") or len(data.get("result") or []) != 1 or not data["result"][0].get("success"):
            raise RuntimeError("Public catalogue export failed")
        result = data["result"][0]
        if result.get("meta", {}).get("rows_written", 0):
            raise RuntimeError("Unexpected write during public catalogue export")
        return result["results"]
    return query

# SQLite BINARY ordering: NULL, numeric values, then UTF-8 text.
def sort_value(value):
    if value is None:
        return (0, 0)
    if isinstance(value, (int, float)):
        return (1, value)
    return (2, str(value).encode("utf-8"))

def order_indices(products, keys):
    return sorted(range(len(products)), key=lambda i: tuple(sort_value(products[i].get(k)) for k in keys))

def generate(remote=False):
    if remote:
        query = remote_reader()
    else:
        db = sqlite3.connect(":memory:")
        db.row_factory = sqlite3.Row
        for path in sorted((ROOT / "migrations").glob("*.sql")):
            db.executescript(path.read_text(encoding="utf-8"))
        query = lambda sql: [dict(row) for row in db.execute(sql)]
    snapshots = {}
    for kind, base, fields in (("hpl", HPL, ("supplier", "category", "series")), ("stone", STONE, ("stone_type", "surface", "thickness"))):
        products = query("SELECT * FROM (" + base + ") catalogue ORDER BY source_table,id")
        expected = query("SELECT COUNT(*) n FROM (" + base + ") catalogue")[0]["n"]
        if len(products) != expected or (kind == "hpl" and expected < 900):
            raise RuntimeError("Incomplete " + kind + " catalogue snapshot")
        group = fields[0]
        counts = query("SELECT " + group + " name,COUNT(*) n FROM (" + base + ") catalogue GROUP BY " + group + " ORDER BY " + group)
        facets = [query("SELECT DISTINCT " + key + " value FROM (" + base + ") catalogue WHERE " + key + " IS NOT NULL AND " + key + " <> '' ORDER BY " + key) for key in fields]
        if sum(int(row["n"]) for row in counts) != expected:
            raise RuntimeError("Inconsistent catalogue counts")
        sorts = {"name": ["product_name", "product_code"], "code": ["product_code", "product_name"]}
        sorts.update({"supplier": ["supplier", "product_name"], "category": ["category", "series", "product_name"]} if kind == "hpl" else {"type": ["stone_type", "product_name"], "surface": ["surface", "product_name"]})
        orders = {key: order_indices(products, cols + ["source_table", "id"]) for key, cols in sorts.items()}
        orders["material_api"] = order_indices(products, ["product_name", "product_code", "source_table", "id"])
        snapshots[kind] = {"version": 1, "products": products, "counts": counts, "facets": facets, "orders": orders}
    cabinet = {key: query(sql) for key, sql in CABINET.items()}
    if len(cabinet["templates"]) < 100 or not cabinet["categories"]:
        raise RuntimeError("Incomplete cabinet catalogue")
    snapshots["cabinet"] = {"version": 1, **cabinet}
    OUT.mkdir(parents=True, exist_ok=True)
    for kind, snapshot in snapshots.items():
        raw = json.dumps(snapshot, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")
        if len(raw) > 5 * 1024 * 1024:
            raise RuntimeError("Public snapshot exceeds safe size")
        path = OUT / ("catalogue-" + kind + ".json")
        path.write_bytes(raw)
        print("Public catalogue snapshot:", kind, len(snapshot.get("products", snapshot.get("templates", []))), "rows,", len(raw), "bytes")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--remote", action="store_true")
    generate(parser.parse_args().remote)
