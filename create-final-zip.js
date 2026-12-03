import archiver from 'archiver';
import fs from 'fs';

const output = fs.createWriteStream('dist.zip');
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`✅ dist.zip: ${archive.pointer()} bytes`);
});

archive.on('error', (err) => { throw err; });

archive.pipe(output);
archive.glob('**/*', { cwd: 'dist', dot: true });
archive.finalize();
