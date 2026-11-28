#!/usr/bin/env python3
import subprocess
import os
import time

os.chdir(r'c:\Users\user\Documents\dmillion\Dmillions')
print("Building...")

# Use shell=True to handle npm.cmd on Windows
result = subprocess.run(
    '"C:\\Program Files\\nodejs\\npm.cmd" run build',
    shell=True,
    capture_output=False,
    text=True
)

print(f"Build exit code: {result.returncode}")

# Wait a moment
time.sleep(2)

# Check if dist exists
if os.path.exists('dist'):
    files = sum([len(files) for _, _, files in os.walk('dist')])
    print(f"✓ dist created with ~{files} files")
else:
    print("✗ dist not found")
