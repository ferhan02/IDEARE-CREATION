"""Stage only tracked public application files; validate and verify FTPS deployment."""
import ftplib
import hashlib
import io
import os
from pathlib import Path, PurePosixPath
import shutil
import ssl
import subprocess
import sys

ROOT = Path.cwd()
STAGE = Path(os.environ['IDEARE_STAGE'])
TARGET = os.environ['IDEARE_TARGET']
DRY = os.environ['IDEARE_DRY_RUN'].lower() == 'true'
# These two models exceed InfinityFree's documented 10 MB per-file limit.
# The current home-configurator-3d.js renders a simple vehicle if a GLB is missing.
OMIT_MODELS = {
    'assets/models/vehicles/2020_audi_rs6_avant.glb',
    'assets/models/vehicles/nissan_aimgain_gt_r35_type2.glb',
}
APP_DIRS = {'api', 'assets', 'cabinet-designer', 'config', 'designer',
            'home-configurator', 'includes', 'pages', 'public'}
VERIFY_FILES = ('index.php', '.htaccess', 'includes/customer/header.php',
                'includes/customer/footer.php', 'public/pages/about.php',
                'public/pages/services.php', 'public/pages/portfolio.php',
                'assets/css/homepage/service-cards-ten.css',
                'assets/js/home-configurator/home-configurator.js',
                'config/db.php', 'config/databases.php', 'config/database-connection.php')


def summary(message):
    print(message, flush=True)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(message + '\n')


def validate_target():
    parts = TARGET.split('/')
    if (not TARGET.startswith('/') or not TARGET.endswith('/') or
            any(p in ('', '.', '..') for p in parts[1:-1]) or
            'htdocs' not in parts[1:-1] or any(ord(c) < 32 for c in TARGET)):
        raise RuntimeError('Destination must be an absolute folder inside htdocs, with a trailing slash.')


def connect():
    validate_target()
    ftp = ftplib.FTP_TLS(context=ssl.create_default_context(), timeout=90)
    ftp.connect(os.environ['FTP_SERVER'], 21)
    ftp.login(os.environ['FTP_USERNAME'], os.environ['FTP_PASSWORD'])
    ftp.prot_p()
    ftp.cwd(TARGET)
    return ftp


def allowed(name):
    p = PurePosixPath(name)
    if len(p.parts) == 1:
        return name == '.htaccess' or p.suffix.lower() == '.php'
    if p.parts[0] not in APP_DIRS:
        return False
    if name.startswith('public/uploads/') and not name.startswith('public/uploads/materials/'):
        return False
    if name == 'config/database.local.php' or name in OMIT_MODELS:
        return False
    if any(part.startswith('.') and part != '.htaccess' for part in p.parts):
        return False
    if any('backup' in part.lower() for part in p.parts):
        return False
    return p.suffix.lower() not in {'.sql', '.zip', '.log', '.bak', '.backup', '.bat', '.ps1', '.cmd', '.tmp'}


def limit(name):
    p = PurePosixPath(name)
    if p.name == '.htaccess':
        return 10_000
    if p.suffix.lower() in {'.html', '.htm', '.php', '.js', '.mjs'}:
        return 1_000_000
    return 10_000_000


def prepare():
    validate_target()
    STAGE.mkdir(parents=True, exist_ok=False)
    names = subprocess.check_output(['git', 'ls-files', '-z']).decode('utf-8').split('\0')
    count = total = 0
    for name in filter(None, names):
        if not allowed(name):
            continue
        src = ROOT / name
        if src.is_symlink() or not src.is_file():
            raise RuntimeError(f'Unexpected tracked non-file: {name}')
        size = src.stat().st_size
        if size > limit(name):
            raise RuntimeError(f'InfinityFree size limit exceeded: {name} ({size} bytes). Optimize this file before deployment.')
        dst = STAGE / name
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dst)
        count += 1
        total += size
    for name in VERIFY_FILES:
        if not (STAGE / name).is_file():
            raise RuntimeError(f'Expected deployment file is missing: {name}')
    summary(f'## {"SIMULATION ONLY" if DRY else "LIVE DEPLOYMENT"}\nTarget: `{TARGET}`  \nCommit: `{os.environ["GITHUB_SHA"]}`  \nFiles staged: {count:,} ({total/1_000_000:.1f} MB)')
    summary('The two oversized Audi/Nissan GLB models are omitted on InfinityFree; simple vehicle placeholders remain available.')
    with connect() as ftp:
        # Do not read, display or overwrite any remote credentials. New connection
        # wrappers require this server-only config to prevent a broken DB after deploy.
        ftp.voidcmd('TYPE I')
        try:
            has_db = bool(ftp.size('config/database.local.php'))
        except ftplib.error_perm:
            has_db = False
        if not has_db:
            msg = 'Create config/database.local.php in the selected hosting folder using your existing InfinityFree DB settings (see docs/infinityfree-deployment.md).'
            if not DRY:
                raise RuntimeError(msg + ' Deployment stopped before uploading any application files.')
            summary('WARNING: ' + msg)
    summary('FTPS destination exists. No clean-slate deletion is enabled.')


def verify():
    with connect() as ftp:
        for name in VERIFY_FILES:
            digest = hashlib.sha256()
            ftp.retrbinary('RETR ' + name, digest.update)
            expected = hashlib.sha256((STAGE / name).read_bytes()).hexdigest()
            if digest.hexdigest() != expected:
                raise RuntimeError(f'Uploaded file differs from the selected GitHub commit: {name}')
            print('Verified:', name)
        # Written only after all representative remote files have been verified.
        marker = ('IDEARE verified deployment\ncommit=' + os.environ['GITHUB_SHA'] + '\n').encode('ascii')
        ftp.storbinary('STOR ideare-deploy-version.txt', io.BytesIO(marker))
        received = io.BytesIO()
        ftp.retrbinary('RETR ideare-deploy-version.txt', received.write)
        if received.getvalue() != marker:
            raise RuntimeError('Deployment marker verification failed.')
    summary(f'## UPLOAD VERIFIED\n{len(VERIFY_FILES)} key files match GitHub byte-for-byte. `ideare-deploy-version.txt` records the verified commit.')


if __name__ == '__main__':
    try:
        {'prepare': prepare, 'verify': verify}[sys.argv[1]]()
    except Exception as exc:
        # FTP server replies can contain host/account information; GitHub masks
        # configured secrets. Never print credential file contents.
        print(f'::error::{type(exc).__name__}: {exc}', file=sys.stderr)
        sys.exit(1)
