# Configure CORS for API Gateway to allow frontend requests
# This script adds CORS headers to the existing API Gateway

$apiId = "xu1xmnaxu9"
$region = "us-east-1"

Write-Host "Configuring CORS for API Gateway: $apiId" -ForegroundColor Green

# Get all resources in the API
$resources = aws apigateway get-resources --rest-api-id $apiId --region $region --query 'items[*].{id:id,path:path}' --output json | ConvertFrom-Json

foreach ($resource in $resources) {
    $resourceId = $resource.id
    $resourcePath = $resource.path
    
    Write-Host "Processing resource: $resourcePath (ID: $resourceId)" -ForegroundColor Yellow
    
    # Check if OPTIONS method exists
    try {
        $existingMethod = aws apigateway get-method --rest-api-id $apiId --resource-id $resourceId --http-method OPTIONS --region $region 2>$null
        if ($existingMethod) {
            Write-Host "  OPTIONS method already exists, skipping..." -ForegroundColor Gray
            continue
        }
    } catch {
        # OPTIONS method doesn't exist, we'll create it
    }
    
    # Create OPTIONS method for CORS preflight
    try {
        aws apigateway put-method `
            --rest-api-id $apiId `
            --resource-id $resourceId `
            --http-method OPTIONS `
            --authorization-type NONE `
            --region $region
        
        # Create method response for OPTIONS
        aws apigateway put-method-response `
            --rest-api-id $apiId `
            --resource-id $resourceId `
            --http-method OPTIONS `
            --status-code 200 `
            --response-parameters "method.response.header.Access-Control-Allow-Headers=false,method.response.header.Access-Control-Allow-Methods=false,method.response.header.Access-Control-Allow-Origin=false" `
            --region $region
        
        # Create integration for OPTIONS (mock integration)
        aws apigateway put-integration `
            --rest-api-id $apiId `
            --resource-id $resourceId `
            --http-method OPTIONS `
            --type MOCK `
            --integration-http-method OPTIONS `
            --request-templates '{\"application/json\": \"{\\\"statusCode\\\": 200}\"}' `
            --region $region
        
        # Create integration response for OPTIONS
        aws apigateway put-integration-response `
            --rest-api-id $apiId `
            --resource-id $resourceId `
            --http-method OPTIONS `
            --status-code 200 `
            --response-parameters '{\"method.response.header.Access-Control-Allow-Headers\": \"\\\"Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token\\\"\", \"method.response.header.Access-Control-Allow-Methods\": \"\\\"GET,POST,PUT,DELETE,OPTIONS\\\"\", \"method.response.header.Access-Control-Allow-Origin\": \"\\\"http://localhost:5175\\\"\"}' `
            --region $region
        
        Write-Host "  ✓ Added OPTIONS method with CORS headers" -ForegroundColor Green
        
    } catch {
        Write-Host "  ✗ Failed to add OPTIONS method: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Also need to add CORS headers to existing methods
Write-Host "`nAdding CORS headers to existing methods..." -ForegroundColor Green

$methods = @("GET", "POST", "PUT", "DELETE")

foreach ($resource in $resources) {
    $resourceId = $resource.id
    $resourcePath = $resource.path
    
    foreach ($method in $methods) {
        try {
            # Check if method exists
            $existingMethod = aws apigateway get-method --rest-api-id $apiId --resource-id $resourceId --http-method $method --region $region 2>$null
            if ($existingMethod) {
                # Update method response to include CORS headers
                try {
                    aws apigateway update-method-response `
                        --rest-api-id $apiId `
                        --resource-id $resourceId `
                        --http-method $method `
                        --status-code 200 `
                        --patch-ops "op=add,path=/responseParameters/method.response.header.Access-Control-Allow-Origin,value=false" `
                        --region $region 2>$null
                } catch {
                    # Header might already exist
                }
                
                # Update integration response to set CORS header value
                try {
                    aws apigateway update-integration-response `
                        --rest-api-id $apiId `
                        --resource-id $resourceId `
                        --http-method $method `
                        --status-code 200 `
                        --patch-ops "op=add,path=/responseParameters/method.response.header.Access-Control-Allow-Origin,value='http://localhost:5175'" `
                        --region $region 2>$null
                } catch {
                    # Might already be configured
                }
                
                Write-Host "  ✓ Updated $method $resourcePath" -ForegroundColor Green
            }
        } catch {
            # Method doesn't exist, skip
        }
    }
}

# Deploy the changes
Write-Host "`nDeploying API changes..." -ForegroundColor Green
aws apigateway create-deployment --rest-api-id $apiId --stage-name prod --region $region

Write-Host "`n✓ CORS configuration complete!" -ForegroundColor Green
Write-Host "The API should now accept requests from http://localhost:5175" -ForegroundColor Yellow