<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>New Member Registration – Approval Required</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background-color: #e8edf2;
            background-image:
                radial-gradient(circle at 20% 20%, rgba(192,57,43,0.07) 0%, transparent 50%),
                radial-gradient(circle at 80% 80%, rgba(146,43,33,0.05) 0%, transparent 50%);
            color: #1a202c;
            padding: 20px 0 40px;
        }

        /* ── OUTER BORDER FRAME ── */
        .outer-frame {
            max-width: 680px;
            margin: 0 auto;
            padding: 5px;
            border-radius: 18px;
            background: linear-gradient(145deg, #c0392b 0%, #e74c3c 40%, #922b21 70%, #c0392b 100%);
            box-shadow:
                0 0 0 1px rgba(192,57,43,0.15),
                0 8px 40px rgba(192,57,43,0.25),
                0 2px 8px rgba(0,0,0,0.12);
        }

        .wrapper {
            max-width: 100%;
            background: #ffffff;
            border-radius: 14px;
            overflow: hidden;
            position: relative;
        }
        .wrapper::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 2px;
            background: linear-gradient(90deg, transparent 5%, rgba(255,255,255,0.6) 50%, transparent 95%);
            z-index: 1;
            pointer-events: none;
        }

        /* ── HEADER ── */
        .header {
            background: linear-gradient(135deg, #c0392b 0%, #a93226 50%, #922b21 100%);
            padding: 36px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        .header::before {
            content: '';
            position: absolute;
            top: -30px; right: -30px;
            width: 160px; height: 160px;
            border-radius: 50%;
            background: rgba(255,255,255,0.06);
            pointer-events: none;
        }
        .header::after {
            content: '';
            position: absolute;
            bottom: -40px; left: -20px;
            width: 120px; height: 120px;
            border-radius: 50%;
            background: rgba(255,255,255,0.04);
            pointer-events: none;
        }
        .header .badge {
            display: inline-block;
            background: rgba(255,255,255,0.18);
            color: #fff;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 2px;
            text-transform: uppercase;
            padding: 5px 14px;
            border-radius: 20px;
            margin-bottom: 14px;
            border: 1px solid rgba(255,255,255,0.25);
        }
        .header h1 {
            color: #ffffff;
            font-size: 24px;
            font-weight: 700;
            line-height: 1.3;
            position: relative;
            z-index: 1;
        }
        .header p {
            color: rgba(255,255,255,0.80);
            font-size: 14px;
            margin-top: 6px;
            position: relative;
            z-index: 1;
        }

        /* ── ALERT BANNER ── */
        .alert-banner {
            background: #fff8e1;
            border-left: 5px solid #f39c12;
            padding: 14px 24px;
            display: flex;
            align-items: center;
            gap: 10px;
            border-bottom: 1px solid #fdedc3;
        }
        .alert-banner span { font-size: 13px; color: #856404; font-weight: 600; }

        /* ── BODY ── */
        .body { padding: 32px 40px; }
        .greeting { font-size: 15px; color: #4a5568; margin-bottom: 24px; line-height: 1.6; }

        /* ── SECTION TITLE ── */
        .section-title {
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: #c0392b;
            margin-bottom: 12px;
            padding-bottom: 6px;
            border-bottom: 2px solid #fce8e8;
        }

        /* ── DETAILS TABLE ── */
        .details-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 28px;
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid #e2e8f0;
        }
        .details-table tr:nth-child(even) { background-color: #f8fafc; }
        .details-table td {
            padding: 11px 16px;
            font-size: 14px;
            border-bottom: 1px solid #edf2f7;
            vertical-align: top;
        }
        .details-table td:first-child { font-weight: 600; color: #718096; width: 38%; white-space: nowrap; }
        .details-table td:last-child { color: #2d3748; }
        .details-table tr:last-child td { border-bottom: none; }

        /* ══════════════════════════════════
           PAYMENT BOX — fully rebuilt
        ══════════════════════════════════ */
        .payment-box {
            background: linear-gradient(150deg, #f2faf2 0%, #e3f5e4 50%, #d0edd2 100%);
            border: 1px solid #9dcfa0;
            border-radius: 14px;
            margin-bottom: 28px;
            overflow: hidden;
            box-shadow: 0 2px 16px rgba(46,125,50,0.12), inset 0 1px 0 rgba(255,255,255,0.9);
        }

        /* 4-stop green top bar */
        .payment-box-topbar {
            height: 5px;
            background: linear-gradient(90deg, #1b5e20, #2e7d32, #43a047, #66bb6a, #43a047, #2e7d32, #1b5e20);
        }

        /* ── AMOUNT ROW ── */
        .payment-amount-row {
            display: table;
            width: 100%;
            padding: 18px 24px 14px;
            table-layout: fixed;
        }

        .payment-amount-left {
            display: table-cell;
            vertical-align: middle;
            width: auto;
        }

        .payment-amount-right {
            display: table-cell;
            vertical-align: middle;
            width: 130px;
            text-align: right;
        }

        /* ₹ icon + text side by side */
        .pay-icon-wrap {
            display: inline-flex;
            align-items: center;
            gap: 14px;
        }

        .pay-icon {
            width: 50px;
            height: 50px;
            min-width: 50px;
            border-radius: 50%;
            background: linear-gradient(135deg, #256427 0%, #2e7d32 50%, #388e3c 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            left:10px;
            font-size: 22px;
            font-weight: 700;
            color: #ffffff;
            box-shadow: 0 4px 14px rgba(46,125,50,0.35);
            border: 3px solid rgba(255,255,255,0.65);
            flex-shrink: 0;
            line-height: 1;
        }

        .pay-text-wrap { display: inline-block; }

        .pay-label {
            font-size: 10.5px;
            color: #2e7d32;
            font-weight: 700;
            letter-spacing: 1.6px;
            text-transform: uppercase;
            margin-bottom: 4px;
            display: block;
        }

        .pay-amount {
            font-size: 30px;
            font-weight: 800;
            color: #1a4d1c;
            line-height: 1;
            letter-spacing: -1px;
            white-space: nowrap;
            display: block;
        }

        /* Verified pill */
        .pay-status {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: linear-gradient(135deg, #256427, #2e7d32);
            color: #ffffff;
            font-size: 13px;
            font-weight: 700;
            padding: 10px 22px;
            border-radius: 50px;
            letter-spacing: 0.3px;
            box-shadow: 0 4px 14px rgba(46,125,50,0.40);
            white-space: nowrap;
        }

        /* ── META ROW: 3 equal columns ── */
        .pay-meta {
            display: table;
            width: 100%;
            border-top: 1px dashed rgba(46,125,50,0.28);
            margin-top: 4px;
        }

        .pay-meta-inner {
            display: table-row;
        }

        .pay-meta-item {
            display: table-cell;
            padding: 12px 20px 16px;
            border-right: 1px solid rgba(46,125,50,0.16);
            vertical-align: top;
            width: 33.33%;
        }
        .pay-meta-item:last-child { border-right: none; }

        .meta-label {
            display: block;
            font-size: 10px;
            font-weight: 700;
            color: #2e7d32;
            letter-spacing: 1px;
            text-transform: uppercase;
            margin-bottom: 5px;
        }

        .meta-value {
            display: block;
            font-family: 'Courier New', monospace;
            font-size: 12px;
            color: #1a4d1c;
            font-weight: 600;
            background: rgba(46,125,50,0.09);
            padding: 5px 9px;
            border-radius: 6px;
            border: 1px solid rgba(46,125,50,0.18);
            word-break: break-all;
            line-height: 1.55;
        }

        /* ── CTA BUTTON ── */
        .cta-wrap { text-align: center; margin: 28px 0; }
        .cta-btn {
            display: inline-block;
            background: linear-gradient(135deg, #c0392b, #922b21);
            color: #ffffff !important;
            text-decoration: none;
            font-size: 15px;
            font-weight: 700;
            padding: 14px 40px;
            border-radius: 8px;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 14px rgba(192,57,43,0.35);
        }

        /* ── DOCUMENTS ── */
        .doc-note {
            background: #ebf8ff;
            border: 1px solid #bee3f8;
            border-radius: 8px;
            padding: 14px 18px;
            font-size: 13px;
            color: #2b6cb0;
            margin-bottom: 28px;
            line-height: 1.6;
        }

        /* ── DIVIDER ── */
        .divider { border: none; border-top: 1px solid #edf2f7; margin: 24px 0; }

        /* ── FOOTER ── */
        .footer {
            background: #f7fafc;
            border-top: 1px solid #e2e8f0;
            padding: 24px 40px;
            text-align: center;
        }
        .footer p { font-size: 12px; color: #a0aec0; line-height: 1.7; }
        .footer .org-name { font-weight: 700; color: #718096; }

        /* ── RESPONSIVE ── */
        @media (max-width: 600px) {
            .outer-frame { margin: 0 10px; padding: 4px; border-radius: 14px; }
            .wrapper { border-radius: 11px; }
            .body { padding: 24px 20px; }
            .header { padding: 28px 20px; }
            .footer { padding: 20px; }
            .payment-amount-row,
            .payment-amount-left,
            .payment-amount-right { display: block; width: 100%; text-align: left; }
            .payment-amount-right { margin-top: 14px; }
            .pay-amount { font-size: 24px; }
            .pay-meta, .pay-meta-inner, .pay-meta-item { display: block; width: 100%; }
            .pay-meta-item { border-right: none; border-bottom: 1px solid rgba(46,125,50,0.15); padding: 10px 20px; }
            .pay-meta-item:last-child { border-bottom: none; }
        }
    </style>
</head>
<body>

{{-- ── OUTER BORDER FRAME ── --}}
<div class="outer-frame">
<div class="wrapper">

    {{-- ── HEADER ── --}}
    <div class="header">
        <div class="badge">Action Required</div>
        <h1>🩺 New Membership Registration</h1>
        <p>A new member has completed payment and is awaiting approval</p>
    </div>

    {{-- ── ALERT ── --}}
    <div class="alert-banner">
        <span>⚠️ Please review and approve or reject this registration from the Admin Dashboard.</span>
    </div>

    {{-- ── BODY ── --}}
    <div class="body">

        <p class="greeting">
            Hello ,<br><br>
            A new life membership registration has been submitted on
            <strong>{{ now()->format('d M Y \a\t h:i A') }}</strong>.
            The payment has been verified successfully. Please review the details below and take action.
        </p>

        {{-- Personal Details --}}
        <div class="section-title">👤 Personal Information</div>
        <table class="details-table">
            <tr>
                <td>Full Name</td>
                <td><strong>{{ $registration->surname }} {{ $registration->name }}</strong></td>
            </tr>
            <tr>
                <td>Date of Birth</td>
                <td>{{ \Carbon\Carbon::parse($registration->dob)->format('d M Y') }}</td>
            </tr>
            <tr>
                <td>Gender</td>
                <td>{{ $registration->gender }}</td>
            </tr>
            <tr>
                <td>Mobile (Username)</td>
                <td>{{ $registration->mobile }}</td>
            </tr>
            <tr>
                <td>Email Address</td>
                <td>{{ $registration->email }}</td>
            </tr>
            @if($registration->ciap)
            <tr>
                <td>CIAP Number</td>
                <td>{{ $registration->ciap }}</td>
            </tr>
            @endif
        </table>

        {{-- Address Details --}}
        <div class="section-title">📍 Address Information</div>
        <table class="details-table">
            <tr>
                <td>Address</td>
                <td>{{ $registration->address }}</td>
            </tr>
            <tr>
                <td>City</td>
                <td>{{ $registration->city }}</td>
            </tr>
            <tr>
                <td>State</td>
                <td>{{ $registration->state }}</td>
            </tr>
            <tr>
                <td>Pincode</td>
                <td>{{ $registration->pincode }}</td>
            </tr>
        </table>

        {{-- Payment Details --}}
        <div class="section-title">💳 Payment Details</div>

        <div class="payment-box">

            {{-- Green top bar --}}
            <div class="payment-box-topbar"></div>

            {{-- Amount row: icon+amount LEFT | Verified RIGHT --}}
            <div class="payment-amount-row">
                <div class="payment-amount-left">
                    <div class="pay-icon-wrap">
                        <!-- <span class="pay-icon"></span> -->
                        <span class="pay-text-wrap">
                            <span class="pay-label">Membership Fee Received</span>
                            <span class="pay-amount">₹{{ number_format($payment->amount, 2) }}</span>
                        </span>
                    </div>
                </div>
                <div class="payment-amount-right">
                    <span class="pay-status">✔&nbsp; Verified</span>
                </div>
            </div>

            {{-- Meta row: 3 columns --}}
            <div class="pay-meta">
                <div class="pay-meta-inner">
                    <div class="pay-meta-item">
                        <span class="meta-label">Payment ID</span>
                        <span class="meta-value">{{ $payment->payment_id }}</span>
                    </div>
                    <div class="pay-meta-item">
                        <span class="meta-label">Order ID</span>
                        <span class="meta-value">{{ $payment->order_id }}</span>
                    </div>
                    <div class="pay-meta-item">
                        <span class="meta-label">Paid At</span>
                        <span class="meta-value">{{ \Carbon\Carbon::parse($payment->paid_at)->format('d M Y, h:i A') }}</span>
                    </div>
                </div>
            </div>

        </div>

        {{-- Documents --}}
        <div class="section-title">📄 Uploaded Documents</div>
        <div class="doc-note">
            The member has uploaded their <strong>Aadhaar Card</strong> and <strong>PAN Card</strong> images.
            You can view and download these documents from the Admin Dashboard under this member's profile.
        </div>

        {{-- CTA Button --}}
        <div class="cta-wrap">
            <a href="{{ config('app.url') }}/admin/login/{{ $registration->id }}" class="cta-btn">
                Review &amp; Approve in Dashboard →
            </a>
        </div>

        <hr class="divider">

        <p style="font-size:13px; color:#718096; line-height:1.7;">
            This is an automated notification. The member's account is currently in
            <strong style="color:#c0392b;">Pending</strong> status and will remain inactive until you approve it.
            Once approved, they will receive a separate welcome email and can log in.
        </p>

    </div>

    {{-- ── FOOTER ── --}}
    <div class="footer">
        <p>
            <span class="org-name">GPICC – Gujarat Pediatricians ICP Chapter</span><br>
            This email was sent to {{ config('mail.admin_email', 'admin@gpicc.in') }}<br>
            © {{ date('Y') }} All rights reserved.
        </p>
    </div>

</div>{{-- /.wrapper --}}
</div>{{-- /.outer-frame --}}

</body>
</html>