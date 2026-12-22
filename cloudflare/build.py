
#!/usr/bin/env python3
"""Build a public, read-only Workers preview; never publish the PHP source or SQL dump."""
import json
import re
from urllib.parse import quote
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from catalogue_snapshot import generate as generate_catalogue_snapshot

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "cloudflare" / "dist"
PAGES = {
    "index.php": "",
    "public/pages/about.php": "",
    "public/pages/services.php": "",
    "pages/where-we-are.php": "",
    "pages/privacy.php": "",
    "pages/inspiration.php": "style=preview",
    "home-configurator/build.php": "engine=native",
    "cabinet-designer/cabinet-designer.php": "",
    "hpl-catalogue.php": "",
    "stone-catalogue.php": "",
    "material-catalogue.php": "",
    "pages/projects.php": "",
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
        cwd=ROOT, env=env, capture_output=True, check=True, timeout=90
    )
    if any(marker in proc.stderr for marker in (b"PHP Warning:", b"PHP Fatal error:", b"PHP Parse error:")):
        raise RuntimeError("PHP rendering failed for " + name + ": " + proc.stderr.decode(errors="replace"))
    return proc.stdout


def put(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def page_markers(name, html):
    def replace_one(pattern, replacement):
        nonlocal html
        html, count = re.subn(pattern, replacement, html, flags=re.S)
        if count != 1:
            raise RuntimeError("Missing or ambiguous dynamic region: " + name)

    if name in ("hpl-catalogue.php", "stone-catalogue.php"):
        replace_one(rb'(<span class="catalogue-summary-number">).*?(</span>)', rb'\1__IDEARE_TOTAL__\2')
        replace_one(rb'(<div class="supplier-summary">).*?(</div>)', rb'\1__IDEARE_SUMMARY__\2')
        replace_one(rb'(<section class="catalogue-browser">\s*<div class="site-wrap">).*?(</div>\s*</section>\s*</main>)', rb'\1__IDEARE_BROWSER__\2')
    elif name == "material-catalogue.php":
        replace_one(rb'(<span>Topmix \+ DGtango</span>\s*<b>).*?(</b>)', rb'\1__IDEARE_HPL_COUNT__\2')
        replace_one(rb'(<span>Sintered \+ Quartz</span>\s*<b>).*?(</b>)', rb'\1__IDEARE_STONE_COUNT__\2')
    elif name == "pages/projects.php":
        replace_one(rb'<p>Explore our curated portfolio on the homepage\.</p>', b'__IDEARE_PROJECTS__')

    return html


def inspiration_manifest(tracked):
    result = {}
    allowed = set(tracked)

    for name in sorted(allowed):
        p = Path(name)

        if len(p.parts) != 5 or p.parts[:3] != ("assets", "images", "inspiration") or not p.parts[3].isdigit():
            continue

        entry = result.setdefault(p.parts[3], {"photos": [], "metadata": {}})

        if p.suffix.lower() in {".jpg", ".jpeg", ".webp", ".png", ".avif"} and public_asset(name):
            entry["photos"].append({
                "src": "/" + "/".join(quote(part) for part in p.parts),
                "label": p.stem.replace("_", " ").replace("-", " ")
            })
        elif p.name == "details.json":
            src = ROOT / p

            if not src.is_symlink() and src.is_file() and src.stat().st_size < 16384:
                obj = json.loads(src.read_text(encoding="utf-8"))

                if isinstance(obj, dict):
                    entry["metadata"] = {
                        k: obj[k]
                        for k in ("finishes", "features", "note")
                        if k in obj
                    }

    for entry in result.values():
        entry["photos"].sort(
            key=lambda p: (
                not p["src"].lower().rsplit("/", 1)[-1].startswith("cover."),
                p["src"].lower()
            )
        )

    return result


def main():
    if OUT.is_symlink():
        raise RuntimeError("Refusing to use symlink output")

    if (ROOT / "config/database.local.php").exists():
        raise RuntimeError("Use a clean checkout without local database credentials for this preview")

    if OUT.exists():
        shutil.rmtree(OUT)

    OUT.mkdir()

    tracked = subprocess.check_output(
        ["git", "ls-files", "-z"],
        cwd=ROOT
    ).decode().split("\0")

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

            put(
                OUT / "_ideare-rendered" / (name + ".html"),
                page_markers(name, html)
            )

        for name in PUBLIC_JSON:
            data = render(name, "", session_dir)
            json.loads(data)
            put(OUT / "_ideare-rendered" / (name + ".json"), data)

    put(
        OUT / "_ideare-rendered/inspiration-assets.json",
        json.dumps(
            inspiration_manifest(tracked),
            ensure_ascii=False
        ).encode("utf-8")
    )

    generate_catalogue_snapshot()

    # Cloudflare consumes this as static response metadata, not a public page.
    put(
        OUT / "_headers",
        (
            "/assets/*\n"
            "  X-Content-Type-Options: nosniff\n"
            "  Referrer-Policy: no-referrer\n"
            "  X-Robots-Tag: noindex, nofollow\n"
            "  X-IDEARE-Delivery: static\n"
            "\n"
            "/public/uploads/materials/*\n"
            "  X-Content-Type-Options: nosniff\n"
            "  Referrer-Policy: no-referrer\n"
            "  X-Robots-Tag: noindex, nofollow\n"
            "  X-IDEARE-Delivery: static\n"
            "\n"
            # Allow the IDEARE favicon to appear in Google Search.
            "https://idearecd.com/assets/images/ideare-favicon.png\n"
            "  ! X-Robots-Tag\n"
            "\n"
            "https://www.idearecd.com/assets/images/ideare-favicon.png\n"
            "  ! X-Robots-Tag\n"
        ).encode("utf-8")
    )

    files = [p for p in OUT.rglob("*") if p.is_file()]

    if len(files) > 20_000 or any(p.stat().st_size > MAX_BYTES for p in files):
        raise RuntimeError("Workers Free static asset limits exceeded")

    print(f"Built {len(files)} public preview assets; no PHP source, SQL, private uploads or credentials copied.")


if __name__ == "__main__":
    main()
