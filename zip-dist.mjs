import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function zipDist() {
  try {
    console.log('Starting zip creation...');
    
    // Use Node.js archiver or simple tar
    const { stdout, stderr } = await execAsync(
      'powershell -NoProfile -Command "Compress-Archive -Path dist -DestinationPath dist.zip -Force; Get-Item dist.zip | Select-Object Length"',
      { cwd: 'c:\\Users\\user\\Documents\\dmillion\\Dmillions', timeout: 60000 }
    );
    
    console.log('✓ ZIP CREATED SUCCESSFULLY');
    console.log(stdout);
    console.log(stderr);
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    console.error('Stdout:', err.stdout);
    console.error('Stderr:', err.stderr);
    
    // Try alternative method
    try {
      console.log('Trying alternative method...');
      await execAsync('cd c:\\Users\\user\\Documents\\dmillion\\Dmillions && tar -czf dist.zip dist', { timeout: 60000 });
      console.log('✓ Alternative zip method succeeded');
      process.exit(0);
    } catch (err2) {
      console.error('Alternative method also failed:', err2.message);
      process.exit(1);
    }
  }
}

zipDist();
