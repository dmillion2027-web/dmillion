<?php
// Enable CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

// Get request body
$input = json_decode(file_get_contents('php://input'), true);

$to = $input['to'] ?? '';
$customer_name = $input['customer_name'] ?? '';
$tracking_number = $input['tracking_number'] ?? '';
$new_status = $input['new_status'] ?? '';
$order_total = $input['order_total'] ?? '';

error_log("📧 Order status email: to=$to, tracking=$tracking_number, status=$new_status");

// Validate email
if (!$to || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid email address']);
    exit();
}

try {
    // Load Gmail credentials from environment
    $gmailUser = getenv('GMAIL_USER');
    $gmailPassword = getenv('GMAIL_APP_PASSWORD');
    
    // Try .env file if not in environment
    if (!$gmailUser || !$gmailPassword) {
        $envFile = __DIR__ . '/../.env';
        if (file_exists($envFile)) {
            $envLines = file($envFile);
            foreach ($envLines as $line) {
                $line = trim($line);
                if (strpos($line, 'GMAIL_USER=') === 0) {
                    $gmailUser = trim(str_replace('GMAIL_USER=', '', $line));
                }
                if (strpos($line, 'GMAIL_APP_PASSWORD=') === 0) {
                    $gmailPassword = trim(str_replace('GMAIL_APP_PASSWORD=', '', $line));
                }
            }
        }
    }
    
    if (!$gmailUser || !$gmailPassword) {
        error_log("❌ Gmail credentials missing!");
        http_response_code(500);
        echo json_encode(['error' => 'Email service not configured']);
        exit();
    }
    
    // Map status to friendly message
    $statusMessages = [
        'processing' => 'Your order is being processed',
        'shipped' => 'Your order has been shipped!',
        'delivered' => 'Your order has been delivered',
        'cancelled' => 'Your order has been cancelled',
    ];
    
    $statusMessage = $statusMessages[$new_status] ?? "Your order status is: $new_status";
    
    // Create HTML email content
    $htmlContent = "
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a1a1a; color: #e8d5b7; padding: 20px; text-align: center; }
            .content { padding: 20px; border: 1px solid #ddd; }
            .status-badge { background-color: #e8d5b7; color: #1a1a1a; padding: 10px 20px; border-radius: 5px; display: inline-block; font-weight: bold; }
            .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1>Order Update</h1>
            </div>
            <div class='content'>
                <p>Hi <strong>$customer_name</strong>,</p>
                
                <div style='margin: 20px 0;'>
                    <p>$statusMessage</p>
                    <div class='status-badge'>Status: " . strtoupper($new_status) . "</div>
                </div>
                
                <h3>Order Details</h3>
                <p><strong>Tracking Number:</strong> $tracking_number</p>
                <p><strong>Order Total:</strong> $order_total</p>
                <p><a href='https://dmillionluxury.ca/track-order'>View full order details</a></p>
                
                <p>Thank you for shopping with DMILLION!</p>
                <p>Luxury. Class. DMILLION.</p>
            </div>
            <div class='footer'>
                <p>&copy; DMILLION. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    ";
    
    // Email headers
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-type: text/html; charset=UTF-8\r\n";
    $headers .= "From: DMILLION <$gmailUser>\r\n";
    $headers .= "Reply-To: support@dmillion.com\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
    
    // Send email
    $subject = "Order Update - DMILLION #$tracking_number";
    $success = mail($to, $subject, $htmlContent, $headers);
    
    if ($success) {
        error_log("✅ Order status email sent to $to");
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Email sent successfully']);
    } else {
        error_log("❌ Failed to send email to $to");
        http_response_code(500);
        echo json_encode(['error' => 'Failed to send email']);
    }
    
} catch (Exception $e) {
    error_log("❌ Email error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
