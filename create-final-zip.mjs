import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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

  // Use PowerShell to compress
  const psCommand = `
    Add-Type -AssemblyName 'System.IO.Compression.FileSystem';
    [System.IO.Compression.ZipFile]::CreateFromDirectory('${distPath}', '${zipPath}', 'Optimal', $false);
    $file = Get-Item '${zipPath}';
    Write-Host "ZIP Created: $($file.Length) bytes";
  `;

  const escapedCmd = psCommand.replace(/"/g, '\\"').replace(/\$/g, '\\$');
  
  execSync(`powershell -NoProfile -Command "${escapedCmd}"`, {
    stdio: 'inherit',
    cwd: projectDir,
  });

  console.log('✓ dist.zip created successfully!');
  
  // Verify file exists and has size
  if (fs.existsSync(zipPath)) {
    const stats = fs.statSync(zipPath);
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`✓ File verified: ${stats.size} bytes (${sizeMB} MB)`);
    process.exit(0);
  } else {
    console.error('ERROR: dist.zip was not created');
    process.exit(1);
  }
} catch (err) {
  console.error('ZIP creation error:', err.message);
  process.exit(1);
}
