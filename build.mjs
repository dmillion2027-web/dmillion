import { build } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

const logFile = './build.log';
function log(msg) {
  console.log(msg);
  fs.appendFileSync(logFile, msg + '\n');
}

log('Starting Vite build at ' + new Date().toISOString());

try {
  await build({
    plugins: [react()],
    build: {
      rollupOptions: {
        input: {
          main: './index.html',
          admin: './admin.html',
        },
      },
    },
  });
  
  log('✓ Build completed successfully');
  
  // Check dist
  if (fs.existsSync('./dist')) {
    const files = fs.readdirSync('./dist', { recursive: true }).length;
    log(`✓ dist folder created with ${files} files/folders`);
  }
} catch (err) {
  log('✗ Build failed: ' + err.message);
  process.exit(1);
}
