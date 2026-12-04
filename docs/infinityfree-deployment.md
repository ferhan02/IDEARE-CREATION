# IDEARE InfinityFree deployment recovery

## Diagnosis (4 December 2026)

Workflow run #4 was a dry run (`dry-run: true`), not a real upload. The FTP action reported that `/htdocs/.ftp-deploy-sync-state.json` did not exist and planned about 1.02 GB of transfers. Its green check did not mean that the files were published.

## 1. Confirm the correct hosting directory and back up first

In the InfinityFree client area, open your hosting account and the domain ideare-preview.site.je. Check its document root. Open File Manager and inspect `htdocs` and `htdocs/IDEARE CREATION`. Locate the existing `index.php`, `config`, `assets`, `includes`, `public`, `private`, and `uploads` directories. If the public site URL ends in `/IDEARE%20CREATION/`, the nested directory may be the site directory. If the site is intended to be at the bare domain and its document root is `/htdocs/`, use `/htdocs/`. Other domains can have a separate `<domain>/htdocs/` folder.

Download a backup of the existing website (including hidden files) with FileZilla and export the existing database from phpMyAdmin. Do not delete either directory, any uploads, or any deployment state file. Do not import the bundled local SQL over an existing database.

## 2. Prepare the server-only DB configuration

The repository's current `config/db.php` and `config/databases.php` are wrappers around `config/database-connection.php`. They expect `config/database.local.php`; without it they default to XAMPP localhost settings. If moving to another folder, copy the appropriate existing server-only configuration and any required private/runtime files from the existing website to the selected folder after backing up. Preserve their access protections. If the existing hosting credentials are inside an older `db.php` or `databases.php`, migrate them to the new local settings file *before* deployment overwrites those wrappers.

Using InfinityFree File Manager, create `config/database.local.php` in the confirmed target (create `config` if needed), only if a correct file does not already exist. Use the values from the MySQL Databases control panel (not the FTP password unless it actually matches the DB password). Example format, with placeholders to replace privately:

```php
<?php
return [
    'host' => 'YOUR_INFINITYFREE_MYSQL_HOST',
    'port' => 3306,
    'database' => 'YOUR_FULL_DATABASE_NAME',
    'user' => 'YOUR_MYSQL_USERNAME',
    'password' => 'YOUR_MYSQL_PASSWORD',
];
```

Do not commit this file. `.gitignore` already excludes it, and the new workflow also excludes it explicitly. The preflight checks that it exists and is non-empty, not that its credentials are correct. The deployed `.htaccess` rules protect the config directory. Check that visiting `/config/database.local.php` returns a forbidden/not-found response without any credential content.

## 3. Install the patch and deploy

Extract the ZIP into the local IDEARE repository root. Replace `.github/workflows/deploy.yml`, keep the new `.github/scripts/prepare-preview.py`, and commit and push both files plus this guide. In GitHub Actions choose **Deploy IDEARE to InfinityFree > Run workflow**, branch **main**. Set `target_dir` to the confirmed folder, with leading and trailing slashes. Leave **Simulate only** unchecked. A checked box is a test run and uploads nothing. This workflow remains manual, so each push does not automatically upload.

Existing GitHub secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` remain unchanged. Do not paste secret values into the workflow or commit them.

The first actual transfer can be substantial. The workflow stages tracked application files only and uses encrypted FTPS. It does not wipe htdocs. It uses a new state file `.ideare-preview-deploy-state.json` in the chosen target to track managed files. Subsequent deployments can delete obsolete *managed application files*, not arbitrary untracked server content. Existing private/ and uploads/ directories and server-only database settings are not deployed. Public material catalogue assets in `public/uploads/materials/` are included because they are tracked application assets.

## 4. Verify

Check Actions > latest run > **Verify uploaded files and publish commit marker**. A successful real upload checks key remote PHP/CSS/JS files by SHA-256 and writes `ideare-deploy-version.txt` with the commit SHA. In File Manager refresh and look for this marker directly in the chosen folder, then compare it with the latest GitHub commit. Open the corresponding site URL with `/ideare-deploy-version.txt?check=1` appended (if the site is in a nested directory, include it in the URL). A mismatch or missing marker means the browser may be serving a different document root, or the run did not verify. The marker is not a check of database or browser functionality.

On the actual website use a private/incognito tab or Ctrl+F5. On iOS open a private tab. Check homepage, About, Portfolio, Services, both configurators, and database-backed material catalogues. If a database feature fails, verify server-only credentials and database schema before changing anything else.

## 5. Known hosting limitation

InfinityFree's per-file limits are 1 MB for HTML/PHP/JS, 10 kB for .htaccess and 10 MB for most other files. Two current GLB models exceed the 10 MB limit: Audi RS6 Avant (13,290,276 bytes) and Nissan GT-R R35 (22,504,916 bytes). They are excluded from hosting for now, not deleted from GitHub or localhost. The existing 3D editor renders simple placeholder cars if a model cannot load. Optimize the GLBs below the limit in a separate change before removing these explicit exclusions. Any other oversized staged file stops deployment rather than being silently dropped. See https://forum.infinityfree.com/t/file-size-and-upload-limits/49308 .

Do not delete your original website folder or extra assets until the verified new site, database features, and any old customer uploads have been checked and backed up. The file manager is the live server filesystem, not a Git checkout. Commit/push alone cannot update it.
