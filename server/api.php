<?php
/**
 * Research Before the New Year: shared leaderboard and visitor counter.
 * https://github.com/utkukose/research-before-the-new-year
 *
 * Installation: upload this single file to a web space with PHP 7.2 or later.
 * It creates a "data" folder next to itself on the first request. It uses no
 * database and stores no IP addresses. Open the address of this file in a
 * browser to see whether it works.
 *
 * To delete a score, open the game with #admin at the end of its address and
 * enter the "admin" value from data/config.php.
 */
declare(strict_types=1);
error_reporting(0);
ini_set('display_errors', '0');

const ORIGINS = ['https://utkukose.github.io', 'https://www.utkukose.com', 'https://utkukose.com']; // pages that may use this file
const GAME = 'https://utkukose.github.io/research-before-the-new-year/';
const DIR = __DIR__ . '/data';
const GUARD = "<?php exit; ?>\n"; // shows nothing if someone opens a data file in a browser
const KEEP = 2000;                // largest number of stored scores
const MINAGE = 100;               // least number of seconds between opening the game and sending a score
const DAILY = ['v' => 60000, 'p' => 60000, 's' => 3000, 'd' => 300]; // limits for all visitors together
const RANKS = ['legend', 'balance', 'research', 'party', 'late'];
const COUNTRIES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW';

header_remove('X-Powered-By');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-LiteSpeed-Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
header('Vary: Origin');
$method = (string) ($_SERVER['REQUEST_METHOD'] ?? '');
$origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
$known = in_array($origin, ORIGINS, true);
if ($known) { header('Access-Control-Allow-Origin: ' . $origin); header('Access-Control-Allow-Headers: Content-Type'); }
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'GET' && $method !== 'POST') fail('method', 405);
if ($method === 'POST' && !$known) fail('origin', 403); // other sites cannot write through the browsers of their visitors

function out(array $a): void { echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); exit; }
function fail(string $e, int $code = 200): void { http_response_code($code); out(['ok' => 0, 'err' => $e]); }

// --- file storage ---
function setup(): array {
    if (!is_dir(DIR) && !@mkdir(DIR, 0755, true) && !is_dir(DIR)) fail('storage');
    $f = DIR . '/config.php';
    if (!is_file($f)) {
        $h = lock();
        if (!is_file($f)) {
            $c = ['secret' => bin2hex(random_bytes(32)), 'admin' => bin2hex(random_bytes(10))];
            @file_put_contents(DIR . '/.htaccess', "Options -Indexes\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
            @file_put_contents(DIR . '/index.html', '');
            $t = DIR . '/config.' . getmypid() . '.tmp.php';
            if (@file_put_contents($t, "<?php\n// Created automatically. The \"admin\" value is the key for deleting scores. Keep it private.\nreturn " . var_export($c, true) . ";\n") === false) fail('storage');
            @chmod($t, 0600);
            if (!@rename($t, $f)) { @unlink($t); fail('storage'); }
        }
        unlock($h);
    }
    $c = include $f;
    if (!is_array($c) || !is_string($c['secret'] ?? null) || strlen($c['secret']) < 32 || !is_string($c['admin'] ?? null) || strlen($c['admin']) < 10) fail('config', 500);
    return $c;
}
function lock() { // waits at most three seconds
    $h = @fopen(DIR . '/lock.php', 'c'); if (!$h) fail('storage');
    for ($i = 0; $i < 60; $i++) { if (flock($h, LOCK_EX | LOCK_NB)) return $h; usleep(50000); }
    fail('busy', 503);
}
function unlock($h): void { flock($h, LOCK_UN); fclose($h); }
function rd(string $n): array { $s = @file_get_contents(DIR . "/$n.php"); if ($s === false) return []; $j = json_decode(substr($s, strlen(GUARD)), true); return is_array($j) ? $j : []; }
function wr(string $n, array $d): void { $t = DIR . "/$n." . getmypid() . '.tmp.php'; if (@file_put_contents($t, GUARD . json_encode($d, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT)) === false || !@rename($t, DIR . "/$n.php")) { @unlink($t); fail('storage'); } }

// --- helpers ---
function body(): array { $s = file_get_contents('php://input', false, null, 0, 4096); $j = json_decode((string) $s, true, 4); return is_array($j) ? $j : []; }
function cc($v): string { return is_string($v) && preg_match('/^[A-Z]{2}\z/', $v) && strpos(COUNTRIES, $v) !== false ? $v : 'ZZ'; }
function who(array $cfg): string { // a one-way mark that changes every day, used only to limit excessive requests
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? ''); $b = @inet_pton($ip);
    if ($b !== false && strlen($b) === 16) $ip = bin2hex(substr($b, 0, 8)); // one IPv6 connection owns a whole /64 network
    return substr(hash_hmac('sha256', $ip . gmdate('Y-m-d'), $cfg['secret']), 0, 16);
}
function limit(array $cfg, string $what, int $max): bool { // called while the lock is held
    $d = gmdate('Y-m-d'); $r = rd('limits'); if (($r['d'] ?? '') !== $d) $r = ['d' => $d, 'n' => [], 'a' => []];
    $k = $what . who($cfg); $n = (int) ($r['n'][$k] ?? 0); $all = (int) ($r['a'][$what] ?? 0);
    if ($n >= $max || $all >= DAILY[$what] || ($n === 0 && count($r['n']) >= 40000)) return false;
    $r['n'][$k] = $n + 1; $r['a'][$what] = $all + 1; wr('limits', $r); return true;
}
function token(array $cfg): string { $p = time() . '.' . bin2hex(random_bytes(6)); return $p . '.' . substr(hash_hmac('sha256', $p, $cfg['secret']), 0, 24); }
function tokenAge(array $cfg, $t): int { // -1 if invalid
    if (!is_string($t) || !preg_match('/^(\d{9,11})\.([0-9a-f]{12})\.([0-9a-f]{24})\z/', $t, $m)) return -1;
    return hash_equals(substr(hash_hmac('sha256', $m[1] . '.' . $m[2], $cfg['secret']), 0, 24), $m[3]) ? max(0, time() - (int) $m[1]) : -1;
}
function name($v): string {
    $s = is_string($v) ? $v : ''; if (strlen($s) > 400 || !preg_match('//u', $s)) $s = '';
    $s = preg_replace('/(?![\x{200C}\x{200D}])\p{C}|[<>&"\\\\`{}\x{115F}\x{1160}\x{3164}\x{FFA0}\x{2028}\x{2029}]/u', '', $s);
    $s = trim(preg_replace('/\s+/u', ' ', (string) $s));
    preg_match('/^\X{0,16}/u', $s, $m); $s = trim($m[0] ?? '');
    if (strlen($s) > 96 || !preg_match('/[\p{L}\p{N}]/u', $s)) $s = '';
    $bad = '/https?:|www\.|\.(com|net|org)\b|fuck|sh[i1]t|b[i1]tch|n[i1]gg|h[i1]tler|nazi|porn|rape|\bam[kq]\b|orospu|\bpi[cç]\b|yarra|\bsik|puta|mierda|schei[sß]|putain|cazzo|бля|хуй|пизд/iu';
    return $s === '' || preg_match($bad, $s) ? 'Guest' : $s;
}
function stats(): array { $c = rd('counters'); return ['v' => (int) ($c['v'] ?? 0), 'p' => (int) ($c['p'] ?? 0), 'c' => (object) ($c['c'] ?? [])]; }

// --- requests ---
$cfg = setup();
$a = is_string($_GET['a'] ?? '') ? $_GET['a'] ?? '' : '?';
$post = $method === 'POST';

if ($a === '' && !$post) { // opened in a browser: a short status page
    header('Content-Type: text/html; charset=utf-8'); $q = stats(); $n = count(rd('scores')); $k = count(array_filter(array_keys((array) $q['c']), function ($x) { return $x !== 'ZZ'; }));
    echo '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Research Before the New Year</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#16352c;color:#fff4df;font:18px/1.5 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}h1{font-size:24px;margin:0 0 12px}b{color:#ffd257}a{display:inline-block;margin-top:18px;padding:12px 20px;background:#c22f3b;color:#fff;text-decoration:none}</style><div><h1>Research Before the New Year</h1><p>Skor tablosu çalışır durumda. &#10003;<br>The leaderboard is ready. &#10003;</p><p>Oyuna dönebilirsiniz.<br>You can go back to the game.</p><p><b>' . $n . '</b> skor / scores<br><b>' . $q['v'] . '</b> ziyaret / visits<br><b>' . $k . '</b> ülke / countries</p><a href="' . GAME . '">Oyunu aç / Open the game</a></div></html>'; exit;
}
if ($a === 'stats') out(['ok' => 1, 'stats' => stats(), 'tok' => token($cfg)]);

if ($a === 'visit' && $post) {
    $b = body(); $h = lock();
    if (limit($cfg, 'v', 200)) { $c = rd('counters'); $k = cc($b['c'] ?? ''); $c['v'] = ($c['v'] ?? 0) + 1; $c['u'] = ($c['u'] ?? 0) + (!empty($b['n']) ? 1 : 0); $c['c'][$k] = ($c['c'][$k] ?? 0) + 1; if (empty($c['since'])) $c['since'] = gmdate('Y-m-d'); wr('counters', $c); }
    unlock($h); out(['ok' => 1, 'stats' => stats(), 'tok' => token($cfg)]);
}
if ($a === 'play' && $post) {
    $h = lock(); if (limit($cfg, 'p', 300)) { $c = rd('counters'); $c['p'] = ($c['p'] ?? 0) + 1; wr('counters', $c); }
    unlock($h); out(['ok' => 1, 'tok' => token($cfg)]);
}
if ($a === 'top') {
    $f = $_GET['f'] ?? 'all'; if (!in_array($f, ['all', '0', '1', '2'], true)) $f = 'all'; $r = array_values(array_filter(rd('scores'), function ($q) use ($f) { return $f === 'all' || (string) $q['f'] === $f; }));
    out(['ok' => 1, 'top' => array_map(function ($q) { return ['id' => $q['id'], 'n' => $q['n'], 'c' => $q['c'], 's' => $q['s'], 'k' => $q['k'], 'f' => $q['f'], 'b' => $q['b'], 'l' => $q['l']]; }, array_slice($r, 0, 50))]);
}
if ($a === 'score' && $post) {
    $b = body(); $age = tokenAge($cfg, $b['tok'] ?? null); if ($age < MINAGE || $age > 864000) fail('token');
    $int = function (string $k, int $lo, int $hi) use ($b): int { $v = $b[$k] ?? null; if (!is_int($v) && !is_float($v)) fail('data'); $v = (int) $v; if ($v < $lo || $v > $hi) fail('data'); return $v; };
    $s = $int('s', 1, 45000); $f = $int('f', 0, 2); $z = $int('b', 0, 1); $t = $int('t', 0, 5); $g = $int('g', 0, 12); $ar = $int('a', 1200, 1440); $k = in_array($b['k'] ?? '', RANKS, true) ? $b['k'] : fail('data');
    $l = is_string($b['l'] ?? null) && preg_match('/^[fmx][0-9a-z]{12}-\d{3}-\d{2,3}\z/', $b['l']) ? $b['l'] : '';
    if ($s > ($t * 1400 + $g * 350 + 11300 + ($z ? 5500 : 0)) * [1, 1.3, 1.7][$f] * 1.06) fail('data'); // a score that these tasks and guests cannot reach
    $h = lock(); if (!limit($cfg, 's', 60)) { unlock($h); fail('limit', 429); }
    $used = rd('used'); $sig = substr($b['tok'], -24); if (isset($used[$sig])) { unlock($h); fail('token'); }
    $now = time(); $used = array_filter($used, function ($q) use ($now) { return $q > $now - 900000; }); $used[$sig] = $now; wr('used', $used);
    $S = rd('scores'); $n = name($b['n'] ?? ''); $c = cc($b['c'] ?? ''); $id = 0; foreach ($S as $q) $id = max($id, $q['id']); $id++;
    foreach ($S as $i => $q) if ($n !== 'Guest' && $q['n'] === $n && $q['c'] === $c && $q['f'] === $f) { if ($q['s'] >= $s) { $s0 = $q['s']; $id = $q['id']; $s = 0; } else unset($S[$i]); } // the best score of the same player stays
    if ($s) { $S[] = ['id' => $id, 'n' => $n, 'c' => $c, 's' => $s, 'k' => $k, 'f' => $f, 'b' => $z, 't' => $t, 'g' => $g, 'a' => $ar, 'l' => $l, 'd' => $now]; $S = array_values($S); usort($S, function ($x, $y) { return $y['s'] <=> $x['s'] ?: $x['d'] <=> $y['d']; }); $S = array_slice($S, 0, KEEP); wr('scores', $S); } else $s = $s0;
    unlock($h); $rank = 1; foreach ($S as $q) if ($q['s'] > $s) $rank++;
    out(['ok' => 1, 'rank' => $rank, 'id' => $id, 'n' => $n, 'tok' => token($cfg)]);
}
if ($a === 'del' && $post) {
    $b = body(); $h = lock(); if (!limit($cfg, 'd', 30)) { unlock($h); fail('limit', 429); }
    if (!is_string($b['key'] ?? null) || !hash_equals((string) $cfg['admin'], $b['key'])) { unlock($h); fail('key', 403); }
    $id = (int) ($b['id'] ?? 0); wr('scores', array_values(array_filter(rd('scores'), function ($q) use ($id) { return $q['id'] !== $id; }))); unlock($h); out(['ok' => 1]);
}
fail('unknown', 404);
