#!/usr/bin/env python3
import os
import shutil

os.chdir(r'c:\Users\user\Documents\dmillion\Dmillions')

# Remove old zip if exists
if os.path.exists('dist.zip'):
    os.remove('dist.zip')
    print("✓ Removed old dist.zip")

# Create new zip
shutil.make_archive('dist', 'zip', '.', 'dist')

# Verify
if os.path.exists('dist.zip'):
    size = os.path.getsize('dist.zip')
    print(f"✓ Created dist.zip ({size:,} bytes, {size / (1024*1024):.2f} MB)")
else:
    print("✗ Failed to create zip")
