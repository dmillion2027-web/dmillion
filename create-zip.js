import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const output = fs.createWriteStream(path.join(__dirname, 'dist.zip'));
const archive = archiver('zip', { zlib: { level: 9 } });

console.log('Creating dist.zip...');

output.on('close', () => {
  console.log(`✅ dist.zip created: ${archive.pointer().toLocaleString()} bytes`);
  console.log('\n📦 Ready to upload to cPanel!');
});

archive.on('error', (err) => {
  throw err;
});

archive.pipe(output);
archive.directory('dist/', false);
archive.finalize();
