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
$order_total = $input['order_total'] ?? '';
$shipping_address = $input['shipping_address'] ?? '';
$order_items = $input['order_items'] ?? '';
$contact_email = $input['contact_email'] ?? 'support@dmillion.com';

error_log("📧 Email request: to=$to, customer=$customer_name, tracking=$tracking_number");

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
    
    // Create HTML email content
    $htmlContent = "
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a1a1a; color: #e8d5b7; padding: 20px; text-align: center; }
            .content { padding: 20px; border: 1px solid #ddd; }
            .tracking { background-color: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px; }
            .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1>Order Confirmation</h1>
                <p>Thank you for your purchase!</p>
            </div>
            <div class='content'>
                <p>Hi <strong>$customer_name</strong>,</p>
                <p>Your order has been confirmed and is being processed.</p>
                
                <div class='tracking'>
                    <h3>Tracking Number</h3>
                    <p style='font-size: 24px; font-weight: bold; color: #e8d5b7;'>$tracking_number</p>
                    <p><a href='https://dmillionluxury.ca/track-order'>Track your order</a></p>
                </div>
                
                <h3>Order Details</h3>
                <p><strong>Items:</strong> $order_items</p>
                <p><strong>Total:</strong> $order_total</p>
                <p><strong>Shipping Address:</strong><br>$shipping_address</p>
                
                <p>If you have any questions, please contact us at <strong>$contact_email</strong></p>
                
                <p>Luxury. Class. DMILLION.</p>
            </div>
            <div class='footer'>
                <p>&copy; DMILLION. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    ";
    
    // Create plain text version
    $plainContent = "
    Order Confirmation
    
    Hi $customer_name,
    
    Your order has been confirmed and is being processed.
    
    Tracking Number: $tracking_number
    Track your order: https://dmillionluxury.ca/track-order
    
    Order Details:
    Items: $order_items
    Total: $order_total
    Shipping Address: $shipping_address
    
    If you have any questions, please contact us at $contact_email
    
    Luxury. Class. DMILLION.
    ";
    
    // Email headers
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-type: text/html; charset=UTF-8\r\n";
    $headers .= "From: DMILLION <$gmailUser>\r\n";
    $headers .= "Reply-To: $contact_email\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
    $headers .= "X-Priority: 3\r\n";
    
    // Send email
    $subject = "Order Confirmation - DMILLION #$tracking_number";
    $success = mail($to, $subject, $htmlContent, $headers);
    
    if ($success) {
        error_log("✅ Order confirmation email sent to $to");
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
