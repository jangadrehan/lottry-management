<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f4f4f4;
            padding: 20px;
            margin: 0;
        }
        .container {
            background: #fff;
            border-radius: 8px;
            max-width: 620px;
            margin: auto;
            overflow: hidden;
            box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        }
        /* Header */
        .header {
            background: #2d6a4f;
            color: #fff;
            padding: 24px 30px;
            text-align: center;
        }
        .header h2 { margin: 0 0 4px; font-size: 20px; }
        .header p  { margin: 0; font-size: 12px; opacity: 0.85; }

        /* Invoice meta bar */
        .meta-bar {
            display: table;
            width: 100%;
            background: #f0fff4;
            border-bottom: 1px solid #b7dfc9;
            box-sizing: border-box;
        }
        .meta-cell {
            display: table-cell;
            padding: 12px 20px;
            font-size: 13px;
            color: #2d6a4f;
            width: 33.33%;
        }
        .meta-cell span {
            display: block;
            font-size: 11px;
            color: #888;
            margin-bottom: 2px;
        }

        /* Body */
        .body { padding: 24px 30px; }

        /* GPICC Badge */
        .gpicc-wrap { text-align: center; margin: 16px 0 20px; }
        .gpicc-badge {
            display: inline-block;
            background: linear-gradient(135deg, #2d6a4f, #40916c);
            color: #fff;
            font-size: 18px;
            font-weight: bold;
            padding: 8px 28px;
            border-radius: 50px;
            letter-spacing: 1px;
        }

        /* Billed to / payment info table */
        .two-col { width: 100%; border-collapse: collapse; margin: 16px 0; }
        .two-col td { vertical-align: top; padding: 0 10px 0 0; width: 50%; font-size: 13px; }
        .two-col h4 {
            margin: 0 0 8px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #888;
            border-bottom: 1px solid #eee;
            padding-bottom: 4px;
        }
        .two-col p { margin: 3px 0; color: #333; }

        /* Items table */
        .items {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 13px;
        }
        .items thead tr { background: #2d6a4f; color: #fff; }
        .items thead th { padding: 9px 12px; text-align: left; font-weight: normal; }
        .items thead th:last-child { text-align: right; }
        .items tbody td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; }
        .items tbody td:last-child { text-align: right; }
        .items tfoot td {
            padding: 8px 12px;
            font-weight: bold;
            font-size: 14px;
            border-top: 2px solid #2d6a4f;
            color: #2d6a4f;
        }
        .items tfoot td:last-child { text-align: right; }

        /* Footer */
        .note {
            background: #f9f9f9;
            border-left: 4px solid #2d6a4f;
            border-radius: 4px;
            padding: 12px 16px;
            font-size: 12px;
            color: #666;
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

    {{-- Header --}}
    <div class="header">
        <h2>🧾 Membership Invoice</h2>
        <p>GPICC – Gujarat Pharmaceutical Industries Chamber of Commerce</p>
    </div>

    {{-- Invoice meta bar --}}
    <div class="meta-bar">
        <div class="meta-cell">
            <span>Invoice No.</span>
            {{ $user->invoice_number ?? 'N/A' }}
        </div>
        <div class="meta-cell" style="text-align:center;">
            <span>Invoice Date</span>
            {{ now()->format('d M Y') }}
        </div>
        <div class="meta-cell" style="text-align:right;">
            <span>Status</span>
            <strong style="color:#28a745;">PAID</strong>
        </div>
    </div>

    <div class="body">

        {{-- GPICC Badge --}}
        @if($user->membership_id)
        <div class="gpicc-wrap">
            <div class="gpicc-badge">🏅 {{ $user->membership_id }}</div>
        </div>
        @endif

        {{-- Billed To + Payment Info --}}
        <table class="two-col">
            <tr>
                {{-- Billed To --}}
                <td>
                    <h4>Billed To</h4>
                    <p><strong>{{ $user->name }} {{ $user->surname }}</strong></p>
                    <p>{{ $user->email }}</p>
                    <p>{{ $user->mobile }}</p>
                    @if($user->city)
                        <p>{{ $user->city }}@if($user->state), {{ $user->state }}@endif</p>
                    @endif
                    @if($user->pincode)
                        <p>PIN: {{ $user->pincode }}</p>
                    @endif
                </td>

                {{-- Payment Info --}}
                <td>
                    <h4>Payment Details</h4>
                    <p>
                        <strong>Method:</strong>
                        {{ $payment->payment_id && str_starts_with($payment->payment_id, 'MANUAL') ? 'Manual / Cash' : 'Online' }}
                    </p>
                    @if($payment->payment_id)
                        <p><strong>Payment ID:</strong><br>
                            <span style="font-size:11px;color:#555;">{{ $payment->payment_id }}</span>
                        </p>
                    @endif
                    @if($payment->order_id)
                        <p><strong>Order ID:</strong><br>
                            <span style="font-size:11px;color:#555;">{{ $payment->order_id }}</span>
                        </p>
                    @endif
                    <p><strong>Date:</strong>
                        {{ $payment->paid_at ? \Carbon\Carbon::parse($payment->paid_at)->format('d M Y') : now()->format('d M Y') }}
                    </p>
                </td>
            </tr>
        </table>

        {{-- Items Table --}}
        <table class="items">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Description</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>1</td>
                    <td>
                        GPICC Life Membership Fee<br>
                        <span style="font-size:11px;color:#888;">
                            Member: {{ $user->name }} {{ $user->surname }} |
                            GPICC No: {{ $user->membership_id ?? 'N/A' }}
                        </span>
                    </td>
                    <td>₹ {{ number_format($payment->amount ?? 1000, 2) }}</td>
                </tr>
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2">Total Amount</td>
                    <td>₹ {{ number_format($payment->amount ?? 1000, 2) }}</td>
                </tr>
            </tfoot>
        </table>

        {{-- Note --}}
        <div class="note">
            📌 This is a system-generated invoice for your GPICC Life Membership.
            Please retain this for your records. For any queries, contact the GPICC office.
        </div>

        <p style="font-size:13px;color:#555;">
            Thank you for joining GPICC. We look forward to your active participation.<br><br>
            Regards,<br>
            <strong>GPICC Team</strong>
        </p>

    </div>

    {{-- Footer --}}
    <div class="footer">
        <p>This is a transactional email regarding your GPICC membership.</p>
        <p>© GPICC. All rights reserved.</p>
    </div>

</div>
</body>
</html>
