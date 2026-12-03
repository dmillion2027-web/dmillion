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

$amount = floatval($input['amount'] ?? 0);
$userId = $input['user_id'] ?? '';
$type = $input['type'] ?? 'order';
$returnUrl = $input['returnUrl'] ?? 'https://dmillionluxury.ca';

error_log("💳 Checkout Session Request: amount=$amount, type=$type, userId=$userId");

// Validate amount
if (!$amount || $amount < 50) { // $0.50 minimum
    http_response_code(400);
    echo json_encode(['error' => "Amount must be at least \$0.50"]);
    exit();
}

// Get Stripe secret key
$stripeKey = getenv('STRIPE_SECRET_KEY');
if (!$stripeKey) {
    $envFile = __DIR__ . '/../.env';
    if (file_exists($envFile)) {
        $envLines = file($envFile);
        foreach ($envLines as $line) {
            $line = trim($line);
            if (strpos($line, 'STRIPE_SECRET_KEY=') === 0) {
                $stripeKey = trim(str_replace('STRIPE_SECRET_KEY=', '', $line));
                break;
            }
        }
    }
}

if (!$stripeKey) {
    error_log("❌ STRIPE_SECRET_KEY not found");
    http_response_code(500);
    echo json_encode(['error' => 'Payment configuration error']);
    exit();
}

try {
    // Prepare checkout session data
    $postData = http_build_query([
        'allowed_payment_method_types[]' => 'card',
        'line_items[0][price_data][currency]' => 'usd',
        'line_items[0][price_data][unit_amount]' => $amount,
        'line_items[0][price_data][product_data][name]' => 'Wallet Top-up',
        'line_items[0][quantity]' => 1,
        'mode' => 'payment',
        'success_url' => $returnUrl . '?payment=success&amount=' . ($amount / 100) . '&user_id=' . $userId,
        'cancel_url' => $returnUrl . '?payment=cancelled',
        'metadata[type]' => $type,
        'metadata[userId]' => $userId,
        'metadata[amount]' => ($amount / 100),
    ]);

    // Create Stripe checkout session
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'https://api.stripe.com/v1/checkout/sessions');
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_HTTPAUTH, CURLAUTH_BASIC);
    curl_setopt($ch, CURLOPT_USERPWD, $stripeKey . ':');
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/x-www-form-urlencoded',
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($curlError) {
        throw new Exception("cURL Error: $curlError");
    }

    $session = json_decode($response, true);

    if ($httpCode !== 200) {
        error_log("Stripe error: " . json_encode($session));
        throw new Exception($session['error']['message'] ?? 'Stripe API error');
    }

    error_log("✅ Checkout session created: " . $session['id']);

    // After successful payment, we'll handle wallet update on the client side
    // Store payment intent metadata so webhook can process it

    http_response_code(200);
    echo json_encode([
        'url' => $session['url'],
        'sessionId' => $session['id'],
    ]);

} catch (Exception $e) {
    error_log("❌ Checkout error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
