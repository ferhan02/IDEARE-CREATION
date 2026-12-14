#!/usr/bin/env python3
"""Build a public, read-only Workers preview; never publish the PHP source or SQL dump."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "cloudflare" / "dist"
PAGES = {
    "index.php": "",
    "public/pages/about.php": "",
    "public/pages/services.php": "",
    "pages/where-we-are.php": "",
    "pages/inspiration.php": "style=preview",
    "home-configurator/build.php": "engine=native",
    "cabinet-designer/cabinet-designer.php": "",
}
PUBLIC_JSON = ("api/concepts.php", "api/portfolio.php")
EXTENSIONS = {".css", ".js", ".mjs", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif", ".svg",
              ".ico", ".woff", ".woff2", ".ttf", ".glb", ".gltf", ".bin", ".mp4", ".webm"}
PHP_RUNNER = r"""
$path = $argv[1]; $query = $argv[2];
$_SERVER['SCRIPT_FILENAME'] = $path;
$_SERVER['SCRIPT_NAME'] = '/' . substr($path, strlen(getcwd()) + 1);
$_SERVER['PHP_SELF'] = $_SERVER['SCRIPT_NAME'];
$_SERVER['REQUEST_METHOD'] = 'GET';
$_SERVER['QUERY_STRING'] = $query;
$_SERVER['HTTP_HOST'] = 'localhost';
$_SERVER['HTTPS'] = 'on';
parse_str($query, $_GET);
require $path;
"""
MAX_BYTES = 25 * 1024 * 1024

def public_asset(name):
    p = Path(name)
    return (
        (name.startswith("assets/") or name.startswith("public/uploads/materials/"))
        and p.suffix.lower() in EXTENSIONS
        and not any(part.startswith(".") or "backup" in part.lower() for part in p.parts)
    )

def render(name, query, session_dir):
    # No database import or production credentials: only existing public templates.
    env = {**os.environ, "IDEARE_P5D_ENABLED": "0", "IDEARE_P5D_REQUIREMENTS_CONFIRMED": "0"}
    proc = subprocess.run(
        ["php", "-d", "display_errors=stderr", "-d", "log_errors=1",
         "-d", "session.save_path=" + session_dir, "-r", PHP_RUNNER, str(ROOT / name), query],
        cwd=ROOT, env=env, capture_output=True, check=True, timeout=90)
    if any(marker in proc.stderr for marker in (b"PHP Warning:", b"PHP Fatal error:", b"PHP Parse error:")):
        raise RuntimeError("PHP rendering failed for " + name + ": " + proc.stderr.decode(errors="replace"))
    return proc.stdout

def put(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)

def main():
    if OUT.is_symlink():
        raise RuntimeError("Refusing to use symlink output")
    if (ROOT / "config/database.local.php").exists():
        raise RuntimeError("Use a clean checkout without local database credentials for this preview")
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
    for name in filter(public_asset, tracked):
        src = ROOT / name
        if src.is_symlink() or not src.is_file() or src.stat().st_size > MAX_BYTES:
            raise RuntimeError("Unsafe or oversized static asset: " + name)
        dst = OUT / name
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dst)
    with tempfile.TemporaryDirectory() as session_dir:
        for name, query in PAGES.items():
            html = render(name, query, session_dir)
            if b"</html>" not in html.lower() or b"<?php" in html.lower():
                raise RuntimeError("Invalid rendered HTML: " + name)
            put(OUT / "_ideare-rendered" / (name + ".html"), html)
        for name in PUBLIC_JSON:
            data = render(name, "", session_dir)
            json.loads(data)
            put(OUT / "_ideare-rendered" / (name + ".json"), data)
    files = [p for p in OUT.rglob("*") if p.is_file()]
    if len(files) > 20_000 or any(p.stat().st_size > MAX_BYTES for p in files):
        raise RuntimeError("Workers Free static asset limits exceeded")
    print(f"Built {len(files)} public preview assets; no PHP source, SQL, private uploads or credentials copied.")

if __name__ == "__main__":
    main()
