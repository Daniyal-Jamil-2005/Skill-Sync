# Deploy all profile management Lambda functions

$REGION = "us-east-1"
$ROLE_ARN = "arn:aws:iam::842382860634:role/SkillSyncLambdaExecutionRole"
$ENV_VARS = "Variables={COGNITO_USER_POOL_ID=us-east-1_QdUF837oq,COGNITO_CLIENT_ID=5646sm5qiponjhrlgo9l1h1ht4,DYNAMODB_USERS_TABLE=skillsync-users,DYNAMODB_COMPANIES_TABLE=skillsync-companies}"

$functions = @(
    @{Name="skillsync-get-profile"; File="get-profile.mjs"; Handler="get-profile.handler"},
    @{Name="skillsync-update-profile"; File="update-profile.mjs"; Handler="update-profile.handler"},
    @{Name="skillsync-get-preferences"; File="get-preferences.mjs"; Handler="get-preferences.handler"},
    @{Name="skillsync-update-preferences"; File="update-preferences.mjs"; Handler="update-preferences.handler"}
)

foreach ($func in $functions) {
    $FUNCTION_NAME = $func.Name
    $FILE_NAME = $func.File
    $HANDLER = $func.Handler
    $ZIP_NAME = $FILE_NAME.Replace(".mjs", ".zip")
    
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "Deploying $FUNCTION_NAME" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    # Create deployment package
    Write-Host "Packaging $FILE_NAME..." -ForegroundColor Yellow
    if (Test-Path $ZIP_NAME) {
        Remove-Item $ZIP_NAME
    }
    Compress-Archive -Path $FILE_NAME -DestinationPath $ZIP_NAME
    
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
            --zip-file fileb://$ZIP_NAME `
            --region $REGION | Out-Null
        
        Write-Host "Updating function configuration..." -ForegroundColor Cyan
        aws lambda update-function-configuration `
            --function-name $FUNCTION_NAME `
            --runtime nodejs20.x `
            --handler $HANDLER `
            --timeout 10 `
            --memory-size 256 `
            --environment $ENV_VARS `
            --region $REGION | Out-Null
    } else {
        # Create new function
        Write-Host "Creating new Lambda function..." -ForegroundColor Cyan
        aws lambda create-function `
            --function-name $FUNCTION_NAME `
            --runtime nodejs20.x `
            --role $ROLE_ARN `
            --handler $HANDLER `
            --zip-file fileb://$ZIP_NAME `
            --timeout 10 `
            --memory-size 256 `
            --environment $ENV_VARS `
            --region $REGION | Out-Null
    }
    
    Write-Host "✓ $FUNCTION_NAME deployed successfully!" -ForegroundColor Green
}

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "All Lambda functions deployed!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "`nDeployed functions:" -ForegroundColor Cyan
foreach ($func in $functions) {
    Write-Host "  - $($func.Name)" -ForegroundColor White
}
