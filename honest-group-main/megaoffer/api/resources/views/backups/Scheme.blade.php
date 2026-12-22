<!DOCTYPE html>
<html>
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Scheme Backup</title>
    <style>
        /* 🚀 INJECT BASE64 FONT DIRECTLY (Bypasses remote download blocking) */
        @font-face {
            font-family: 'GujaratiFont';
            font-style: normal;
            font-weight: normal;
            src: url(data:font/truetype;charset=utf-8;base64,{!! $base64Font !!}) format('truetype');
        }

        body {
            font-family: 'GujaratiFont', sans-serif;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px; /* Keep font size small for massive tables */
        }
        th, td {
            border: 1px solid #000;
            padding: 5px;
        }
    </style>
</head>
<body>
    <h1>{{ $scheme->scheme_name }} Backup</h1>
    <p>Generated At: {{ $generatedAt }}</p>

    <!-- The rest of your tables go here -->
</body>
</html>