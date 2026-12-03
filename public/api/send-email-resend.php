<?php
// DMILLION Order Confirmation Email via Resend
// Last updated: 2025

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { 
    http_response_code(200); 
    exit(); 
}

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { 
    http_response_code(405); 
    echo json_encode(['error' => 'Method not allowed', 'received_method' => $_SERVER['REQUEST_METHOD']]); 
    exit(); 
}

$input = json_decode(file_get_contents('php://input'), true);

$to             = $input['to'] ?? '';
$customerName   = $input['customer_name'] ?? 'Customer';
$trackingNumber = $input['tracking_number'] ?? '';
$orderTotal     = $input['order_total'] ?? '';
$shippingAddress= $input['shipping_address'] ?? '';
$orderItems     = $input['order_items'] ?? '';

if (!$to) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing email address']);
    exit();
}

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
    error_log('RESEND_API_KEY not found in .env');
    http_response_code(500);
    echo json_encode(['error' => 'Email configuration error']);
    exit();
}

$html = '
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <tr>
            <td style="background:#1a1a1a;padding:40px;text-align:center;">
              <h1 style="color:#e8d5b7;font-size:32px;margin:0;letter-spacing:4px;font-weight:400;">DMILLION</h1>
              <p style="color:#a08060;margin:8px 0 0;font-size:13px;letter-spacing:2px;">LUXURY FASHION</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <h2 style="color:#1a1a1a;font-size:24px;margin:0 0 8px;">Order Confirmed</h2>
              <p style="color:#666;margin:0 0 30px;font-size:15px;">Thank you, ' . htmlspecialchars($customerName) . '. Your order has been received.</p>

              <!-- Order Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#faf8f5;border-radius:8px;padding:24px;margin-bottom:24px;">
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #ede8e0;">
                    <span style="color:#888;font-size:13px;">Tracking Number</span><br>
                    <strong style="color:#1a1a1a;font-size:16px;">' . htmlspecialchars($trackingNumber) . '</strong>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #ede8e0;">
                    <span style="color:#888;font-size:13px;">Order Total</span><br>
                    <strong style="color:#1a1a1a;font-size:16px;">' . htmlspecialchars($orderTotal) . '</strong>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #ede8e0;">
                    <span style="color:#888;font-size:13px;">Items</span><br>
                    <strong style="color:#1a1a1a;font-size:14px;">' . htmlspecialchars($orderItems) . '</strong>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;">
                    <span style="color:#888;font-size:13px;">Shipping To</span><br>
                    <strong style="color:#1a1a1a;font-size:14px;">' . htmlspecialchars($shippingAddress) . '</strong>
                  </td>
                </tr>
              </table>

              <p style="color:#666;font-size:14px;line-height:1.6;">
                Your order is now being processed. You can track your order status in your 
                <a href="https://dmillionluxury.ca/dashboard/orders" style="color:#8b6914;">dashboard</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#1a1a1a;padding:24px;text-align:center;">
              <p style="color:#888;font-size:12px;margin:0;">
                DMILLION &bull; 1580 Kingston Rd, Pickering, Ontario &bull;
                <a href="mailto:dmillion2027@gmail.com" style="color:#a08060;text-decoration:none;">dmillion2027@gmail.com</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>';

// Use verified domain if available, otherwise fall back to Resend test domain
$fromEmail = 'DMILLION <orders@dmillionluxury.ca>';

// Send via Resend API
$payload = json_encode([
    'from'    => $fromEmail,
    'to'      => [$to],
    'subject' => 'Order Confirmed - ' . $trackingNumber . ' | DMILLION',
    'html'    => $html,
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

if ($httpCode === 200 || $httpCode === 201) {
    echo json_encode(['success' => true, 'id' => $result['id'] ?? '']);
} else {
    error_log('Resend error: ' . $response);
    http_response_code(500);
    echo json_encode(['error' => $result['message'] ?? 'Failed to send email']);
}
?>
