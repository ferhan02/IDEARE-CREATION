<?php
declare(strict_types=1);
require_once __DIR__.'/database-connection.php';
function customer_db(): ?PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    return $pdo = ideare_open_database(true);
}
