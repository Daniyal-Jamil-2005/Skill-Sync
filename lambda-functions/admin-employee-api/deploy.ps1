# Deploy admin-employee-api Lambda
Write-Host "Deploying admin-employee-api Lambda..." -ForegroundColor Cyan

# Install dependencies (including archiver for correct zip creation)
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

# Build deployment package using Node.js archiver (ensures forward slashes)
Write-Host "Building deployment package with correct Linux paths..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Failed to build deployment package" -ForegroundColor Red
    exit 1
}

# Update existing Lambda function
Write-Host "`nUpdating Lambda function..." -ForegroundColor Yellow
aws lambda update-function-code `
    --function-name admin-employee-api `
    --zip-file fileb://admin-employee-api.zip `
    --region us-east-1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Lambda function updated successfully!" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to update Lambda function" -ForegroundColor Red
    exit 1
}

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "Deployment complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "Function name: admin-employee-api" -ForegroundColor Cyan
Write-Host "Runtime: Node.js 20.x" -ForegroundColor Cyan
Write-Host "`nNote: Zip was built with archiver (forward slashes)" -ForegroundColor Yellow
Write-Host "This ensures compatibility with AWS Lambda Linux runtime" -ForegroundColor Yellow