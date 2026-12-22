<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SNHFM API</title>

<style>
    *{
        margin:0;
        padding:0;
        box-sizing:border-box;
        font-family: "Segoe UI", Arial, sans-serif;
    }

    body{
        min-height:100vh;
        display:flex;
        align-items:center;
        justify-content:center;
        background:linear-gradient(135deg,#f4f6f9,#e9eef5);
        color:#2c3e50;
    }

    .container{
        text-align:center;
        max-width:600px;
        padding:20px;
    }

    h1{
        font-size:40px;
        margin-bottom:10px;
        font-weight:600;
    }

    .subtitle{
        color:#6c757d;
        margin-bottom:30px;
        font-size:18px;
    }

    .status{
        font-size:20px;
        font-weight:600;
        margin-top:10px;
    }

    .success{
        color:#28a745;
    }

    .error{
        color:#dc3545;
    }

    .footer{
        margin-top:40px;
        font-size:14px;
        color:#9aa0a6;
    }
</style>
</head>

<body>

<div class="container">

    <h1>SNHFM API</h1>
    <p class="subtitle">Backend service is running successfully 🚀</p>

    @php
        try {
            \Illuminate\Support\Facades\DB::connection()->getPdo();
            $dbStatus = "Database Connected Successfully";
            $class = "success";
        } catch (\Exception $e) {
            $dbStatus = "Database Not Connected";
            $class = "error";
        }
    @endphp

    <p class="status {{ $class }}">
        {{ $dbStatus }}
    </p>

    <div class="footer">
        Laravel API Server
    </div>

</div>

</body>
</html>