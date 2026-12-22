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
            max-width: 600px;
            margin: auto;
            overflow: hidden;
            box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        }
        .header {
            background: #2d6a4f;
            color: #fff;
            padding: 28px 30px;
            text-align: center;
        }
        .header h2 {
            margin: 0 0 6px;
            font-size: 22px;
        }
        .header p {
            margin: 0;
            font-size: 13px;
            opacity: 0.85;
        }
        .content {
            padding: 28px 30px;
            color: #333;
            line-height: 1.7;
        }
        /* GPICC Badge */
        .gpicc-wrap {
            text-align: center;
            margin: 24px 0 20px;
        }
        .gpicc-label {
            font-size: 12px;
            color: #888;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            margin-bottom: 8px;
        }
        .gpicc-badge {
            display: inline-block;
            background: linear-gradient(135deg, #2d6a4f, #40916c);
            color: #fff;
            font-size: 22px;
            font-weight: bold;
            padding: 10px 32px;
            border-radius: 50px;
            letter-spacing: 1px;
        }
        .gpicc-hint {
            font-size: 12px;
            color: #aaa;
            margin-top: 6px;
        }
        /* Info table */
        .info-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 14px;
        }
        .info-table td {
            padding: 9px 12px;
            border-bottom: 1px solid #f0f0f0;
        }
        .info-table td:first-child {
            font-weight: bold;
            color: #444;
            width: 38%;
            background: #f9f9f9;
        }
        /* Invoice box */
        .invoice-box {
            background: #f0fff4;
            border: 1px solid #b7dfc9;
            border-radius: 8px;
            padding: 14px 18px;
            margin: 18px 0;
            font-size: 14px;
        }
        .invoice-box p {
            margin: 4px 0;
            color: #2d6a4f;
        }
        /* Login box */
        .login-box {
            background: #f8f9ff;
            border-left: 4px solid #2d6a4f;
            border-radius: 6px;
            padding: 14px 18px;
            margin: 18px 0;
            font-size: 14px;
        }
        .login-box p {
            margin: 4px 0;
            color: #333;
        }
        .footer {
            background: #f4f4f4;
            text-align: center;
            color: #aaa;
            font-size: 12px;
            padding: 18px 30px;
        }
    </style>
</head>
<body>
    <div class="container">

        <!-- Header -->
        <div class="header">
            <h2>🎉 Membership Approved!</h2>
            <p>Your GPICC Life Membership is now active</p>
        </div>

        <!-- Body -->
        <div class="content">
            <p>Dear <strong>{{ $user->name }} {{ $user->surname }}</strong>,</p>

            <p>
                We are pleased to inform you that your <strong>GPICC Life Membership</strong>
                application has been <strong style="color:#2d6a4f;">approved</strong>.
                You are now an official member of our organization.
            </p>

            {{-- ✅ GPICC Badge --}}
            @if($user->membership_id)
            <div class="gpicc-wrap">
                <p class="gpicc-label">Your GPICC Membership Number</p>
                <div class="gpicc-badge">🏅 {{ $user->membership_id }}</div>
                <p class="gpicc-hint">Please save this number for future reference</p>
            </div>
            @endif

            {{-- Member Details --}}
            <table class="info-table">
                <tr>
                    <td>Full Name</td>
                    <td>{{ $user->name }} {{ $user->surname }}</td>
                </tr>
                <tr>
                    <td>Email</td>
                    <td>{{ $user->email }}</td>
                </tr>
                <tr>
                    <td>Mobile</td>
                    <td>{{ $user->mobile }}</td>
                </tr>
                @if($user->city)
                <tr>
                    <td>City</td>
                    <td>{{ $user->city }}</td>
                </tr>
                @endif
                @if($user->membership_id)
                <tr>
                    <td>GPICC Number</td>
                    <td><strong>{{ $user->membership_id }}</strong></td>
                </tr>
                @endif
                @if($user->invoice_number)
                <tr>
                    <td>Invoice Number</td>
                    <td>{{ $user->invoice_number }}</td>
                </tr>
                @endif
                <tr>
                    <td>Approved On</td>
                    <td>{{ now()->format('d M Y') }}</td>
                </tr>
            </table>

            {{-- Invoice Note --}}
            @if($user->invoice_number)
            <div class="invoice-box">
                <p>📄 <strong>Invoice: {{ $user->invoice_number }}</strong></p>
                <p>Your membership invoice has been sent in a separate email. Please check your inbox.</p>
            </div>
            @endif

            {{-- Login Credentials --}}
            <div class="login-box">
                <p><strong>🔐 Login Credentials</strong></p>
                <p><strong>Mobile:</strong> {{ $user->mobile }}</p>
                <p><strong>Email:</strong> {{ $user->email }}</p>
            </div>

            <p>Welcome to GPICC! We look forward to your active participation.</p>

            <p>Regards,<br><strong>GPICC Team</strong></p>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p>This is a transactional email regarding your GPICC account.</p>
            <p>© GPICC. All rights reserved.</p>
        </div>

    </div>
</body>
</html>
