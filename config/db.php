<?php
require_once __DIR__.'/database-connection.php';
function db(): ?PDO {
    return ideare_open_database();
}
