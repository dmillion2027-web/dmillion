$source = "c:\Users\user\Documents\dmillion\Dmillions"
$destination = "$source\email-fix.zip"

$files = @(
    "$source\public\api\email-diagnostic.php",
    "$source\public\api\send-email-resend.php",
    "$source\UPLOAD_INSTRUCTIONS.txt"
)

if (Test-Path $destination) {
    Remove-Item $destination -Force
}

Compress-Archive -Path $files -DestinationPath $destination -Force

Write-Host "Created: email-fix.zip"
Get-Item $destination | Select-Object Name, Length
