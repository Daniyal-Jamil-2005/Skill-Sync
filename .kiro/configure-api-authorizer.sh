#!/bin/bash

# SkillSync API Gateway Authorizer Configuration Script
# This script configures the Cognito authorizer for employee management endpoints

set -e

echo "🔐 SkillSync API Gateway Authorizer Configuration"
echo "=================================================="
echo ""

# Configuration
API_ID="m7ewl1o5j3"
REGION="me-central-1"
USER_POOL_ARN="arn:aws:cognito-idp:me-central-1:842382860634:userpool/me-central-1_PyAMLE0cu"
AUTHORIZER_NAME="skillsync-cognito-authorizer"

# Step 1: Check if authorizer exists
echo "📋 Step 1: Checking for existing authorizer..."
AUTHORIZER_ID=$(aws apigateway get-authorizers \
  --rest-api-id $API_ID \
  --region $REGION \
  --query "items[?name=='$AUTHORIZER_NAME'].id" \
  --output text)

if [ -z "$AUTHORIZER_ID" ]; then
  echo "Creating new Cognito authorizer..."
  AUTHORIZER_ID=$(aws apigateway create-authorizer \
    --rest-api-id $API_ID \
    --name $AUTHORIZER_NAME \
    --type COGNITO_USER_POOLS \
    --provider-arns $USER_POOL_ARN \
    --identity-source method.request.header.Authorization \
    --region $REGION \
    --query 'id' \
    --output text)
  echo "✓ Authorizer created: $AUTHORIZER_ID"
else
  echo "✓ Authorizer already exists: $AUTHORIZER_ID"
fi
echo ""

# Step 2: Get resource IDs
echo "📋 Step 2: Getting resource IDs..."
EMPLOYEES_RESOURCE=$(aws apigateway get-resources \
  --rest-api-id $API_ID \
  --region $REGION \
  --query 'items[?pathPart==`employees`].id' \
  --output text)

EMPLOYEE_ID_RESOURCE=$(aws apigateway get-resources \
  --rest-api-id $API_ID \
  --region $REGION \
  --query 'items[?pathPart==`{id}`].id' \
  --output text)

echo "✓ /admin/employees resource: $EMPLOYEES_RESOURCE"
echo "✓ /admin/employees/{id} resource: $EMPLOYEE_ID_RESOURCE"
echo ""

# Step 3: Attach authorizer to methods
echo "🔗 Step 3: Attaching authorizer to methods..."

# GET /admin/employees
echo "Configuring GET /admin/employees..."
aws apigateway update-method \
  --rest-api-id $API_ID \
  --resource-id $EMPLOYEES_RESOURCE \
  --http-method GET \
  --patch-operations op=replace,path=/authorizationType,value=COGNITO_USER_POOLS \
  --region $REGION > /dev/null

aws apigateway update-method \
  --rest-api-id $API_ID \
  --resource-id $EMPLOYEES_RESOURCE \
  --http-method GET \
  --patch-operations op=replace,path=/authorizerId,value=$AUTHORIZER_ID \
  --region $REGION > /dev/null
echo "✓ GET /admin/employees configured"

# POST /admin/employees
echo "Configuring POST /admin/employees..."
aws apigateway update-method \
  --rest-api-id $API_ID \
  --resource-id $EMPLOYEES_RESOURCE \
  --http-method POST \
  --patch-operations op=replace,path=/authorizationType,value=COGNITO_USER_POOLS \
  --region $REGION > /dev/null

aws apigateway update-method \
  --rest-api-id $API_ID \
  --resource-id $EMPLOYEES_RESOURCE \
  --http-method POST \
  --patch-operations op=replace,path=/authorizerId,value=$AUTHORIZER_ID \
  --region $REGION > /dev/null
echo "✓ POST /admin/employees configured"

if [ -n "$EMPLOYEE_ID_RESOURCE" ]; then
  # GET /admin/employees/{id}
  echo "Configuring GET /admin/employees/{id}..."
  aws apigateway update-method \
    --rest-api-id $API_ID \
    --resource-id $EMPLOYEE_ID_RESOURCE \
    --http-method GET \
    --patch-operations op=replace,path=/authorizationType,value=COGNITO_USER_POOLS \
    --region $REGION > /dev/null

  aws apigateway update-method \
    --rest-api-id $API_ID \
    --resource-id $EMPLOYEE_ID_RESOURCE \
    --http-method GET \
    --patch-operations op=replace,path=/authorizerId,value=$AUTHORIZER_ID \
    --region $REGION > /dev/null
  echo "✓ GET /admin/employees/{id} configured"

  # PUT /admin/employees/{id}
  echo "Configuring PUT /admin/employees/{id}..."
  aws apigateway update-method \
    --rest-api-id $API_ID \
    --resource-id $EMPLOYEE_ID_RESOURCE \
    --http-method PUT \
    --patch-operations op=replace,path=/authorizationType,value=COGNITO_USER_POOLS \
    --region $REGION > /dev/null

  aws apigateway update-method \
    --rest-api-id $API_ID \
    --resource-id $EMPLOYEE_ID_RESOURCE \
    --http-method PUT \
    --patch-operations op=replace,path=/authorizerId,value=$AUTHORIZER_ID \
    --region $REGION > /dev/null
  echo "✓ PUT /admin/employees/{id} configured"

  # DELETE /admin/employees/{id}
  echo "Configuring DELETE /admin/employees/{id}..."
  aws apigateway update-method \
    --rest-api-id $API_ID \
    --resource-id $EMPLOYEE_ID_RESOURCE \
    --http-method DELETE \
    --patch-operations op=replace,path=/authorizationType,value=COGNITO_USER_POOLS \
    --region $REGION > /dev/null

  aws apigateway update-method \
    --rest-api-id $API_ID \
    --resource-id $EMPLOYEE_ID_RESOURCE \
    --http-method DELETE \
    --patch-operations op=replace,path=/authorizerId,value=$AUTHORIZER_ID \
    --region $REGION > /dev/null
  echo "✓ DELETE /admin/employees/{id} configured"
fi

echo ""

# Step 4: Deploy API
echo "🚀 Step 4: Deploying API to 'dev' stage..."
aws apigateway create-deployment \
  --rest-api-id $API_ID \
  --stage-name dev \
  --description "Configured Cognito authorizer for employee endpoints" \
  --region $REGION > /dev/null
echo "✓ API deployed"
echo ""

# Step 5: Test
echo "✅ Configuration complete!"
echo ""
echo "🧪 Test your setup:"
echo ""
echo "1. Login to get a token:"
echo "   curl -X POST https://$API_ID.execute-api.$REGION.amazonaws.com/dev/api/auth/company/login \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"email\":\"your-email@example.com\",\"password\":\"YourPassword123!\"}'"
echo ""
echo "2. List employees (use token from step 1):"
echo "   curl -X GET https://$API_ID.execute-api.$REGION.amazonaws.com/dev/admin/employees \\"
echo "     -H 'Authorization: Bearer YOUR_TOKEN'"
echo ""
echo "3. Check Lambda logs:"
echo "   aws logs tail /aws/lambda/skillsync-admin-employees-api --follow --region $REGION"
echo ""
echo "📚 For more details, see: .kiro/AUTHENTICATION_FIX_GUIDE.md"
