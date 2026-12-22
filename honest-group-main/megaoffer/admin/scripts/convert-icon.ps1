Add-Type -AssemblyName System.Drawing
$jpgPath = "C:\Users\OFFICE-PC\.gemini\antigravity\brain\538abbd1-1e0a-4ea9-98b3-4b5c437b66cc\sn_highway_icon_1786533542077.jpg"
$png192Path = "d:\REHAN\New Honest\honest-group\megaoffer\admin\public\logo192.png"
$png512Path = "d:\REHAN\New Honest\honest-group\megaoffer\admin\public\logo512.png"

$img = [System.Drawing.Image]::FromFile($jpgPath)
$bmp192 = New-Object System.Drawing.Bitmap(192, 192)
$graph192 = [System.Drawing.Graphics]::FromImage($bmp192)
$graph192.DrawImage($img, 0, 0, 192, 192)
$bmp192.Save($png192Path, [System.Drawing.Imaging.ImageFormat]::Png)

$bmp512 = New-Object System.Drawing.Bitmap(512, 512)
$graph512 = [System.Drawing.Graphics]::FromImage($bmp512)
$graph512.DrawImage($img, 0, 0, 512, 512)
$bmp512.Save($png512Path, [System.Drawing.Imaging.ImageFormat]::Png)

$img.Dispose()
$bmp192.Dispose()
$bmp512.Dispose()
$graph192.Dispose()
$graph512.Dispose()

Write-Host "Converted successfully!"
