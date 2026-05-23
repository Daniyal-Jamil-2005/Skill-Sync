// build.mjs - Creates deployment zip with correct Linux paths
// Run with: node build.mjs
// This script uses archiver which normalizes path separators regardless of OS

import archiver from 'archiver';
import { createWriteStream, existsSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const outputPath = join(__dirname, 'employee-onboarding-api.zip');

// Remove existing zip if present
if (existsSync(outputPath)) {
    console.log('Removing existing zip file...');
    unlinkSync(outputPath);
}

console.log('Creating deployment package with correct Linux paths...');

const output = createWriteStream(outputPath);
const archive = archiver('zip', {
    zlib: { level: 9 } // Maximum compression
});

// Listen for archive events
output.on('close', () => {
    const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
    console.log(`✓ employee-onboarding-api.zip created successfully!`);
    console.log(`  Size: ${sizeInMB} MB (${archive.pointer()} bytes)`);
    console.log(`  All paths use forward slashes (Linux-compatible)`);
    console.log('\nReady to deploy with:');
    console.log('  npm run deploy');
    console.log('  OR');
    console.log('  aws lambda update-function-code --function-name employee-onboarding-api --zip-file fileb://employee-onboarding-api.zip --region us-east-1');
});

archive.on('error', (err) => {
    console.error('✗ Error creating zip:', err);
    process.exit(1);
});

archive.on('warning', (err) => {
    if (err.code === 'ENOENT') {
        console.warn('Warning:', err);
    } else {
        throw err;
    }
});

// Pipe archive data to the file
archive.pipe(output);

// Add files to archive
// archiver automatically uses forward slashes regardless of OS
archive.file('index.mjs', { name: 'index.mjs' });
archive.file('package.json', { name: 'package.json' });
archive.directory('handlers/', 'handlers');
archive.directory('node_modules/', 'node_modules');

// Finalize the archive
await archive.finalize();
