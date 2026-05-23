# Lambda Deployment Best Practices

## Critical: Windows Backslash Path Issue

### The Problem
When generating Lambda code on Windows and zipping it for deployment, the zip file internally stores file paths using Windows backslashes:
```
handlers\create-employee.mjs
shared\dynamodb-client.mjs
```

When AWS Lambda extracts that zip on Linux, it creates the files at those literal backslash paths:
```
/var/task/handlers\create-employee.mjs
```

But your index.mjs imports use forward slashes:
```javascript
import createEmployee from './handlers/create-employee.mjs';
```

Linux sees these as two completely different paths. The import fails with:
```
Cannot find module '/var/task/handlers/create-employee.mjs'
```

### Why It's Silent and Deadly
The crash happens at **cold start before any code runs**. So:
- No CloudWatch logs are produced for the actual request
- The Lambda returns a raw 502 with no CORS headers
- The browser reports a CORS error — misleading you into thinking it's a CORS config problem when it's actually a path problem

## Solution: Use Archiver Package

### Required Files for Each Lambda Function

1. **package.json** - Must include archiver as devDependency:
```json
{
  "scripts": {
    "build": "node build.mjs",
    "deploy": "npm run build && aws lambda update-function-code --function-name FUNCTION_NAME --zip-file fileb://FUNCTION_NAME.zip --region us-east-1"
  },
  "devDependencies": {
    "archiver": "^7.0.0"
  }
}
```

2. **build.mjs** - Creates deployment zip with correct Linux paths:
```javascript
import archiver from 'archiver';
import { createWriteStream, existsSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const outputPath = join(__dirname, 'FUNCTION_NAME.zip');

// Remove existing zip if present
if (existsSync(outputPath)) {
    unlinkSync(outputPath);
}

const output = createWriteStream(outputPath);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
    console.log(`✓ FUNCTION_NAME.zip created successfully!`);
    console.log(`  All paths use forward slashes (Linux-compatible)`);
});

archive.pipe(output);
archive.file('index.mjs', { name: 'index.mjs' });
archive.file('package.json', { name: 'package.json' });
archive.directory('handlers/', 'handlers');
archive.directory('node_modules/', 'node_modules');

await archive.finalize();
```

3. **deploy.ps1** - PowerShell deployment script:
```powershell
# Install dependencies (including archiver)
npm install

# Build deployment package using Node.js archiver (ensures forward slashes)
npm run build

# Update Lambda function
aws lambda update-function-code `
    --function-name FUNCTION_NAME `
    --zip-file fileb://FUNCTION_NAME.zip `
    --region us-east-1
```

### Deployment Commands

```bash
# Build the zip with correct paths
npm run build

# Deploy to AWS
npm run deploy

# Or deploy manually
aws lambda update-function-code --function-name FUNCTION_NAME --zip-file fileb://FUNCTION_NAME.zip --region us-east-1
```

## Rules for Future AI/Kiro Iterations

1. **NEVER use PowerShell Compress-Archive** - it creates Windows backslash paths
2. **NEVER use Windows Explorer zip** - it creates Windows backslash paths
3. **ALWAYS use the archiver npm package** - it normalizes paths to forward slashes
4. **ALWAYS use forward slashes in import paths** in JavaScript/TypeScript files
5. **ALWAYS include build.mjs script** for each Lambda function
6. **ALWAYS test deployment** by checking Lambda function works after deployment

## Verification

To verify a zip was built correctly:
```bash
# Check first 30 entries - all should use forward slashes
unzip -l function.zip | head -30
```

If you see backslashes in paths, the zip was built incorrectly and will fail on AWS Lambda.

## Alternative: Lambda Console Editing

For small changes, you can edit files directly in the Lambda Console:
- Files created this way always use correct Linux paths
- No zip deployment needed
- Click "Deploy" after every change
- Good for quick fixes, not recommended for major changes

## This Pattern is Used By

- ✅ `admin-employee-api` - Updated with archiver approach
- ✅ `employee-login` - Updated with archiver approach  
- ✅ `employee-onboarding-api` - Built with archiver approach
- 🔄 Future Lambda functions should follow this pattern