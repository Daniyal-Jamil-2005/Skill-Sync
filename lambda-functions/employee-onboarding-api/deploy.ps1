# Deploy employee-onboarding-api Lambda
Write-Host "Deploying employee-onboarding-api Lambda..." -ForegroundColor Cyan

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

# Verify zip contents (optional but recommended)
Write-Host "`nVerifying zip contents..." -ForegroundColor Yellow
Write-Host "First 30 entries (all paths should use forward slashes):" -ForegroundColor Gray
if (Get-Command unzip -ErrorAction SilentlyContinue) {
    unzip -l employee-onboarding-api.zip | Select-Object -First 30
} else {
    Write-Host "  (unzip not available - skipping verification)" -ForegroundColor Gray
}

# Check if Lambda function exists, if not create it
Write-Host "`nChecking if Lambda function exists..." -ForegroundColor Yellow
$functionExists = aws lambda get-function --function-name employee-onboarding-api --region us-east-1 2>$null

if ($LASTEXITCODE -ne 0) {
    Write-Host "Lambda function does not exist. Creating..." -ForegroundColor Yellow
    
    # Create Lambda function
    aws lambda create-function `
        --function-name employee-onboarding-api `
        --runtime nodejs20.x `
        --role arn:aws:iam::YOUR_ACCOUNT_ID:role/SkillSyncLambdaExecutionRole `
        --handler index.handler `
        --zip-file fileb://employee-onboarding-api.zip `
        --timeout 15 `
        --memory-size 256 `
        --region us-east-1 `
        --environment Variables="{DYNAMODB_USERS_TABLE=skillsync-users,DYNAMODB_EMPLOYEES_TABLE=skillsync-employees,DYNAMODB_COMPANIES_TABLE=skillsync-companies,AI_VERIFICATION_LAMBDA=skillsync-ai-skill-verification,AWS_REGION=us-east-1}"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Lambda function created successfully!" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to create Lambda function" -ForegroundColor Red
        Write-Host "Note: You may need to update the IAM role ARN in the deploy script" -ForegroundColor Yellow
        exit 1
    }
} else {
    # Update existing Lambda function
    Write-Host "Updating Lambda function..." -ForegroundColor Yellow
    aws lambda update-function-code `
        --function-name employee-onboarding-api `
        --zip-file fileb://employee-onboarding-api.zip `
        --region us-east-1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Lambda function updated successfully!" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to update Lambda function" -ForegroundColor Red
        exit 1
    }
}

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "Deployment complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "Function name: employee-onboarding-api" -ForegroundColor Cyan
Write-Host "Runtime: Node.js 20.x" -ForegroundColor Cyan
Write-Host "Timeout: 15 seconds" -ForegroundColor Cyan
Write-Host "Memory: 256 MB" -ForegroundColor Cyan
Write-Host "`nNote: Zip was built with archiver (forward slashes)" -ForegroundColor Yellow
Write-Host "This ensures compatibility with AWS Lambda Linux runtime" -ForegroundColor Yellow

