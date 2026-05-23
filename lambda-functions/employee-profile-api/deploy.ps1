# SkillSync Employee Profile API Deployment Script
# Uses archiver npm package to avoid Windows backslash path issues

Write-Host "Deploying SkillSync Employee Profile API..." -ForegroundColor Green

# Install dependencies (including archiver)
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Build deployment package using Node.js archiver (ensures forward slashes)
Write-Host "Building deployment package..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to build deployment package" -ForegroundColor Red
    exit 1
}

# Update Lambda function
Write-Host "Updating Lambda function..." -ForegroundColor Yellow
aws lambda update-function-code `
    --function-name skillsync-employee-profile-api `
    --zip-file fileb://skillsync-employee-profile-api.zip `
    --region us-east-1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Lambda function updated successfully!" -ForegroundColor Green
    Write-Host "Function: skillsync-employee-profile-api" -ForegroundColor Cyan
    Write-Host "Runtime: Node.js 20.x" -ForegroundColor Cyan
    Write-Host "Timeout: 10 seconds" -ForegroundColor Cyan
    Write-Host "Memory: 256 MB" -ForegroundColor Cyan
} else {
    Write-Host "Failed to update Lambda function" -ForegroundColor Red
    exit 1
}