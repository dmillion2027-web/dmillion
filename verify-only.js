import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('=== Checking existing build ===\n');

try {
  // Find the main JS file
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  
  if (!fs.existsSync(indexPath)) {
    console.log('❌ No dist/index.html found. Need to build first.');
    process.exit(1);
  }
  
  // Read index.html to find the main JS file
  const indexContent = fs.readFileSync(indexPath, 'utf8');
  const match = indexContent.match(/src="\/assets\/(main-[^"]+\.js)"/);
  
  if (!match) {
    console.log('❌ Could not find main JS reference in index.html');
    process.exit(1);
  }
  
  const mainFile = match[1];
  console.log(`Found: ${mainFile}`);
  
  const mainPath = path.join(__dirname, 'dist', 'assets', mainFile);
  
  if (!fs.existsSync(mainPath)) {
    console.log(`❌ File not found: ${mainPath}`);
    process.exit(1);
  }
  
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
    console.log('\n❌ BUILD IS OUTDATED: Fixes NOT in compiled code.');
    console.log('Need to rebuild with: npm run build');
    process.exit(1);
  }
  
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
