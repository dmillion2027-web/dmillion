@echo off
cd /d "c:\Users\user\Documents\dmillion\Dmillions"
powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory((Get-Item dist).FullName, (Get-Item .).FullName + '\dist_backup.zip')"
if exist dist_backup.zip (
    del dist.zip 2>nul
    ren dist_backup.zip dist.zip
    echo Success: dist.zip created
) else (
    echo Failed to create zip
)
pause
