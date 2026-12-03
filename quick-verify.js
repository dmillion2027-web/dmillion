import fs from 'fs';

const mainFile = 'dist/assets/main-yK5Oa1Gk.js';
const content = fs.readFileSync(mainFile, 'utf8');

console.log('Checking:', mainFile);
console.log('Size:', content.length.toLocaleString(), 'chars\n');

const checks = [
  '💎 Directly setting balance',
  '🔥 handlePaymentSuccess called',
  '⏳ Refetching wallet data'
];

let allFound = true;
checks.forEach(marker => {
  if (content.includes(marker)) {
    console.log('✅', marker);
  } else {
    console.log('❌', marker);
    allFound = false;
  }
});

console.log(allFound ? '\n✅ BUILD VERIFIED!' : '\n❌ BUILD MISSING FIXES!');
process.exit(allFound ? 0 : 1);
