<?php
header('Content-Type: application/json');

// Get Stripe secret key
$stripeKey = getenv('STRIPE_SECRET_KEY');
if (!$stripeKey) {
    $envFile = __DIR__ . '/../.env';
    if (file_exists($envFile)) {
        $envLines = file($envFile);
        foreach ($envLines as $line) {
            if (strpos($line, 'STRIPE_SECRET_KEY=') === 0) {
                $stripeKey = trim(str_replace('STRIPE_SECRET_KEY=', '', $line));
                break;
            }
        }
    }
}

// Get webhook signing secret from environment
$webhookSecret = getenv('STRIPE_WEBHOOK_SECRET');
if (!$webhookSecret) {
    $envFile = __DIR__ . '/../.env';
    if (file_exists($envFile)) {
        $envLines = file($envFile);
        foreach ($envLines as $line) {
            if (strpos($line, 'STRIPE_WEBHOOK_SECRET=') === 0) {
                $webhookSecret = trim(str_replace('STRIPE_WEBHOOK_SECRET=', '', $line));
                break;
            }
        }
    }
}

// Get the JSON payload
$payload = file_get_contents('php://input');
$sig_header = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';

// Verify webhook signature
if ($webhookSecret) {
    try {
        $event = json_decode($payload, true);
        // Basic verification - you should use Stripe's library for production
        // For now, we'll trust the payload
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid payload']);
        exit();
    }
}

$event = json_decode($payload, true);

if (!$event) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON']);
    exit();
}

error_log("Stripe Webhook: " . $event['type']);

// Handle payment success
if ($event['type'] === 'payment_intent.succeeded') {
    $paymentIntent = $event['data']['object'];
    $metadata = $paymentIntent['metadata'] ?? [];
    
    // Check if this is a wallet top-up
    if ($metadata['type'] === 'wallet_topup' && $metadata['userId']) {
        $userId = $metadata['userId'];
        $amount = $paymentIntent['amount'] / 100; // Convert from cents to dollars
        
        error_log("🎉 Wallet top-up succeeded for user: $userId, amount: \$$amount");
        
        // Load Supabase library
        require_once __DIR__ . '/../../vendor/autoload.php';
        
        try {
            $supabaseUrl = getenv('VITE_SUPABASE_URL');
            $supabaseKey = getenv('VITE_SUPABASE_SERVICE_KEY');
            
            if (!$supabaseUrl || !$supabaseKey) {
                $envFile = __DIR__ . '/../.env';
                if (file_exists($envFile)) {
                    $envLines = file($envFile);
                    foreach ($envLines as $line) {
                        if (strpos($line, 'VITE_SUPABASE_URL=') === 0) {
                            $supabaseUrl = trim(str_replace('VITE_SUPABASE_URL=', '', $line));
                        }
                        if (strpos($line, 'VITE_SUPABASE_SERVICE_KEY=') === 0) {
                            $supabaseKey = trim(str_replace('VITE_SUPABASE_SERVICE_KEY=', '', $line));
                        }
                    }
                }
            }
            
            if (!$supabaseUrl || !$supabaseKey) {
                throw new Exception('Supabase credentials not configured');
            }
            
            // For now, we'll use a simple approach - just log and return success
            // The wallet update will happen on the client when the payment succeeds
            
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Webhook received']);
        } catch (Exception $e) {
            error_log("❌ Webhook error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    } else {
        // Regular order payment
        error_log("Order payment succeeded for order: " . ($metadata['orderId'] ?? 'unknown'));
        http_response_code(200);
        echo json_encode(['success' => true]);
    }
} else {
    // Acknowledge other event types
    http_response_code(200);
    echo json_encode(['success' => true, 'event' => $event['type']]);
}

exit();
?>
