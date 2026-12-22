<?php

namespace App\Http\Controllers\Api; // 👈 1. Update this line

use App\Http\Controllers\Controller; // 👈 2. Add this line
use App\Services\WhatsAppService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class ReceiptController extends Controller
{
    protected $whatsappService;

    // Inject the service into the controller
    public function __construct(WhatsAppService $whatsappService)
    {
        $this->whatsappService = $whatsappService;
    }

    public function generateWhatsAppReceipt($id)
    {
        // 1. Fetch your data
        $data = [
            'receipt_no' => 'RCPT-20260530-001',
            'date' => '30-05-2026',
            'customer_name' => 'Rehan',
            'mobile' => '6353282756',
            'village' => 'Surendranagar',
            'scheme' => 'Rakad-1',
            'ticket_no' => 'A-1',
            'round' => '1',
            'amount' => 10000,
            'main_agent' => 'Main Agent',
            'sub_agent' => 'Rehan',
            'agent_code' => 'AGT001',
            'qr_code' => base64_encode(QrCode::format('svg')->size(100)->generate(route('receipt.verify', 'RCPT-20260530-001')))
        ];

        // 2. Generate the PDF
        $pdf = Pdf::loadView('pdf.whatsapp-receipt', $data);
        $pdf->setPaper([0, 0, 240, 650], 'portrait');

        // 3. Save PDF temporarily to public storage
        $fileName = 'receipt_' . $data['receipt_no'] . '.pdf';
        $filePath = 'receipts/' . $fileName;
        Storage::disk('public')->put($filePath, $pdf->output());

        // 4. Get the full public URL (Make sure php artisan storage:link is run!)
        $pdfUrl = asset('storage/' . $filePath);

        // 5. Send via WhatsApp Service
        $isSent = $this->whatsappService->sendReceipt(
            $data['mobile'],
            $data['customer_name'],
            $pdfUrl,
            $data
        );

        // 6. Return response
        if ($isSent) {
            return response()->json(['message' => 'Receipt generated and sent successfully via WhatsApp!']);
        } else {
            return response()->json(['error' => 'Receipt generated but failed to send via WhatsApp.'], 500);
        }
    }
}