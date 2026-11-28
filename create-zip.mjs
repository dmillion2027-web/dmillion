import { createWriteStream } from 'fs';
import { createGzip } from 'zlib';
import archiver from 'archiver';

const output = createWriteStream('dist.zip');
const archive = archiver('zip', {
  zlib: { level: 9 }
});

output.on('close', () => {
  console.log(`\nCreated dist.zip (${archive.pointer()} bytes)`);
});

archive.on('error', (err) => {
  throw err;
});

archive.pipe(output);
archive.directory('dist/', 'dist');
archive.finalize();
