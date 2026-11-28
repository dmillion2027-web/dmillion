<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    echo json_encode(['success' => true]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$to = $input['to'] ?? '';
$customer_name = $input['customer_name'] ?? 'Customer';
$tracking_number = $input['tracking_number'] ?? '';
$order_total = $input['order_total'] ?? '';
$shipping_address = $input['shipping_address'] ?? '';
$order_items = $input['order_items'] ?? '';
$contact_email = $input['contact_email'] ?? 'dmillion2027@gmail.com';

if (!$to || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Order created']);
    exit;
}

// Load Mailgun credentials
$mailgunApiKey = getenv('MAILGUN_API_KEY');
$mailgunDomain = getenv('MAILGUN_DOMAIN');

if (!$mailgunApiKey || !$mailgunDomain) {
    $envFile = __DIR__ . '/../.env';
    if (file_exists($envFile)) {
        $envContent = file_get_contents($envFile);
        if (preg_match('/MAILGUN_API_KEY\s*=\s*([^\n\r]+)/', $envContent, $matches)) {
            $mailgunApiKey = trim($matches[1]);
        }
        if (preg_match('/MAILGUN_DOMAIN\s*=\s*([^\n\r]+)/', $envContent, $matches)) {
            $mailgunDomain = trim($matches[1]);
        }
    }
}

if (!$mailgunApiKey || !$mailgunDomain) {
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Order created - email not configured']);
    exit;
}

$subject = "Order Confirmation - DMILLION #" . trim($tracking_number);

$htmlContent = '<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
body{font-family:Arial,sans-serif;color:#333;background:#f9f9f9;margin:0;padding:0}
.container{max-width:600px;margin:20px auto;background:white;border-radius:8px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.1)}
.header{background:#1a1a1a;color:#e8d5b7;padding:40px 20px;text-align:center}
.header h1{margin:0;font-size:32px}
.content{padding:40px 20px}
.tracking{background:#f5f5f5;padding:20px;margin:20px 0;border-radius:8px;border-left:4px solid #e8d5b7}
.tracking h3{margin:0 0 15px 0;color:#1a1a1a}
.tracking-code{font-size:28px;font-weight:bold;color:#e8d5b7;font-family:monospace}
.details{margin:30px 0}
.detail-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee}
.footer{background:#f9f9f9;padding:20px;text-align:center;color:#999;font-size:12px;border-top:1px solid #eee}
</style>
</head>
<body>
<div class="container">
<div class="header">
<h1>✓ Order Confirmed</h1>
<p>Thank you for shopping with DMILLION</p>
</div>
<div class="content">
<p>Hi <strong>' . htmlspecialchars($customer_name) . '</strong>,</p>
<p>Your order has been confirmed and is being prepared for shipment.</p>
<div class="tracking">
<h3>Tracking Number</h3>
<div class="tracking-code">' . htmlspecialchars($tracking_number) . '</div>
<p><a href="https://dmillionluxury.ca/track-order">Track your order →</a></p>
</div>
<div class="details">
<h3>Order Details</h3>
<div class="detail-row">
<span>Items:</span>
<span><strong>' . htmlspecialchars($order_items) . '</strong></span>
</div>
<div class="detail-row">
<span>Total:</span>
<span><strong>' . htmlspecialchars($order_total) . '</strong></span>
</div>
<div class="detail-row">
<span>Shipping To:</span>
<span>' . htmlspecialchars($shipping_address) . '</span>
</div>
</div>
<p>Have questions? Contact us at <a href="mailto:' . htmlspecialchars($contact_email) . '">' . htmlspecialchars($contact_email) . '</a></p>
<p style="margin-top:30px;padding-top:20px;border-top:1px solid #eee;font-weight:bold">Luxury. Class. DMILLION.</p>
</div>
<div class="footer">
<p>&copy; ' . date('Y') . ' DMILLION. All rights reserved.</p>
</div>
</div>
</body>
</html>';

// Send via Mailgun API
$ch = curl_init();

curl_setopt($ch, CURLOPT_URL, 'https://api.mailgun.net/v3/' . $mailgunDomain . '/messages');
curl_setopt($ch, CURLOPT_HTTPAUTH, CURLAUTH_BASIC);
curl_setopt($ch, CURLOPT_USERPWD, 'api:' . $mailgunApiKey);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
curl_setopt($ch, CURLOPT_POSTFIELDS, array(
    'from' => 'DMILLION <dmillion2027@gmail.com>',
    'to' => $to,
    'subject' => $subject,
    'html' => $htmlContent
));

$result = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($httpCode == 200) {
    http_response_code(200);
    echo json_encode([
        'success' => true, 
        'message' => 'Order confirmation email sent via Mailgun',
        'debug' => json_decode($result, true)
    ]);
} else {
    http_response_code(200);
    echo json_encode([
        'success' => true, 
        'message' => 'Order created - email failed',
        'debug' => [
            'http_code' => $httpCode,
            'response' => json_decode($result, true),
            'curl_error' => $curlError
        ]
    ]);
}

exit;
?>
