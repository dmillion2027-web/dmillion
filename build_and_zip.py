#!/usr/bin/env python3
import subprocess
import os
import shutil
import zipfile
from pathlib import Path

os.chdir(r'c:\Users\user\Documents\dmillion\Dmillions')

print("Starting build process...")

# Run build
result = subprocess.run(['C:\\Program Files\\nodejs\\npm.cmd', 'run', 'build'], capture_output=True, text=True)
print("STDOUT:", result.stdout)
print("STDERR:", result.stderr)
print("Return code:", result.returncode)

# Check if dist exists and has content
dist_path = Path('dist')
if dist_path.exists() and list(dist_path.glob('**/*')):
    print(f"✓ dist folder exists with files")
    
    # Create zip
    zip_path = 'dist.zip'
    if os.path.exists(zip_path):
        os.remove(zip_path)
    
    shutil.make_archive('dist', 'zip', '.', 'dist')
    
    if os.path.exists(zip_path):
        size = os.path.getsize(zip_path)
        print(f"✓ Created dist.zip ({size:,} bytes)")
    else:
        print("✗ Failed to create zip")
else:
    print("✗ dist folder not found or empty")
