const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

// Create output stream
const output = fs.createWriteStream('dist.zip');
const archive = archiver('zip', { zlib: { level: 9 } });

// Listen for errors
output.on('error', (err) => {
  console.error('Output error:', err);
  process.exit(1);
});

archive.on('error', (err) => {
  console.error('Archive error:', err);
  process.exit(1);
});

// Pipe archive to output
archive.pipe(output);

// Add dist folder to archive
archive.directory('dist/', 'dist');

// Finalize the archive
archive.finalize().then(() => {
  console.log('✓ dist.zip created successfully!');
  const stats = fs.statSync('dist.zip');
  console.log(`File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
}).catch((err) => {
  console.error('Finalize error:', err);
  process.exit(1);
});

// Log progress
let lastPercent = 0;
archive.on('progress', (progress) => {
  const percent = Math.round((progress.fs.processedBytes / progress.fs.totalBytes) * 100);
  if (percent % 10 === 0 && percent !== lastPercent) {
    console.log(`Progress: ${percent}%`);
    lastPercent = percent;
  }
});

output.on('close', () => {
  console.log('Archive closed');
});
