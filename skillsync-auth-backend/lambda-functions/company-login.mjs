import { CognitoIdentityProviderClient, AdminInitiateAuthCommand, AdminGetUserCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { createHmac } from "crypto";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Calculate SECRET_HASH for Cognito
function calculateSecretHash(username, clientId, clientSecret) {
    const message = username + clientId;
    const hmac = createHmac('sha256', clientSecret);
    hmac.update(message);
    return hmac.digest('base64');
}

export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    try {
        // Parse request body - handle both string and already-parsed object
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        const { email, password } = body;
        
        // Validate required fields
        if (!email || !password) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Email and password are required'
                    }
                })
            };
        }
        
        // Authenticate with Cognito
        const authParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            ClientId: process.env.COGNITO_CLIENT_ID,
            AuthFlow: 'ADMIN_USER_PASSWORD_AUTH',
            AuthParameters: {
                USERNAME: email,
                PASSWORD: password,
                SECRET_HASH: calculateSecretHash(email, process.env.COGNITO_CLIENT_ID, process.env.COGNITO_CLIENT_SECRET)
            }
        };
        
        const authResponse = await cognitoClient.send(new AdminInitiateAuthCommand(authParams));
        
        // Get user attributes from Cognito
        const getUserParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            Username: email
        };
        
        const userResponse = await cognitoClient.send(new AdminGetUserCommand(getUserParams));
        
        // Extract custom attributes
        const attributes = {};
        userResponse.UserAttributes.forEach(attr => {
            attributes[attr.Name] = attr.Value;
        });
        
        // Verify user is admin
        if (attributes['custom:role'] !== 'admin') {
            return {
                statusCode: 403,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'FORBIDDEN',
                        message: 'Access denied. Admin role required.'
                    }
                })
            };
        }
        
        // Query user from DynamoDB by email
        const userQueryParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            IndexName: 'email-index',
            KeyConditionExpression: 'email = :email',
            ExpressionAttributeValues: {
                ':email': email
            }
        };
        
        const userQueryResult = await docClient.send(new QueryCommand(userQueryParams));
        
        if (!userQueryResult.Items || userQueryResult.Items.length === 0) {
            return {
                statusCode: 404,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'USER_NOT_FOUND',
                        message: 'User not found'
                    }
                })
            };
        }
        
        const user = userQueryResult.Items[0];
        
        // Get company from DynamoDB
        const companyGetParams = {
            TableName: process.env.DYNAMODB_COMPANIES_TABLE,
            Key: {
                id: user.company_id
            }
        };
        
        const companyGetResult = await docClient.send(new GetCommand(companyGetParams));
        const company = companyGetResult.Item || null;
        
        // Update last_login timestamp
        const now = new Date().toISOString();
        const updateParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Key: {
                id: user.id
            },
            UpdateExpression: 'SET last_login = :now',
            ExpressionAttributeValues: {
                ':now': now
            }
        };
        
        await docClient.send(new UpdateCommand(updateParams));
        
        // Return success response with tokens and user profile
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                data: {
                    idToken: authResponse.AuthenticationResult.IdToken,
                    accessToken: authResponse.AuthenticationResult.AccessToken,
                    refreshToken: authResponse.AuthenticationResult.RefreshToken,
                    expiresIn: authResponse.AuthenticationResult.ExpiresIn,
                    user: {
                        id: user.id,
                        email: user.email,
                        role: 'admin',
                        companyId: user.company_id,
                        companyName: company ? company.name : null,
                        orgCode: company ? company.org_code : null,
                        industry: company ? company.industry : null
                    }
                }
            })
        };
        
    } catch (error) {
        console.error('Error:', error);
        
        // Handle specific Cognito errors
        if (error.name === 'NotAuthorizedException') {
            return {
                statusCode: 401,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'INVALID_CREDENTIALS',
                        message: 'Invalid email or password'
                    }
                })
            };
        }
        
        if (error.name === 'UserNotFoundException') {
            return {
                statusCode: 401,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'INVALID_CREDENTIALS',
                        message: 'Invalid email or password'
                    }
                })
            };
        }
        
        // Generic error response
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred. Please try again.'
                }
            })
        };
    }
};
