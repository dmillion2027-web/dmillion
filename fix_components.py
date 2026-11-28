#!/usr/bin/env python3
import os
import glob

dashboard_files = glob.glob(r'c:\Users\user\Documents\dmillion\Dmillions\src\pages\dashboard\*.jsx')

for file_path in dashboard_files:
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Remove trailing </content> tags and newlines after the closing brace
    if content.rstrip().endswith('</content>'):
        # Find the last } and keep everything up to and including it
        lines = content.split('\n')
        new_lines = []
        for line in lines:
            if line.strip() == '</content>':
                break
            new_lines.append(line)
        
        content = '\n'.join(new_lines).rstrip() + '\n'
        
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print(f"✓ Fixed {os.path.basename(file_path)}")

print("✓ All components fixed")
