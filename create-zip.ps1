Add-Type -AssemblyName System.IO.Compression.FileSystem
$sourceDir = "C:\Users\user\Documents\dmillion\Dmillions\dist"
$zipPath = "C:\Users\user\Documents\dmillion\Dmillions\dist.zip"

# Remove old zip if exists
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

[System.IO.Compression.ZipFile]::CreateFromDirectory($sourceDir, $zipPath, [System.IO.Compression.CompressionLevel]::Optimal, $false)
Write-Host "Created: $zipPath"
Get-Item $zipPath | Select-Object FullName, @{Name="SizeGB";Expression={$_.Length / 1GB}}
