<?php
header('Content-Type: application/json');

// Get Resend API key from .env
$resendKey = '';
$envFile = __DIR__ . '/../../.env';

if (file_exists($envFile)) {
    foreach (file($envFile) as $line) {
        $line = trim($line);
        if (strpos($line, 'RESEND_API_KEY=') === 0) {
            $resendKey = trim(str_replace('RESEND_API_KEY=', '', $line));
            break;
        }
    }
}

if (!$resendKey) {
    echo json_encode(['error' => 'RESEND_API_KEY not found in .env', 'env_path' => $envFile, 'exists' => file_exists($envFile)]);
    exit();
}

// Test Resend API
$payload = json_encode([
    'from' => 'DMILLION <orders@dmillionluxury.ca>',
    'to' => ['dmillion2027@gmail.com'],
    'subject' => 'Test Email from DMILLION',
    'html' => '<p>This is a test email to verify Resend integration works.</p>',
]);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://api.resend.com/emails');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $resendKey,
    'Content-Type: application/json',
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$result = json_decode($response, true);

echo json_encode([
    'http_code' => $httpCode,
    'response' => $result,
    'api_key_present' => !empty($resendKey),
    'api_key_format' => substr($resendKey, 0, 6) . '...' . substr($resendKey, -4)
]);
?>
