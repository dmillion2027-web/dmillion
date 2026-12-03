Remove-Item "c:\Users\user\Documents\dmillion\Dmillions\dist\api\*.php" -Force -ErrorAction SilentlyContinue
Copy-Item "c:\Users\user\Documents\dmillion\Dmillions\public\api\*.php" -Destination "c:\Users\user\Documents\dmillion\Dmillions\dist\api\" -Force
Remove-Item "c:\Users\user\Documents\dmillion\Dmillions\dist-latest.zip" -Force -ErrorAction SilentlyContinue
Compress-Archive -Path "c:\Users\user\Documents\dmillion\Dmillions\dist\*" -DestinationPath "c:\Users\user\Documents\dmillion\Dmillions\dist-latest.zip" -Force
Get-Item "c:\Users\user\Documents\dmillion\Dmillions\dist-latest.zip" | Select-Object Name, @{N='Size (MB)';E={[math]::Round($_.Length/1MB,2)}}
