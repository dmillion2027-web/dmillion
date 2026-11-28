$sourceDir = "C:\Users\user\Documents\dmillion\Dmillions\dist"
$zipPath = "C:\Users\user\Documents\dmillion\Dmillions\dist.zip"

# Remove old zip
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

# Create new zip using tar
& cmd /c "cd C:\Users\user\Documents\dmillion\Dmillions && tar -cf dist.zip dist"

Write-Host "New dist.zip created"
Get-Item $zipPath | Select-Object FullName, @{Name="SizeKB";Expression={[math]::Round($_.Length / 1KB, 2)}}
