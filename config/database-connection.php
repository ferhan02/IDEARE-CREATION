<?php
declare(strict_types=1);
/** Shared connection settings; no credentials are sent to HTTP clients. */
function ideare_database_settings(): array {
    $defaults = ['host'=>'localhost','port'=>3306,'database'=>'ideare_db','user'=>'root','password'=>''];
    $path = __DIR__.'/database.local.php';
    if (!is_file($path)) return $defaults;
    $settings = require $path;
    if (!is_array($settings)) throw new RuntimeException('Invalid local settings.');
    return array_replace($defaults, array_intersect_key($settings, $defaults));
}
function ideare_database_connect(array $settings, bool $nativePrepares = false): PDO {
    if (!class_exists('PDO') || !in_array('mysql', PDO::getAvailableDrivers(), true)) {
        throw new RuntimeException('pdo_mysql is not enabled.', 1001);
    }
    $host = $settings['host'] ?? null;
    $port = filter_var($settings['port'] ?? null, FILTER_VALIDATE_INT, ['options'=>['min_range'=>1,'max_range'=>65535]]);
    $database = $settings['database'] ?? null;
    $user = $settings['user'] ?? null;
    $password = $settings['password'] ?? null;
    if (!is_string($host) || !preg_match('/^[A-Za-z0-9_.:-]+$/D', $host) || $port === false ||
        !is_string($database) || !preg_match('/^[A-Za-z0-9_]+$/D', $database) ||
        !is_string($user) || $user === '' || !is_string($password)) {
        throw new RuntimeException('Invalid database settings.');
    }
    $options = [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT=>3];
    if ($nativePrepares) $options[PDO::ATTR_EMULATE_PREPARES] = false;
    return new PDO("mysql:host={$host};port={$port};dbname={$database};charset=utf8mb4", $user, $password, $options);
}
function ideare_database_error(Throwable $error): array {
    $code = $error instanceof PDOException ? (int)($error->errorInfo[1] ?? $error->getCode()) : (int)$error->getCode();
    if ($code === 1001) return ['driver_missing','PHP MySQL driver (pdo_mysql) is unavailable.'];
    if ($code === 1049) return ['database_missing','IDEARE database not found. Check that ideare_db exists.'];
    if (in_array($code,[1044,1045,1698],true)) return ['access_denied','Database access denied. Check the database username and password.'];
    if (in_array($code,[2002,2003,2005,2006,2013,2055],true)) return ['connection_failed','Cannot reach MySQL. Check that MySQL is running and the configured host and port are correct.'];
    if ($error instanceof PDOException) return ['database_error','Database connection or query failed. Check the server configuration.'];
    return ['configuration_error','Database connection settings are invalid or unreadable.'];
}
function ideare_open_database(bool $nativePrepares = false): ?PDO {
    try {
        $pdo = ideare_database_connect(ideare_database_settings(), $nativePrepares);
        $GLOBALS['ideare_db_last_error'] = null;
        return $pdo;
    } catch (Throwable $error) {
        $GLOBALS['ideare_db_last_error'] = ideare_database_error($error);
        error_log('IDEARE database: '.$GLOBALS['ideare_db_last_error'][0]);
        return null;
    }
}
function ideare_database_public_message(): string {
    return $GLOBALS['ideare_db_last_error'][1] ?? 'Database unavailable. Check MySQL and the IDEARE database settings.';
}
