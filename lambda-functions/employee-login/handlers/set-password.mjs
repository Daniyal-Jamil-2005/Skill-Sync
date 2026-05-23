import { CognitoIdentityProviderClient, AdminRespondToAuthChallengeCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { createHmac } from "crypto";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION || 'us-east-1' });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Calculate SECRET_HASH for Cognito
function calculateSecretHash(username, clientId, clientSecret) {
    const message = username + clientId;
    const hmac = createHmac('sha256', clientSecret);
    hmac.update(message);
    return hmac.digest('base64');
}

export async function handler(event) {
    console.log('Set password handler - Event:', JSON.stringify(event, null, 2));
    
    try {
        // Parse request body - handle both string and already-parsed object
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        const { username, session, new_password } = body;
        
        // Validate required fields
        if (!username || !session || !new_password) {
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
                        message: 'Username, session, and new password are required'
                    }
                })
            };
        }
        
        // Respond to NEW_PASSWORD_REQUIRED challenge
        const challengeParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            ClientId: process.env.COGNITO_CLIENT_ID,
            ChallengeName: 'NEW_PASSWORD_REQUIRED',
            Session: session,
            ChallengeResponses: {
                USERNAME: username,
                NEW_PASSWORD: new_password,
                SECRET_HASH: calculateSecretHash(username, process.env.COGNITO_CLIENT_ID, process.env.COGNITO_CLIENT_SECRET)
            }
        };
        
        const challengeResponse = await cognitoClient.send(new AdminRespondToAuthChallengeCommand(challengeParams));
        
        // Find user by username
        const userQueryParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            IndexName: 'username-index',
            KeyConditionExpression: 'username = :username',
            ExpressionAttributeValues: {
                ':username': username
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
        
        const userRecord = userQueryResult.Items[0];
        
        // Update password_temp flag
        const now = new Date().toISOString();
        const updateParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Key: {
                id: userRecord.id
            },
            UpdateExpression: 'SET password_temp = :false, updated_at = :now',
            ExpressionAttributeValues: {
                ':false': false,
                ':now': now
            }
        };
        
        await docClient.send(new UpdateCommand(updateParams));
        
        // Fetch employee profile for routing
        const employeeParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE,
            Key: {
                id: userRecord.id
            }
        };
        
        const employeeResult = await docClient.send(new GetCommand(employeeParams));
        const employeeRecord = employeeResult.Item || {};
        
        // Return tokens and routing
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
                    tokens: {
                        idToken: challengeResponse.AuthenticationResult.IdToken,
                        accessToken: challengeResponse.AuthenticationResult.AccessToken,
                        refreshToken: challengeResponse.AuthenticationResult.RefreshToken,
                        expiresIn: challengeResponse.AuthenticationResult.ExpiresIn
                    },
                    routing: {
                        redirect: `/employee/onboarding/step/${employeeRecord.onboarding_step || 1}`
                    }
                }
            })
        };
        
    } catch (error) {
        console.error('Set password error:', error);
        
        // Handle specific Cognito errors
        if (error.name === 'InvalidPasswordException') {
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
                        code: 'INVALID_PASSWORD',
                        message: 'Password does not meet requirements'
                    }
                })
            };
        }
        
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
                        code: 'INVALID_SESSION',
                        message: 'Session expired or invalid'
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
}
