#!/bin/bash

# SkillSync Employee Management - Quick Deployment Script
# This script helps deploy the employee management Lambda function
# No email service required - credentials are shared manually via UI

set -e

echo "🚀 SkillSync Employee Management Deployment"
echo "==========================================="
echo ""

# Configuration
REGION="us-east-1"
FUNCTION_NAME="skillsync-admin-employees-api"
ROLE_NAME="skillsync-lambda-execution-role"
API_ID="m7ewl1o5j3"

# Get AWS Account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "✓ AWS Account ID: $ACCOUNT_ID"
echo ""

# Step 1: Package and deploy Lambda
echo "📦 Step 1: Packaging Lambda Function"
echo "------------------------------------"

cd "skill sync company dashboard back end"
zip -q admin-employees-api.zip admin-employees-api.mjs
echo "✓ Lambda function packaged"
echo ""

# Check if Lambda exists
if aws lambda get-function --function-name $FUNCTION_NAME --region $REGION &> /dev/null; then
  echo "Updating existing Lambda function..."
  aws lambda update-function-code \
    --function-name $FUNCTION_NAME \
    --zip-file fileb://admin-employees-api.zip \
    --region $REGION
  
  echo "Updating environment variables..."
  aws lambda update-function-configuration \
    --function-name $FUNCTION_NAME \
    --environment Variables="{
      AWS_REGION=$REGION,
      COGNITO_USER_POOL_ID=us-east-1_<NEW_POOL_ID>,
      COGNITO_CLIENT_ID=<NEW_CLIENT_ID>,
      DYNAMODB_COMPANIES_TABLE=skillsync-companies,
      DYNAMODB_USERS_TABLE=skillsync-users
    }" \
    --region $REGION
  
  echo "✓ Lambda function updated"
else
  echo "Creating new Lambda function..."
  aws lambda create-function \
    --function-name $FUNCTION_NAME \
    --runtime nodejs20.x \
    --role arn:aws:iam::$ACCOUNT_ID:role/$ROLE_NAME \
    --handler admin-employees-api.handler \
    --zip-file fileb://admin-employees-api.zip \
    --timeout 30 \
    --memory-size 512 \
    --region $REGION \
    --environment Variables="{
      AWS_REGION=$REGION,
      COGNITO_USER_POOL_ID=us-east-1_<NEW_POOL_ID>,
      COGNITO_CLIENT_ID=<NEW_CLIENT_ID>,
      DYNAMODB_COMPANIES_TABLE=skillsync-companies,
      DYNAMODB_USERS_TABLE=skillsync-users
    }"
  
  echo "✓ Lambda function created"
fi

cd ..
echo ""

# Step 2: API Gateway setup
echo "🌐 Step 2: Setting up API Gateway Routes"
echo "----------------------------------------"

# Get root resource ID
ROOT_ID=$(aws apigateway get-resources \
  --rest-api-id $API_ID \
  --region $REGION \
  --query 'items[?path==`/`].id' \
  --output text)

echo "Root resource ID: $ROOT_ID"

# Create /admin resource if it doesn't exist
ADMIN_RESOURCE=$(aws apigateway get-resources \
  --rest-api-id $API_ID \
  --region $REGION \
  --query 'items[?pathPart==`admin`].id' \
  --output text)

if [ -z "$ADMIN_RESOURCE" ]; then
  echo "Creating /admin resource..."
  ADMIN_RESOURCE=$(aws apigateway create-resource \
    --rest-api-id $API_ID \
    --parent-id $ROOT_ID \
    --path-part admin \
    --region $REGION \
    --query 'id' \
    --output text)
  echo "✓ /admin resource created: $ADMIN_RESOURCE"
else
  echo "✓ /admin resource exists: $ADMIN_RESOURCE"
fi

# Create /admin/employees resource if it doesn't exist
EMPLOYEES_RESOURCE=$(aws apigateway get-resources \
  --rest-api-id $API_ID \
  --region $REGION \
  --query 'items[?pathPart==`employees`].id' \
  --output text)

if [ -z "$EMPLOYEES_RESOURCE" ]; then
  echo "Creating /admin/employees resource..."
  EMPLOYEES_RESOURCE=$(aws apigateway create-resource \
    --rest-api-id $API_ID \
    --parent-id $ADMIN_RESOURCE \
    --path-part employees \
    --region $REGION \
    --query 'id' \
    --output text)
  echo "✓ /admin/employees resource created: $EMPLOYEES_RESOURCE"
else
  echo "✓ /admin/employees resource exists: $EMPLOYEES_RESOURCE"
fi

echo ""
echo "⚠️  Manual steps required for API Gateway:"
echo "1. Add POST and GET methods to /admin/employees"
echo "2. Configure Cognito authorizer"
echo "3. Set up Lambda integration"
echo "4. Enable CORS"
echo "5. Deploy to 'dev' stage"
echo ""
echo "See EMPLOYEE_MANAGEMENT_DEPLOYMENT.md for detailed instructions"
echo ""

# Step 3: Test
echo "🧪 Step 3: Testing"
echo "------------------"
echo "After completing API Gateway setup, test with:"
echo ""
echo "# Get JWT token"
echo "curl -X POST https://$API_ID.execute-api.$REGION.amazonaws.com/dev/api/auth/company/login \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"email\":\"admin@company.com\",\"password\":\"YourPassword123!\"}'"
echo ""
echo "# Create employee"
echo "curl -X POST https://$API_ID.execute-api.$REGION.amazonaws.com/dev/admin/employees \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -H 'Authorization: Bearer YOUR_TOKEN' \\"
echo "  -d '{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"john.doe@company.com\",\"role\":\"Engineer\",\"department\":\"Engineering\",\"officialSkills\":[{\"name\":\"React\",\"category\":\"technical\",\"proficiency\":\"intermediate\"}]}'"
echo ""

echo "✅ Deployment script complete!"
echo ""
echo "Next steps:"
echo "1. Complete API Gateway configuration (see deployment guide)"
echo "2. Test employee creation with curl"
echo "3. Test frontend UI"
echo "4. Use Credentials tab to share employee login info"
