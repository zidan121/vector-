<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function respond(int $status, array $payload): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    respond(400, ['ok' => false, 'message' => 'Silakan pilih foto yang valid.']);
}

$maxBytes = 10 * 1024 * 1024;
$file = $_FILES['image'];
if ($file['size'] > $maxBytes) {
    respond(413, ['ok' => false, 'message' => 'Ukuran foto maksimal 10 MB.']);
}

$mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
$allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
if (!isset($allowed[$mime])) {
    respond(415, ['ok' => false, 'message' => 'Format yang didukung: JPG, PNG, WEBP.']);
}

$style = trim((string)($_POST['style'] ?? 'vector'));
$background = trim((string)($_POST['background'] ?? 'transparent'));
$size = trim((string)($_POST['size'] ?? '2048'));
$validStyles = ['vector', 'semi-realistic', '3d', 'anime', 'sticker'];
if (!in_array($style, $validStyles, true) || !in_array($background, ['transparent', 'original'], true) || !in_array($size, ['1024', '2048', '4096'], true)) {
    respond(422, ['ok' => false, 'message' => 'Pengaturan tidak valid.']);
}

$uploadId = bin2hex(random_bytes(12));
$extension = $allowed[$mime];
$stored = UPLOAD_DIR . '/' . $uploadId . '.' . $extension;
if (!move_uploaded_file($file['tmp_name'], $stored)) {
    respond(500, ['ok' => false, 'message' => 'Gagal menyimpan foto sementara.']);
}

// Provider integration is intentionally explicit: never label the original upload as an AI result.
$endpoint = getenv('AI_IMAGE_ENDPOINT') ?: '';
$apiKey = getenv('AI_IMAGE_API_KEY') ?: '';
if ($endpoint === '' || $apiKey === '') {
    @unlink($stored);
    respond(503, [
        'ok' => false,
        'code' => 'AI_PROVIDER_NOT_CONFIGURED',
        'message' => 'Mesin AI belum dikonfigurasi. Upload dan pengaturan sudah diterima, tetapi hasil kartun belum dapat dibuat. Tambahkan endpoint dan API key provider di konfigurasi server.'
    ]);
}

@unlink($stored);
respond(501, [
    'ok' => false,
    'code' => 'AI_ADAPTER_PENDING',
    'message' => 'Provider terdeteksi, tetapi adapter API belum diimplementasikan. Tidak ada gambar palsu yang akan ditampilkan sebagai hasil AI.'
]);
