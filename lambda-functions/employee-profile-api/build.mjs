import archiver from 'archiver';
import { createWriteStream, existsSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const outputPath = join(__dirname, 'skillsync-employee-profile-api.zip');

// Remove existing zip if present
if (existsSync(outputPath)) {
    unlinkSync(outputPath);
    console.log('Removed existing zip file');
}

const output = createWriteStream(outputPath);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
    console.log(`✓ skillsync-employee-profile-api.zip created successfully!`);
    console.log(`  Total bytes: ${archive.pointer()}`);
    console.log(`  All paths use forward slashes (Linux-compatible)`);
});

archive.on('error', (err) => {
    throw err;
});

archive.pipe(output);

// Add main files
archive.file('index.mjs', { name: 'index.mjs' });
archive.file('package.json', { name: 'package.json' });

// Add handlers directory
archive.directory('handlers/', 'handlers');

// Add shared directory (relative path to shared utilities)
archive.directory('../shared/', 'shared');

// Add node_modules if it exists
if (existsSync('node_modules')) {
    archive.directory('node_modules/', 'node_modules');
}

await archive.finalize();