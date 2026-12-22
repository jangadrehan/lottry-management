<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsAppService
{
    protected $apiUrl;
    protected $token;

    public function __construct()
    {
        // Assuming you are using Meta Cloud API, Wati, or Interakt.
        // Put these in your .env file
        // $this->apiUrl = env('WHATSAPP_API_URL'); 
        // $this->token = env('WHATSAPP_API_TOKEN');
    }

    /**
     * Send the Receipt PDF via WhatsApp
     */
    public function sendReceipt($mobileNumber, $customerName, $pdfUrl, $receiptData)
    {
        $formattedNumber = $this->formatMobileNumber($mobileNumber);
$formattedNumber = $this->formatMobileNumber($mobileNumber);

$response = Http::withOptions([
    'verify' => false
])
->withToken(env('WHATSAPP_TOKEN'))
->post(
    'https://graph.facebook.com/v23.0/' .
    env('WHATSAPP_PHONE_NUMBER_ID') .
    '/messages',
    [
        'messaging_product' => 'whatsapp',
        'to' => $formattedNumber,
        'type' => 'document',
        'document' => [
            'link' => $pdfUrl,
            'filename' => 'test.pdf',
            'caption' => 'Test Receipt'
        ]
    ]
);

if ($response->successful()) {
    return true;
}

\Log::error('WhatsApp Error', [
    'response' => $response->json()
]);

return false;

    $formattedNumber = $this->formatMobileNumber($mobileNumber);


        // 2. Format the message text
        $messageText = "🏆 *HONEST GROUP*\n\n"
            . "Dear *{$customerName}*,\n\n"
            . "Your payment has been successfully received.\n\n"
            . "🧾 *Receipt No:* {$receiptData['receipt_no']}\n"
            . "💰 *Amount:* ₹" . number_format($receiptData['amount']) . "\n"
            . "🎫 *Scheme:* {$receiptData['scheme']}\n\n"
            . "Your official digital receipt is attached below.\n\n"
            . "Thank you! ✅\n"
            . "www.honestgroups.in";

        // 3. Send via your Provider (Example using standard JSON structure)
        try {
$response = Http::withToken(env('WHATSAPP_TOKEN'))
    ->post(
        'https://graph.facebook.com/v23.0/' .
        env('WHATSAPP_PHONE_NUMBER_ID') .
        '/messages',
        [
            'messaging_product' => 'whatsapp',
            'to' => $formattedNumber,
            'type' => 'document',
            'document' => [
                'link' => $pdfUrl,
                'caption' => $messageText,
                'filename' => "Receipt-{$receiptData['receipt_no']}.pdf"
            ]
        ]
    );

dd([
    'status' => $response->status(),
    'body' => $response->json()
]);

            // Log error if it fails
            Log::error('WhatsApp Send Failed: ' . $response->body());
            return false;

        } catch (\Exception $e) {
            Log::error('WhatsApp Service Exception: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Ensure Indian mobile numbers have the 91 country code
     */
    private function formatMobileNumber($number)
    {
        $number = preg_replace('/[^0-9]/', '', $number);
        
        if (strlen($number) == 10) {
            return '91' . $number;
        }
        
        return $number;
    }
}