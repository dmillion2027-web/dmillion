#!/usr/bin/env python3
import os

file_path = r"dist\assets\main-BFjp4U_U.js"

if not os.path.exists(file_path):
    print(f"ERROR: File not found: {file_path}")
    exit(1)

# Get file info
size = os.path.getsize(file_path)
print(f"File: {file_path}")
print(f"Size: {size:,} bytes")

# Search for our fix markers
with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
    content = f.read()
    
    markers = [
        ("💎 Directly setting balance", "Wallet balance fix"),
        ("🔥 handlePaymentSuccess called", "Payment handler"),
        ("⏳ Refetching wallet data", "Wallet refetch"),
    ]
    
    print("\n=== Build Verification ===")
    all_found = True
    for marker, desc in markers:
        if marker in content:
            print(f"✅ FOUND: {desc} ('{marker[:20]}...')")
        else:
            print(f"❌ MISSING: {desc} ('{marker[:20]}...')")
            all_found = False
    
    if all_found:
        print("\n✅ BUILD VERIFIED: All fixes are in the compiled code!")
        exit(0)
    else:
        print("\n❌ BUILD FAILED: Fixes NOT in compiled code. Need to rebuild!")
        exit(1)
