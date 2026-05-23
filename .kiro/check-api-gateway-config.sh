#!/bin/bash

# SkillSync API Gateway Configuration Checker

API_ID="m7ewl1o5j3"
REGION="me-central-1"
EXPECTED_USER_POOL="me-central-1_PyAMLE0cu"

echo "🔍 Checking API Gateway Configuration"
echo "======================================"
echo ""

# Check 1: List all authorizers
echo "=== Check 1: Authorizers ==="
AUTHORIZERS=$(aws apigateway get-authorizers \
  --rest-api-id $API_ID \
  --region $REGION \
  --output json 2>&1)

if [ $? -ne 0 ]; then
  echo "❌ Failed to get authorizers"
  echo "$AUTHORIZERS"
  exit 1
fi

echo "$AUTHORIZERS" | jq -r '.items[] | "Name: \(.name)\nID: \(.id)\nType: \(.type)\nProvider ARNs: \(.providerARNs[])\nIdentity Source: \(.identitySource)\n"'

# Extract authorizer ID
AUTHORIZER_ID=$(echo "$AUTHORIZERS" | jq -r '.items[0].id')
AUTHORIZER_NAME=$(echo "$AUTHORIZERS" | jq -r '.items[0].name')
IDENTITY_SOURCE=$(echo "$AUTHORIZERS" | jq -r '.items[0].identitySource')

if [ -z "$AUTHORIZER_ID" ] || [ "$AUTHORIZER_ID" == "null" ]; then
  echo "❌ No authorizer found!"
  echo "   Create one with:"
  echo "   aws apigateway create-authorizer --rest-api-id $API_ID --name skillsync-cognito-authorizer --type COGNITO_USER_POOLS --provider-arns arn:aws:cognito-idp:$REGION:842382860634:userpool/$EXPECTED_USER_POOL --identity-source method.request.header.Authorization --region $REGION"
  exit 1
fi

echo "✅ Authorizer found: $AUTHORIZER_NAME (ID: $AUTHORIZER_ID)"

# Check identity source
if [ "$IDENTITY_SOURCE" == "method.request.header.Authorization" ]; then
  echo "✅ Identity source is correct: $IDENTITY_SOURCE"
else
  echo "⚠️  Identity source: $IDENTITY_SOURCE"
  echo "   Expected: method.request.header.Authorization"
  echo "   Fix with:"
  echo "   aws apigateway update-authorizer --rest-api-id $API_ID --authorizer-id $AUTHORIZER_ID --patch-operations op=replace,path=/identitySource,value=method.request.header.Authorization --region $REGION"
fi

echo ""

# Check 2: Get resources
echo "=== Check 2: Resources ==="
RESOURCES=$(aws apigateway get-resources \
  --rest-api-id $API_ID \
  --region $REGION \
  --output json)

# Find /admin/employees resource
EMPLOYEES_RESOURCE_ID=$(echo "$RESOURCES" | jq -r '.items[] | select(.path=="/admin/employees") | .id')

if [ -z "$EMPLOYEES_RESOURCE_ID" ] || [ "$EMPLOYEES_RESOURCE_ID" == "null" ]; then
  echo "❌ /admin/employees resource not found!"
  exit 1
fi

echo "✅ Found /admin/employees resource (ID: $EMPLOYEES_RESOURCE_ID)"
echo ""

# Check 3: Check GET method
echo "=== Check 3: GET /admin/employees Method ==="
GET_METHOD=$(aws apigateway get-method \
  --rest-api-id $API_ID \
  --resource-id $EMPLOYEES_RESOURCE_ID \
  --http-method GET \
  --region $REGION \
  --output json 2>&1)

if [ $? -ne 0 ]; then
  echo "❌ GET method not found"
else
  AUTH_TYPE=$(echo "$GET_METHOD" | jq -r '.authorizationType')
  AUTHORIZER_ID_ON_METHOD=$(echo "$GET_METHOD" | jq -r '.authorizerId')
  
  echo "Authorization Type: $AUTH_TYPE"
  echo "Authorizer ID: $AUTHORIZER_ID_ON_METHOD"
  
  if [ "$AUTH_TYPE" == "COGNITO_USER_POOLS" ]; then
    echo "✅ Authorization type is correct"
  else
    echo "❌ Authorization type should be COGNITO_USER_POOLS, got: $AUTH_TYPE"
    echo "   Fix with:"
    echo "   aws apigateway update-method --rest-api-id $API_ID --resource-id $EMPLOYEES_RESOURCE_ID --http-method GET --patch-operations op=replace,path=/authorizationType,value=COGNITO_USER_POOLS --region $REGION"
  fi
  
  if [ "$AUTHORIZER_ID_ON_METHOD" == "$AUTHORIZER_ID" ]; then
    echo "✅ Correct authorizer attached"
  else
    echo "❌ Wrong or no authorizer attached"
    echo "   Expected: $AUTHORIZER_ID"
    echo "   Got: $AUTHORIZER_ID_ON_METHOD"
    echo "   Fix with:"
    echo "   aws apigateway update-method --rest-api-id $API_ID --resource-id $EMPLOYEES_RESOURCE_ID --http-method GET --patch-operations op=replace,path=/authorizerId,value=$AUTHORIZER_ID --region $REGION"
  fi
fi

echo ""

# Check 4: Check POST method
echo "=== Check 4: POST /admin/employees Method ==="
POST_METHOD=$(aws apigateway get-method \
  --rest-api-id $API_ID \
  --resource-id $EMPLOYEES_RESOURCE_ID \
  --http-method POST \
  --region $REGION \
  --output json 2>&1)

if [ $? -ne 0 ]; then
  echo "❌ POST method not found"
else
  AUTH_TYPE=$(echo "$POST_METHOD" | jq -r '.authorizationType')
  AUTHORIZER_ID_ON_METHOD=$(echo "$POST_METHOD" | jq -r '.authorizerId')
  
  echo "Authorization Type: $AUTH_TYPE"
  echo "Authorizer ID: $AUTHORIZER_ID_ON_METHOD"
  
  if [ "$AUTH_TYPE" == "COGNITO_USER_POOLS" ]; then
    echo "✅ Authorization type is correct"
  else
    echo "❌ Authorization type should be COGNITO_USER_POOLS, got: $AUTH_TYPE"
    echo "   Fix with:"
    echo "   aws apigateway update-method --rest-api-id $API_ID --resource-id $EMPLOYEES_RESOURCE_ID --http-method POST --patch-operations op=replace,path=/authorizationType,value=COGNITO_USER_POOLS --region $REGION"
  fi
  
  if [ "$AUTHORIZER_ID_ON_METHOD" == "$AUTHORIZER_ID" ]; then
    echo "✅ Correct authorizer attached"
  else
    echo "❌ Wrong or no authorizer attached"
    echo "   Expected: $AUTHORIZER_ID"
    echo "   Got: $AUTHORIZER_ID_ON_METHOD"
    echo "   Fix with:"
    echo "   aws apigateway update-method --rest-api-id $API_ID --resource-id $EMPLOYEES_RESOURCE_ID --http-method POST --patch-operations op=replace,path=/authorizerId,value=$AUTHORIZER_ID --region $REGION"
  fi
fi

echo ""

# Check 5: Check deployment
echo "=== Check 5: Deployment Status ==="
DEPLOYMENTS=$(aws apigateway get-deployments \
  --rest-api-id $API_ID \
  --region $REGION \
  --output json)

LATEST_DEPLOYMENT=$(echo "$DEPLOYMENTS" | jq -r '.items[0]')
DEPLOYMENT_ID=$(echo "$LATEST_DEPLOYMENT" | jq -r '.id')
DEPLOYMENT_DATE=$(echo "$LATEST_DEPLOYMENT" | jq -r '.createdDate')

echo "Latest deployment ID: $DEPLOYMENT_ID"
echo "Deployed at: $(date -d @$DEPLOYMENT_DATE 2>/dev/null || date -r $DEPLOYMENT_DATE 2>/dev/null || echo $DEPLOYMENT_DATE)"

echo ""
echo "⚠️  If you made changes, deploy them with:"
echo "aws apigateway create-deployment --rest-api-id $API_ID --stage-name dev --description 'Deploy authorizer changes' --region $REGION"

echo ""
echo "======================================"
echo "Configuration check complete!"
