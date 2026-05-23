# Deploy get-profile Lambda function

$FUNCTION_NAME = "skillsync-get-profile"
$REGION = "us-east-1"
$ROLE_ARN = "arn:aws:iam::842382860634:role/SkillSyncLambdaExecutionRole"

Write-Host "Packaging get-profile Lambda function..." -ForegroundColor Cyan

# Create deployment package
if (Test-Path "get-profile.zip") {
    Remove-Item "get-profile.zip"
}
Compress-Archive -Path "get-profile.mjs" -DestinationPath "get-profile.zip"

Write-Host "Checking if Lambda function exists..." -ForegroundColor Cyan

# Check if function exists
$functionExists = $false
$checkResult = aws lambda get-function --function-name $FUNCTION_NAME --region $REGION 2>&1
if ($LASTEXITCODE -eq 0) {
    $functionExists = $true
    Write-Host "Function exists. Updating..." -ForegroundColor Yellow
} else {
    Write-Host "Function does not exist. Creating..." -ForegroundColor Yellow
}

if ($functionExists) {
    # Update existing function
    Write-Host "Updating function code..." -ForegroundColor Cyan
    aws lambda update-function-code `
        --function-name $FUNCTION_NAME `
        --zip-file fileb://get-profile.zip `
        --region $REGION
    
    Write-Host "Updating function configuration..." -ForegroundColor Cyan
    aws lambda update-function-configuration `
        --function-name $FUNCTION_NAME `
        --runtime nodejs20.x `
        --handler get-profile.handler `
        --timeout 10 `
        --memory-size 256 `
        --environment "Variables={COGNITO_USER_POOL_ID=us-east-1_QdUF837oq,COGNITO_CLIENT_ID=5646sm5qiponjhrlgo9l1h1ht4,DYNAMODB_USERS_TABLE=skillsync-users,DYNAMODB_COMPANIES_TABLE=skillsync-companies}" `
        --region $REGION
} else {
    # Create new function
    Write-Host "Creating new Lambda function..." -ForegroundColor Cyan
    aws lambda create-function `
        --function-name $FUNCTION_NAME `
        --runtime nodejs20.x `
        --role $ROLE_ARN `
        --handler get-profile.handler `
        --zip-file fileb://get-profile.zip `
        --timeout 10 `
        --memory-size 256 `
        --environment "Variables={COGNITO_USER_POOL_ID=us-east-1_QdUF837oq,COGNITO_CLIENT_ID=5646sm5qiponjhrlgo9l1h1ht4,DYNAMODB_USERS_TABLE=skillsync-users,DYNAMODB_COMPANIES_TABLE=skillsync-companies}" `
        --region $REGION
}

Write-Host "Deployment complete!" -ForegroundColor Green
Write-Host "Function ARN: arn:aws:lambda:$REGION:533267401683:function:$FUNCTION_NAME" -ForegroundColor Green
