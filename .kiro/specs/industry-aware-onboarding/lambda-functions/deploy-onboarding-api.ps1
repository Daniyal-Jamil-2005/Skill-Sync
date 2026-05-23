# Deploy onboarding-api Lambda function
Write-Host "Deploying onboarding-api Lambda function..." -ForegroundColor Cyan

# Create deployment package
Write-Host "Creating deployment package..." -ForegroundColor Yellow
if (Test-Path "onboarding-api.zip") {
    Remove-Item "onboarding-api.zip"
}

# Zip the function and node_modules
Compress-Archive -Path onboarding-api.mjs,node_modules -DestinationPath onboarding-api.zip -Force

Write-Host "✓ Deployment package created" -ForegroundColor Green

# Check if Lambda function exists
Write-Host "Checking if Lambda function exists..." -ForegroundColor Yellow
$functionExists = aws lambda get-function --function-name skillsync-onboarding-api --region us-east-1 2>&1

if ($LASTEXITCODE -eq 0) {
    # Update existing function
    Write-Host "Updating existing Lambda function..." -ForegroundColor Yellow
    aws lambda update-function-code `
        --function-name skillsync-onboarding-api `
        --zip-file fileb://onboarding-api.zip `
        --region us-east-1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Lambda function updated successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to update Lambda function" -ForegroundColor Red
        exit 1
    }
} else {
    # Create new function
    Write-Host "Creating new Lambda function..." -ForegroundColor Yellow
    
    # Get Lambda execution role ARN
    $roleArn = aws iam get-role --role-name SkillSyncLambdaRole --query 'Role.Arn' --output text 2>&1
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Lambda execution role not found. Creating role..." -ForegroundColor Yellow
        
        # Create trust policy
        $trustPolicy = @"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
"@
        
        Set-Content -Path "trust-policy.json" -Value $trustPolicy
        
        # Create role
        aws iam create-role `
            --role-name SkillSyncLambdaRole `
            --assume-role-policy-document file://trust-policy.json
        
        # Attach policies
        aws iam attach-role-policy `
            --role-name SkillSyncLambdaRole `
            --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
        
        aws iam attach-role-policy `
            --role-name SkillSyncLambdaRole `
            --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess
        
        # Wait for role to be available
        Start-Sleep -Seconds 10
        
        $roleArn = aws iam get-role --role-name SkillSyncLambdaRole --query 'Role.Arn' --output text
    }
    
    Write-Host "Using role: $roleArn" -ForegroundColor Gray
    
    # Get Cognito User Pool ID and Client ID
    $userPoolId = aws cognito-idp list-user-pools --max-results 10 --region us-east-1 --query "UserPools[?Name=='skillsync-company-pool'].Id" --output text
    $clientId = aws cognito-idp list-user-pool-clients --user-pool-id $userPoolId --region us-east-1 --query "UserPoolClients[0].ClientId" --output text
    
    # Create Lambda function
    aws lambda create-function `
        --function-name skillsync-onboarding-api `
        --runtime nodejs20.x `
        --role $roleArn `
        --handler onboarding-api.handler `
        --zip-file fileb://onboarding-api.zip `
        --timeout 30 `
        --memory-size 512 `
        --environment "Variables={AWS_REGION=us-east-1,INDUSTRY_TEMPLATES_TABLE=skillsync-industry-templates,COMPANIES_TABLE=skillsync-companies,COGNITO_USER_POOL_ID=$userPoolId,COGNITO_CLIENT_ID=$clientId}" `
        --region us-east-1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Lambda function created successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to create Lambda function" -ForegroundColor Red
        exit 1
    }
}

Write-Host "`n✓ Deployment complete!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "  1. Configure API Gateway routes for this Lambda function" -ForegroundColor Gray
Write-Host "  2. Test the endpoints with Postman or curl" -ForegroundColor Gray
