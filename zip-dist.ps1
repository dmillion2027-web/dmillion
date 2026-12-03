Remove-Item "c:\Users\user\Documents\dmillion\Dmillions\dist-latest.zip" -Force -ErrorAction SilentlyContinue
Compress-Archive -Path "c:\Users\user\Documents\dmillion\Dmillions\dist\*" -DestinationPath "c:\Users\user\Documents\dmillion\Dmillions\dist-latest.zip" -Force
$f = Get-Item "c:\Users\user\Documents\dmillion\Dmillions\dist-latest.zip"
Write-Host "DONE: $($f.Name) - $([math]::Round($f.Length/1MB,2)) MB"
