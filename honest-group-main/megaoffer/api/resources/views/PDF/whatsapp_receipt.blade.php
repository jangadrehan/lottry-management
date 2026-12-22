<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
    /* Crucial: Load a Gujarati supporting font for DomPDF */
    @font-face {
        font-family: 'GujaratiFont';
        font-style: normal;
        font-weight: normal;
        /* Make sure to download a TTF font and place it in your storage/fonts folder */
        src: url({{ storage_path('fonts/NotoSansGujarati-Regular.ttf') }}) format('truetype');
    }

    body {
        font-family: 'GujaratiFont', 'DejaVu Sans', sans-serif;
        margin: 0;
        padding: 0;
        color: #1f2937;
        font-size: 13px;
        line-height: 1.4;
    }

    /* Watermark styling */
    .watermark {
        position: fixed;
        top: 25%;
        left: 10%;
        width: 80%;
        opacity: 0.05;
        z-index: -1;
    }

    .container {
        padding: 15px;
    }

    .header {
        text-align: center;
        border-bottom: 2px dashed #e5e7eb;
        padding-bottom: 10px;
        margin-bottom: 15px;
    }

    .logo {
        max-height: 60px;
        margin-bottom: 5px;
    }

    .company-name {
        font-size: 18px;
        font-weight: bold;
        color: #1e3a8a;
        margin: 0;
        text-transform: uppercase;
    }

    .receipt-title {
        font-size: 12px;
        color: #6b7280;
        letter-spacing: 1px;
    }

    .badge-paid {
        background-color: #16a34a;
        color: white;
        text-align: center;
        padding: 8px;
        font-weight: bold;
        font-size: 16px;
        border-radius: 6px;
        margin: 15px 0;
    }

    .section {
        margin-bottom: 15px;
        background: #f9fafb;
        padding: 10px;
        border-radius: 6px;
        border: 1px solid #e5e7eb;
    }

    .section-title {
        font-weight: bold;
        font-size: 11px;
        color: #4b5563;
        border-bottom: 1px solid #d1d5db;
        padding-bottom: 4px;
        margin-bottom: 8px;
        text-transform: uppercase;
    }

    table {
        width: 100%;
        border-collapse: collapse;
    }

    td {
        padding: 3px 0;
        vertical-align: top;
    }

    .label {
        color: #6b7280;
        width: 40%;
        font-size: 12px;
    }

    .value {
        font-weight: bold;
        width: 60%;
        text-align: right;
        font-size: 13px;
    }

    .amount-highlight {
        font-size: 18px;
        color: #16a34a;
    }

    .scheme-img {
        width: 100%;
        max-height: 100px;
        object-fit: cover;
        border-radius: 6px;
        margin-top: 5px;
    }

    .qr-section {
        text-align: center;
        margin: 15px 0;
    }

    .qr-text {
        font-size: 10px;
        color: #6b7280;
        margin-top: 5px;
    }

    .footer {
        text-align: center;
        font-size: 9px;
        color: #6b7280;
        border-top: 1px solid #e5e7eb;
        padding-top: 10px;
    }

    .gujarati-note {
        font-size: 8px;
        text-align: justify;
        line-height: 1.3;
        margin-top: 10px;
        background: #fef2f2;
        padding: 8px;
        border: 1px solid #fca5a5;
        border-radius: 4px;
        color: #991b1b;
    }
</style>
</head>
<body>

<!-- Background Watermark -->
@if(file_exists($logo_path))
    <img src="{{ $logo_path }}" class="watermark" alt="watermark">
@endif

<div class="container">
    
    <div class="header">
        @if(file_exists($logo_path))
            <img src="{{ $logo_path }}" class="logo" alt="Honest Group">
        @endif
        <h1 class="company-name">Honest Group</h1>
        <div class="receipt-title">PAYMENT RECEIPT</div>
    </div>

    <table>
        <tr>
            <td class="label">Receipt No:</td>
            <td class="value">{{ $receipt_no }}</td>
        </tr>
        <tr>
            <td class="label">Date:</td>
            <td class="value">{{ $date }}</td>
        </tr>
    </table>

    <div class="badge-paid">
        ✅ PAYMENT RECEIVED
    </div>

    <!-- Customer Details -->
    <div class="section">
        <div class="section-title">Customer Details</div>
        <table>
            <tr>
                <td class="label">Name:</td>
                <td class="value">{{ $customer_name }}</td>
            </tr>
            <tr>
                <td class="label">Mobile:</td>
                <td class="value">{{ $customer_mobile }}</td>
            </tr>
            <tr>
                <td class="label">Village:</td>
                <td class="value">{{ $customer_village }}</td>
            </tr>
        </table>
    </div>

    <!-- Scheme Details -->
    <div class="section">
        <div class="section-title">Scheme Details</div>
        <table>
            <tr>
                <td class="label">Scheme:</td>
                <td class="value">{{ $scheme }}</td>
            </tr>
            <tr>
                <td class="label">Ticket No:</td>
                <td class="value" style="text-transform: uppercase;">{{ $ticket_no }}</td>
            </tr>
            <tr>
                <td class="label">Round:</td>
                <td class="value">{{ $round }}</td>
            </tr>
            <tr>
                <td class="label">Amount:</td>
                <td class="value amount-highlight">₹ {{ $amount }}</td>
            </tr>
        </table>
        @if(file_exists($scheme_image))
            <img src="{{ $scheme_image }}" class="scheme-img" alt="Scheme Image">
        @endif
    </div>

    <!-- Agent Details -->
    <div class="section">
        <div class="section-title">Agent Details</div>
        <table>
            <tr>
                <td class="label">Main Agent:</td>
                <td class="value">{{ $main_agent }}</td>
            </tr>
            <tr>
                <td class="label">Sub Agent:</td>
                <td class="value">{{ $sub_agent }}</td>
            </tr>
            <tr>
                <td class="label">Agent Code:</td>
                <td class="value">{{ $agent_code }}</td>
            </tr>
        </table>
    </div>

    <!-- QR Code -->
    <div class="qr-section">
        <img src="data:image/svg+xml;base64,{{ $qr_code }}" alt="QR Code" width="90">
        <div class="qr-text">Scan to verify receipt</div>
    </div>

    <!-- Footer & Notes -->
    <div class="footer">
        <b>www.honestgroups.in</b><br>
        Thank you for choosing Honest Group.
        
        <div class="gujarati-note">
            નોંધ : લવાજમ તારીખ મુજબ ભરેલ હશે તેના ગિફ્ટ રાઉન્ડ મા નામ રાખવામા આવશે. લવાજમ ભર્યાની પહોંચ દર મહીને મેળવી લેવી. લવાજમ ગિફ્ટ ના હકકદાર ગણાશે નહી. કુપન નંબર મા ભૂલ હોયતો સુધારો કરાવી લેવો. ગિફ્ટ વિજેતા જોવા માટે અમારી વેબસાઇટ www.honestgroups.in શકશે.
        </div>
    </div>

</div>

</body>
</html>