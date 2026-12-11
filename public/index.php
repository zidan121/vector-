<?php
declare(strict_types=1);

session_start();

define('BASE_PATH', dirname(__DIR__));
define('UPLOAD_DIR', BASE_PATH . '/storage/uploads');
define('RESULT_DIR', BASE_PATH . '/storage/results');

foreach ([UPLOAD_DIR, RESULT_DIR] as $dir) {
    if (!is_dir($dir)) {
        mkdir($dir, 0775, true);
    }
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

if ($path === '/api/process' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    require BASE_PATH . '/src/process.php';
    exit;
}

if ($path === '/api/download' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $name = basename((string)($_GET['file'] ?? ''));
    if ($name === '' || !preg_match('/^[a-f0-9]{24}\.png$/', $name)) {
        http_response_code(400);
        exit('File tidak valid.');
    }
    $file = RESULT_DIR . '/' . $name;
    if (!is_file($file)) {
        http_response_code(404);
        exit('Hasil tidak ditemukan.');
    }
    header('Content-Type: image/png');
    header('Content-Disposition: attachment; filename="neuro-vector.png"');
    header('Content-Length: ' . filesize($file));
    readfile($file);
    exit;
}

if ($path !== '/' && $path !== '/index.php') {
    http_response_code(404);
    echo 'Not found';
    exit;
}

require BASE_PATH . '/src/views/home.php';
