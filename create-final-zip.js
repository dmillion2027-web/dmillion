const fs = require('fs');
const path = require('path');

// Using native zip via child_process with built-in Windows tools
const { execSync } = require('child_process');

try {
  const projectDir = __dirname;
  const distPath = path.join(projectDir, 'dist');
  const zipPath = path.join(projectDir, 'dist.zip');

  // Check if dist exists
  if (!fs.existsSync(distPath)) {
    console.error('ERROR: dist folder does not exist!');
    process.exit(1);
  }

  console.log('dist folder found, creating zip...');

  // Delete old zip if exists
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
    console.log('Old dist.zip deleted');
  }

  // Use PowerShell to compress (more reliable than VBScript)
  const psCommand = `
    Add-Type -AssemblyName 'System.IO.Compression.FileSystem';
    [System.IO.Compression.ZipFile]::CreateFromDirectory('${distPath}', '${zipPath}', 'Optimal', $false);
    $file = Get-Item '${zipPath}';
    Write-Host "ZIP Created: $($file.Length) bytes, $([Math]::Round($file.Length/1MB, 2)) MB";
  `;

  execSync(`powershell -NoProfile -Command "${psCommand.replace(/"/g, '\\"')}"`, {
    stdio: 'inherit',
    cwd: projectDir,
  });

  console.log('✓ dist.zip created successfully!');
  process.exit(0);
} catch (err) {
  console.error('ZIP creation error:', err.message);
  process.exit(1);
}
