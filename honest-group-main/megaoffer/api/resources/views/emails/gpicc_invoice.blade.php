<!DOCTYPE html>
<?php
// ─── Amount in words (Indian system) ───────────────────────────────────────
if (!function_exists('gpiccNumberToWords')) {
    function gpiccNumberToWords(float $amount): string
    {
        if (class_exists('NumberFormatter')) {
            $rupees  = (int) floor($amount);
            $paise   = (int) round(($amount - $rupees) * 100);
            $fmt     = new NumberFormatter('en_IN', NumberFormatter::SPELLOUT);
            $words   = ucfirst($fmt->format($rupees)) . ' Rupees';
            if ($paise > 0) {
                $words .= ' and ' . ucfirst($fmt->format($paise)) . ' Paise';
            }
            return $words;
        }
        return ''; // fallback — blank rather than crash
    }
}

$amountWords = !empty($amountWords) ? $amountWords : gpiccNumberToWords((float) $totalAmount);
?>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        @page {
            size: A4;
            margin: 10mm;
        }

        body {
            font-family: Helvetica, Arial, sans-serif;
            font-size: 10px;
            margin: 0;
            color: #000;
        }

        .page {
            position: relative;
            padding: 6mm;
            border: 1px solid #1e50b4;
            box-sizing: border-box;
            min-height: 250mm;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        td, th {
            padding: 4px;
            vertical-align: top;
        }

        .border  { border: 1px solid #1e50b4; }
        .bb      { border-bottom: 1px solid #1e50b4; }
        .br      { border-right: 1px solid #1e50b4; }
        .bt      { border-top: 1px solid #1e50b4; }

        .text-right  { text-align: right; }
        .text-center { text-align: center; }
        .bold        { font-weight: bold; }
        .small       { font-size: 9px; }

        .title {
            font-size: 14px;
            color: #1e50b4;
            font-weight: bold;
            text-align: center;
        }

        /* items table */
        .items th, .items td {
            border-right: 1px solid #1e50b4;
        }
        .items th:last-child, .items td:last-child {
            border-right: none;
        }

        .top-border { border-top: 1px solid #1e50b4; }

        /* footer pinned near bottom */
        .footer {
            margin-top: 10px;
        }
    </style>
</head>
<body>
<div class="page">

    <!-- ═══════════════ HEADER ═══════════════ -->
    <table>
        <tr>
            <td>
                <b style="font-size:13px; color:#1e50b4;">GPICC</b><br>
                Gujarat Pharmaceutical Industries Chamber of Commerce<br>
                Ahmedabad, Gujarat
            </td>
            <td class="text-right small">
                Email: info@gpicc.org<br>
                Website: www.gpicc.org
            </td>
        </tr>
    </table>

    <!-- TAX INVOICE label -->
    <table class="border" style="margin-top:6px;">
        <tr>
            <td>
                <table>
                    <tr>
                        <td style="width:25%;"></td>
                        <td class="text-center bold title">TAX INVOICE</td>
                        <td style="width:25%;" class="text-right bold small">ORIGINAL FOR RECIPIENT</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- ═══════════════ CUSTOMER DETAILS ═══════════════ -->
    <table class="border" style="margin-top:6px; table-layout:fixed; font-size:10px;">

        <!-- Header row -->
        <tr>
            <td colspan="4" class="bb bold text-center">Customer Detail</td>
            <td class="bb bold br" style="border-left:1px solid #1e50b4;">Invoice No.</td>
            <td class="bb bold">{{ $invoiceNo }}</td>
            <td class="bb bold" style="border-left:1px solid #1e50b4;">Invoice Date</td>
            <td class="bb bold">{{ $invoiceDate }}</td>
        </tr>

        <!-- Body row -->
        <tr>
            <!-- LEFT: customer info -->
            <td colspan="4" class="br" style="width:55%;">
                <b>Name :</b> {{ $fullName }}<br>
                <b>Address :</b> {{ $address }}
                @if($city), {{ $city }}@endif
                @if($pincode) - {{ $pincode }}@endif<br>
                <b>Phone :</b> {{ $mobile }}<br>
                <b>Email :</b> {{ $email }}<br>
                <b>GPICC Membership No :</b> {{ $membershipNo }}<br>
                <b>Place of Supply :</b> Gujarat (24)
            </td>

            <!-- RIGHT: payment info -->
            <td colspan="4">
                <table>
                    <tr>
                        <td><b>Payment Received</b></td>
                        <td class="text-right">{{ number_format($totalAmount, 2) }}</td>
                    </tr>
                    <tr>
                        <td><b>Payment Method</b></td>
                        <td class="text-right">{{ $paymentMethod }}</td>
                    </tr>
                    <tr>
                        <td><b>Payment ID</b></td>
                        <td class="text-right">{{ $paymentId ?? '-' }}</td>
                    </tr>
                </table>
            </td>
        </tr>

    </table>

    <!-- ═══════════════ ITEMS TABLE ═══════════════ -->
    <table class="border items" style="margin-top:8px;">
        <thead>
            <tr class="bb bold text-center">
                <th style="width:40px;">Sr No.</th>
                <th>Name of Product / Service</th>
                <th style="width:80px;">HSN / SAC</th>
                <th style="width:50px;">Qty</th>
                <th style="width:80px;">Rate</th>
                <th style="width:90px;">Total</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="text-center">1</td>
                <td>GPICC Life Membership Fee</td>
                <td class="text-center">-</td>
                <td class="text-center">1</td>
                <td class="text-right">{{ number_format($totalAmount, 2) }}</td>
                <td class="text-right">{{ number_format($totalAmount, 2) }}</td>
            </tr>

            <!-- spacer row -->
            <tr>
                <td class="br" style="height:80mm;">&nbsp;</td>
                <td class="br">&nbsp;</td>
                <td class="br">&nbsp;</td>
                <td class="br">&nbsp;</td>
                <td class="br">&nbsp;</td>
                <td>&nbsp;</td>
            </tr>

            <!-- total row -->
            <tr class="top-border">
                <td></td>
                <td></td>
                <td></td>
                <td class="text-center bold">Total</td>
                <td></td>
                <td class="text-right bold">{{ number_format($totalAmount, 2) }}</td>
            </tr>
        </tbody>
    </table>

    <!-- ═══════════════ FOOTER ═══════════════ -->
    <div class="footer">

        <table class="border" style="margin-top:6px;">
            <tr>
                <td class="br" style="width:70%;">
                    <b>Total in words</b><br>
                    {{ strtoupper($amountWords) }} ONLY
                </td>
                <td style="width:30%; padding-left:8px;">
                    <b>Total Amount</b><br>
                    {{ number_format($totalAmount, 2) }}<br>
                    <span class="small">(E &amp; O.E.)</span>
                </td>
            </tr>
        </table>

        <table class="border" style="margin-top:6px;">
            <tr>
                <td class="br" style="width:50%;">
                    <b>Terms and Conditions</b><br>
                    Subject to our home Jurisdiction.<br>
                    Membership once taken will not be refunded.<br>
                    Delivery Ex-Premises.
                </td>
                <td class="text-center">
                    Certified that the particulars given above are true and correct.<br><br>
                    For <b>Gujarat Pharmaceutical Industries Chamber of Commerce</b><br><br><br>
                    <span class="small" style="display:block; margin-bottom:6px;">
                        This is a system-generated invoice and does not require a physical signature.
                    </span>
                </td>
            </tr>
        </table>

    </div><!-- /footer -->

</div><!-- /page -->
</body>
</html>
