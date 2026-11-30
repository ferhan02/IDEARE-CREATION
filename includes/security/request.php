<?php
declare(strict_types=1);
/** Do not trust client-supplied forwarded headers. Configure HTTPS at the web server. */
function ideare_same_origin(array $server): bool {
    if (in_array(strtolower((string)($server['HTTP_SEC_FETCH_SITE'] ?? '')), ['cross-site','same-site'], true)) return false;
    $origin = $server['HTTP_ORIGIN'] ?? '';
    if ($origin === '') return true; // Non-browser requests must still satisfy endpoint authentication.
    if (!is_string($origin) || !is_string($server['HTTP_HOST'] ?? null)) return false;
    $scheme = !empty($server['HTTPS']) && strtolower((string)$server['HTTPS']) !== 'off' ? 'https' : 'http';
    $a = parse_url($origin); $b = parse_url($scheme.'://'.$server['HTTP_HOST']);
    if (!is_array($a) || !is_array($b) || !isset($a['scheme'],$a['host'],$b['host'])) return false;
    foreach (['user','pass','path','query','fragment'] as $key) if (isset($a[$key]) || isset($b[$key])) return false;
    return strtolower($a['scheme']) === $scheme && strtolower($a['host']) === strtolower($b['host'])
        && ($a['port'] ?? ($scheme === 'https' ? 443 : 80)) === ($b['port'] ?? ($scheme === 'https' ? 443 : 80));
}
function ideare_json_content_type(array $server): bool {
    return strtolower(trim(explode(';', (string)($server['CONTENT_TYPE'] ?? ''), 2)[0])) === 'application/json';
}
function ideare_secure_token(mixed $expected, mixed $actual): bool {
    return is_string($expected) && is_string($actual) && strlen($expected) === 64 && ctype_xdigit($expected)
        && strlen($actual) === 64 && hash_equals($expected, $actual);
}
function ideare_list(mixed $value, int $max, int $min=0): bool {
    return is_array($value) && array_is_list($value) && count($value) >= $min && count($value) <= $max;
}
