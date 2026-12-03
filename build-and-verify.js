import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Starting build process...\n');

try {
  // Run build
  console.log('Running: npm run build');
  execSync('npm run build', { stdio: 'inherit', cwd: __dirname });
  
  console.log('\n✅ Build completed!\n');
  
  // Find the main JS file
  const assetsDir = path.join(__dirname, 'dist', 'assets');
  const files = fs.readdirSync(assetsDir);
  const mainFile = files.find(f => f.startsWith('main-') && f.endsWith('.js'));
  
  if (!mainFile) {
    console.log('❌ ERROR: No main-*.js file found!');
    process.exit(1);
  }
  
  console.log(`Found: ${mainFile}`);
  
  const mainPath = path.join(assetsDir, mainFile);
  const stats = fs.statSync(mainPath);
  console.log(`Size: ${stats.size.toLocaleString()} bytes`);
  console.log(`Modified: ${stats.mtime}\n`);
  
  // Read and verify
  const content = fs.readFileSync(mainPath, 'utf8');
  
  const checks = [
    { marker: '💎 Directly setting balance', desc: 'Wallet balance fix' },
    { marker: '🔥 handlePaymentSuccess called', desc: 'Payment handler' },
    { marker: '⏳ Refetching wallet data', desc: 'Wallet refetch' },
  ];
  
  console.log('=== Build Verification ===');
  let allFound = true;
  
  for (const { marker, desc } of checks) {
    if (content.includes(marker)) {
      console.log(`✅ FOUND: ${desc}`);
    } else {
      console.log(`❌ MISSING: ${desc}`);
      allFound = false;
    }
  }
  
  if (allFound) {
    console.log('\n✅✅✅ BUILD VERIFIED! All fixes are in the compiled code!');
    console.log('\nReady to zip and deploy to cPanel.');
    process.exit(0);
  } else {
    console.log('\n❌ BUILD INCOMPLETE: Some fixes are missing!');
    console.log('Do NOT deploy this build.');
    process.exit(1);
  }
  
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
