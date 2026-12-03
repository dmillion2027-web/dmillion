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
$type = $input['type'] ?? 'order'; // 'order' or 'wallet_topup'
$orderId = $input['orderId'] ?? '';
$customerEmail = $input['customerEmail'] ?? '';
$customerName = $input['customerName'] ?? '';

error_log("💰 Payment Intent Request: amount=$amount, type=$type, userId=$userId");

// Validate amount
if (!$amount || $amount < 0.50) {
    http_response_code(400);
    echo json_encode(['error' => "Amount must be at least \$0.50. Received: \$$amount"]);
    exit();
}

// Get Stripe secret key - try multiple sources
$stripeKey = getenv('STRIPE_SECRET_KEY');

if (!$stripeKey) {
    // Try loading from .env file in public_html root
    $envFile = __DIR__ . '/../.env';
    if (file_exists($envFile)) {
        $envLines = file($envFile);
        foreach ($envLines as $line) {
            $line = trim($line);
            if (strpos($line, 'STRIPE_SECRET_KEY=') === 0) {
                $stripeKey = trim(str_replace('STRIPE_SECRET_KEY=', '', $line));
                error_log("✅ Found STRIPE_SECRET_KEY in .env file");
                break;
            }
        }
    }
}

if (!$stripeKey) {
    // Try loading from parent directory
    $envFile = __DIR__ . '/../../.env';
    if (file_exists($envFile)) {
        $envLines = file($envFile);
        foreach ($envLines as $line) {
            $line = trim($line);
            if (strpos($line, 'STRIPE_SECRET_KEY=') === 0) {
                $stripeKey = trim(str_replace('STRIPE_SECRET_KEY=', '', $line));
                error_log("✅ Found STRIPE_SECRET_KEY in parent .env file");
                break;
            }
        }
    }
}

if (!$stripeKey) {
    error_log("❌ STRIPE_SECRET_KEY not found in environment or .env files");
    error_log("Checked paths: " . __DIR__ . '/../.env and ' . __DIR__ . '/../../.env');
    http_response_code(500);
    echo json_encode(['error' => 'Stripe key not configured']);
    exit();
}

try {
    // Create payment intent using Stripe REST API directly (no library needed)
    $amountInCents = round($amount * 100);
    
    error_log("✅ Creating Stripe payment intent: amount=$amountInCents cents");
    
    // Prepare request data
    $postData = http_build_query([
        'amount' => $amountInCents,
        'currency' => 'usd',
        'metadata[type]' => $type,
        'metadata[userId]' => $userId,
        'metadata[orderId]' => $orderId,
        'metadata[customerEmail]' => $customerEmail,
        'metadata[customerName]' => $customerName,
        'description' => $type === 'wallet_topup' ? "Wallet Top-up - $" . $amount : "DMILLION Order #$orderId",
    ]);
    
    // Make request to Stripe API
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'https://api.stripe.com/v1/payment_intents');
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
    
    $paymentIntent = json_decode($response, true);
    
    if ($httpCode !== 200) {
        throw new Exception($paymentIntent['error']['message'] ?? 'Stripe API error');
    }
    
    error_log("✅ Payment intent created: " . $paymentIntent['id']);
    
    http_response_code(200);
    echo json_encode([
        'clientSecret' => $paymentIntent['client_secret'],
        'paymentIntentId' => $paymentIntent['id'],
    ]);
    
} catch (Exception $e) {
    error_log("❌ Payment intent error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
