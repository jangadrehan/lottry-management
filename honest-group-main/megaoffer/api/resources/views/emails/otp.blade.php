<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; padding: 20px;">
    <h2>Hello, {{ $userName }}</h2>
    <p>Your OTP for login is:</p>
    <h1 style="letter-spacing: 8px; color: #2d6a4f;">{{ $otp }}</h1>
    <p>This OTP is valid for <strong>10 minutes</strong>.</p>
    <p>If you did not request this, ignore this email.</p>
</body>
</html>