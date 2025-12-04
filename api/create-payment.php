<?php
/**
 * Tabbib Pro - G-Pay Payment Request API
 *
 * This endpoint creates a payment request with G-Pay and returns
 * the necessary data for QR code generation.
 */

// Enable error reporting for debugging (disable in production)
// error_reporting(E_ALL);
// ini_set('display_errors', 1);

// Set headers
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

// Load configuration
$configFile = __DIR__ . '/config.php';
if (!file_exists($configFile)) {
    http_response_code(500);
    echo json_encode(['error' => 'Configuration file not found']);
    exit();
}

require_once $configFile;

// Get request body
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON input']);
    exit();
}

// Validate required fields
if (empty($data['reference']) || empty($data['amount'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields: reference, amount']);
    exit();
}

// Prepare G-Pay payment request
$paymentData = [
    'request_timestamp' => (string)(time() * 1000), // milliseconds
    'amount' => $data['amount'],
    'reference_no' => $data['reference'],
    'description' => $data['description'] ?? 'حجز موعد طبي - Tabbib Pro'
];

// Initialize cURL
$ch = curl_init();

// Set cURL options
curl_setopt_array($ch, [
    CURLOPT_URL => GPAY_BASE_URL . '/payment/create-payment-request',
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($paymentData),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . GPAY_API_KEY,
        'Accept: application/json'
    ],
    CURLOPT_TIMEOUT => 30,
    CURLOPT_SSL_VERIFYPEER => true
]);

// Execute request
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);

curl_close($ch);

// Handle cURL errors
if ($curlError) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Payment gateway connection failed',
        'details' => $curlError
    ]);
    exit();
}

// Parse response
$responseData = json_decode($response, true);

// Handle G-Pay errors
if ($httpCode !== 200 && $httpCode !== 201) {
    http_response_code($httpCode);
    echo json_encode([
        'error' => 'Payment request failed',
        'gpay_response' => $responseData
    ]);
    exit();
}

// Return success response with payment data
// The frontend will use this to generate the QR code
echo json_encode([
    'success' => true,
    'data' => [
        'requester_username' => GPAY_MERCHANT_USERNAME,
        'request_id' => $responseData['data']['request_id'] ?? $data['reference'],
        'reference_no' => $data['reference'],
        'request_time' => $paymentData['request_timestamp'],
        'amount' => $data['amount']
    ]
]);
