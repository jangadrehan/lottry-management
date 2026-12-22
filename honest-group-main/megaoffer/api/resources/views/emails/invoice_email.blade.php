<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; padding: 20px; margin: 0; }
        .container {
    background: #fff;
    border-radius: 8px;
    max-width: 600px;
    margin: auto;
    overflow: hidden;

    border: 1px solid #cfcfcf;
    box-shadow: 
        0 0 0 4px #f4f4f4,   /* outer soft layer */
        0 4px 16px rgba(0,0,0,0.08);
}
        .header {
            background: #1e50b4;
            color: #fff;
            padding: 24px 30px;
            text-align: center;
        }
        .header h2 { margin: 0 0 4px; font-size: 20px; }
        .header p  { margin: 0; font-size: 12px; opacity: 0.85; }

        .body { padding: 28px 32px; color: #333; line-height: 1.7; font-size: 14px; }

        .invoice-box {
            background: #f0f5ff;
            border: 1px solid #b3c8f0;
            border-radius: 8px;
            padding: 16px 20px;
            margin: 20px 0;
        }
        .invoice-box p { margin: 4px 0; color: #1e50b4; font-size: 14px; }

        .badge {
            display: inline-block;
            background: #1e50b4;
            color: #fff;
            padding: 6px 18px;
            border-radius: 50px;
            font-size: 14px;
            font-weight: bold;
            margin: 8px 0;
        }

        .attach-note {
            background: #fff8e1;
            border-left: 4px solid #ffc107;
            border-radius: 4px;
            padding: 12px 16px;
            font-size: 13px;
            color: #555;
            margin: 16px 0;
        }

        .footer {
            background: #f4f4f4;
            text-align: center;
            color: #aaa;
            font-size: 11px;
            padding: 16px 30px;
        }
    </style>
</head>
<body>
<div class="container">

    <!-- Header -->
    <div class="header">
        <h2>🧾 Your Membership Invoice</h2>
        <p>GPICC – Gujarat Pharmaceutical Industries Chamber of Commerce</p>
    </div>

    <!-- Body -->
    <div class="body">
        <p>Dear <strong>{{ $user->name }} {{ $user->surname }}</strong>,</p>

        <p>
            Thank you for your GPICC Life Membership. Please find your
            <strong>invoice attached as a PDF</strong> to this email.
        </p>

        <!-- GPICC + Invoice badge -->
        <div style="text-align:center; margin: 20px 0;">
            @if($user->membership_id)
                <div class="badge">🏅 {{ $user->membership_id }}</div><br>
            @endif
        </div>

        <!-- Invoice summary box -->
        <div class="invoice-box">
            @if($user->invoice_number)
                <p>📄 <strong>Invoice No:</strong> {{ $user->invoice_number }}</p>
            @endif
            <p>💰 <strong>Amount:</strong> ₹ {{ number_format($payment->amount ?? 1000, 2) }}</p>
            <p>📅 <strong>Date:</strong> {{ now()->format('d M Y') }}</p>
            <p>✅ <strong>Status:</strong> PAID</p>
        </div>

        <!-- Attachment note -->
        <div class="attach-note">
            📎 Your invoice PDF is attached to this email. Please save it for your records.
        </div>

        <p>
            If you have any questions about your invoice, please contact the GPICC office.
        </p>

        <p>Regards,<br><strong>GPICC Team</strong></p>
    </div>

    <!-- Footer -->
    <div class="footer">
        <p>This is a transactional email regarding your GPICC membership.</p>
        <p>© GPICC. All rights reserved.</p>
    </div>

</div>
</body>
</html>
