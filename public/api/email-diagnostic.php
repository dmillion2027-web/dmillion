<?php
// ============================================
// DMILLION EMAIL DIAGNOSTIC TOOL
// ============================================
// Upload this to: public_html/api/email-diagnostic.php
// Visit: https://dmillionluxury.ca/api/email-diagnostic.php?action=test
// ============================================

header('Content-Type: text/html; charset=UTF-8');

echo '<!DOCTYPE html>
<html>
<head>
    <title>DMILLION Email Diagnostic</title>
    <style>
        body { font-family: system-ui, sans-serif; max-width: 900px; margin: 40px auto; padding: 20px; background: #f5f5f5; }
        .box { background: white; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { color: #1a1a1a; border-bottom: 3px solid #e8d5b7; padding-bottom: 10px; }
        h2 { color: #333; font-size: 18px; margin-top: 0; }
        .success { color: #22c55e; font-weight: bold; }
        .error { color: #ef4444; font-weight: bold; }
        .warning { color: #f59e0b; font-weight: bold; }
        code { background: #f1f1f1; padding: 2px 6px; border-radius: 3px; font-size: 13px; }
        pre { background: #1a1a1a; color: #22c55e; padding: 15px; border-radius: 6px; overflow-x: auto; }
        .btn { display: inline-block; padding: 12px 24px; background: #e8d5b7; color: #1a1a1a; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 10px 0 0; }
        .btn:hover { background: #d4c1a3; }
    </style>
</head>
<body>
    <h1>🔧 DMILLION Email System Diagnostic</h1>';

// ============================================
// TEST 1: Check PHP Environment
// ============================================
echo '<div class="box">
    <h2>1️⃣ PHP Environment</h2>';

$phpVersion = phpversion();
$curlEnabled = function_exists('curl_init');

echo '<p>PHP Version: <strong>' . $phpVersion . '</strong> ';
if (version_compare($phpVersion, '7.0.0', '>=')) {
    echo '<span class="success">✓ OK</span>';
} else {
    echo '<span class="error">✗ Too old</span>';
}
echo '</p>';

echo '<p>cURL Support: ';
if ($curlEnabled) {
    echo '<span class="success">✓ Enabled</span>';
} else {
    echo '<span class="error">✗ Disabled (Required for Resend)</span>';
}
echo '</p>';

echo '<p>Request Method: <strong>' . ($_SERVER['REQUEST_METHOD'] ?? 'Unknown') . '</strong></p>';
echo '<p>Script Path: <code>' . __FILE__ . '</code></p>';

echo '</div>';

// ============================================
// TEST 2: Check .env File
// ============================================
echo '<div class="box">
    <h2>2️⃣ .env Configuration</h2>';

$envPath = __DIR__ . '/../../.env';
echo '<p>Looking for: <code>' . $envPath . '</code></p>';

if (file_exists($envPath)) {
    echo '<p class="success">✓ .env file exists</p>';
    
    $resendKey = '';
    foreach (file($envPath) as $line) {
        $line = trim($line);
        if (strpos($line, 'RESEND_API_KEY=') === 0) {
            $resendKey = trim(str_replace('RESEND_API_KEY=', '', $line));
            break;
        }
    }
    
    if ($resendKey) {
        $masked = substr($resendKey, 0, 8) . '...' . substr($resendKey, -4);
        echo '<p class="success">✓ RESEND_API_KEY found: <code>' . $masked . '</code></p>';
    } else {
        echo '<p class="error">✗ RESEND_API_KEY not found in .env</p>';
    }
} else {
    echo '<p class="error">✗ .env file not found</p>';
    echo '<p class="warning">⚠ Create .env file at: <code>' . dirname(dirname(__DIR__)) . '/.env</code></p>';
    echo '<p>Add this line:</p>';
    echo '<pre>RESEND_API_KEY=re_Fh8kRbL5_7vutm3X78DT3n7TteQcQvM7Z</pre>';
}

echo '</div>';

// ============================================
// TEST 3: Check send-email-resend.php
// ============================================
echo '<div class="box">
    <h2>3️⃣ Email Endpoint</h2>';

$emailPhpPath = __DIR__ . '/send-email-resend.php';
echo '<p>Looking for: <code>' . $emailPhpPath . '</code></p>';

if (file_exists($emailPhpPath)) {
    echo '<p class="success">✓ send-email-resend.php exists</p>';
    
    $content = file_get_contents($emailPhpPath);
    
    // Check for CORS headers
    if (strpos($content, 'Access-Control-Allow-Origin') !== false) {
        echo '<p class="success">✓ CORS headers present</p>';
    } else {
        echo '<p class="error">✗ CORS headers missing (old version)</p>';
    }
    
    // Check for POST method handling
    if (strpos($content, 'REQUEST_METHOD') !== false) {
        echo '<p class="success">✓ POST method check present</p>';
    } else {
        echo '<p class="error">✗ POST method check missing</p>';
    }
    
    // Check file size (new version should be ~6-7KB)
    $fileSize = filesize($emailPhpPath);
    echo '<p>File size: ' . number_format($fileSize) . ' bytes ';
    if ($fileSize > 5000) {
        echo '<span class="success">✓ Looks complete</span>';
    } else {
        echo '<span class="warning">⚠ Seems small (might be old version)</span>';
    }
    echo '</p>';
    
} else {
    echo '<p class="error">✗ send-email-resend.php not found</p>';
}

echo '</div>';

// ============================================
// TEST 4: Send Test Email (if action=test)
// ============================================
if (isset($_GET['action']) && $_GET['action'] === 'test' && $curlEnabled && isset($resendKey) && $resendKey) {
    echo '<div class="box">
        <h2>4️⃣ Resend API Test</h2>';
    
    $testEmail = $_GET['email'] ?? 'test@example.com';
    
    $html = '<h1>DMILLION Test Email</h1><p>This is a test email from your diagnostic tool.</p>';
    
    $payload = json_encode([
        'from'    => 'DMILLION <orders@dmillionluxury.ca>',
        'to'      => [$testEmail],
        'subject' => 'DMILLION - Email System Test',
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
    $curlError = curl_error($ch);
    curl_close($ch);
    
    echo '<p>Target Email: <code>' . htmlspecialchars($testEmail) . '</code></p>';
    echo '<p>HTTP Response Code: <strong>' . $httpCode . '</strong> ';
    
    if ($httpCode === 200 || $httpCode === 201) {
        echo '<span class="success">✓ Success</span>';
        $result = json_decode($response, true);
        echo '</p><p class="success">✓ Email sent successfully!</p>';
        echo '<p>Resend ID: <code>' . ($result['id'] ?? 'N/A') . '</code></p>';
    } else {
        echo '<span class="error">✗ Failed</span>';
        echo '</p><p class="error">✗ Email failed to send</p>';
        echo '<p>Response:</p>';
        echo '<pre>' . htmlspecialchars($response) . '</pre>';
        
        if ($curlError) {
            echo '<p class="error">cURL Error: ' . htmlspecialchars($curlError) . '</p>';
        }
    }
    
    echo '</div>';
}

// ============================================
// ACTION BUTTONS
// ============================================
echo '<div class="box">
    <h2>🎯 Actions</h2>
    <a href="?action=test&email=dmillion2027@gmail.com" class="btn">📧 Send Test Email</a>
    <a href="?" class="btn">🔄 Refresh Diagnostic</a>
</div>';

// ============================================
// INSTRUCTIONS
// ============================================
echo '<div class="box">
    <h2>📋 Fix Instructions</h2>';

if (!$curlEnabled) {
    echo '<p class="error"><strong>CRITICAL:</strong> cURL is disabled. Contact your hosting provider.</p>';
}

if (!file_exists($envPath) || empty($resendKey)) {
    echo '<p><strong>Fix #1:</strong> Create/update .env file</p>';
    echo '<ol>
        <li>In cPanel File Manager, go to <code>public_html</code></li>
        <li>Create file: <code>.env</code> (if it doesn\'t exist)</li>
        <li>Add this line: <code>RESEND_API_KEY=re_Fh8kRbL5_7vutm3X78DT3n7TteQcQvM7Z</code></li>
        <li>Save and refresh this page</li>
    </ol>';
}

if (!file_exists($emailPhpPath) || (file_exists($emailPhpPath) && filesize($emailPhpPath) < 5000)) {
    echo '<p><strong>Fix #2:</strong> Upload correct send-email-resend.php</p>';
    echo '<ol>
        <li>Download the latest <code>send-email-resend.php</code> from your local project</li>
        <li>Upload to: <code>public_html/api/send-email-resend.php</code></li>
        <li>Overwrite the old file</li>
        <li>Refresh this page</li>
    </ol>';
}

if ($curlEnabled && file_exists($envPath) && $resendKey && file_exists($emailPhpPath)) {
    echo '<p class="success">✓ Everything looks good! Click "Send Test Email" above to test.</p>';
}

echo '</div>';

echo '<div class="box" style="background: #fef3c7; border-left: 4px solid #f59e0b;">
    <p><strong>Note:</strong> After all tests pass, test from the actual checkout page at <code>dmillionluxury.ca/checkout</code></p>
</div>';

echo '</body>
</html>';
?>
