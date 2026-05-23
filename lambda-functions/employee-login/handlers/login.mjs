import { CognitoIdentityProviderClient, AdminInitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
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
    console.log('Login handler - Event:', JSON.stringify(event, null, 2));
    
    try {
        // Parse request body - handle both string and already-parsed object
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        const { username, org_code, password } = body;
        
        // Validate required fields
        if (!username || !org_code || !password) {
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
                        message: 'Username, organization code, and password are required'
                    }
                })
            };
        }
        
        // 1. Find user by username using GSI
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
                        message: 'Invalid credentials'
                    }
                })
            };
        }
        
        const userRecord = userQueryResult.Items[0];
        
        // Verify role is employee
        if (userRecord.role !== 'employee') {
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
                        message: 'Access denied. Employee role required.'
                    }
                })
            };
        }
        
        // 2. Verify org_code matches company
        const companyQueryParams = {
            TableName: process.env.DYNAMODB_COMPANIES_TABLE,
            Key: {
                id: userRecord.company_id
            }
        };
        
        const companyResult = await docClient.send(new GetCommand(companyQueryParams));
        
        if (!companyResult.Item || companyResult.Item.org_code !== org_code) {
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
                        message: 'Invalid credentials'
                    }
                })
            };
        }
        
        const company = companyResult.Item;
        
        // 3. Check account status
        if (userRecord.status === 'suspended') {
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
                        code: 'ACCOUNT_SUSPENDED',
                        message: 'Account suspended. Contact your admin.'
                    }
                })
            };
        }
        
        // 4. Authenticate with Cognito
        const authParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            ClientId: process.env.COGNITO_CLIENT_ID,
            AuthFlow: 'ADMIN_USER_PASSWORD_AUTH',
            AuthParameters: {
                USERNAME: username,
                PASSWORD: password,
                SECRET_HASH: calculateSecretHash(username, process.env.COGNITO_CLIENT_ID, process.env.COGNITO_CLIENT_SECRET)
            }
        };
        
        const authResponse = await cognitoClient.send(new AdminInitiateAuthCommand(authParams));
        
        // 5. Handle NEW_PASSWORD_REQUIRED challenge
        if (authResponse.ChallengeName === 'NEW_PASSWORD_REQUIRED') {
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
                    challenge: 'NEW_PASSWORD_REQUIRED',
                    session: authResponse.Session,
                    username: username
                })
            };
        }
        
        // 6. Fetch employee profile
        const employeeParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE,
            Key: {
                id: userRecord.id
            }
        };
        
        const employeeResult = await docClient.send(new GetCommand(employeeParams));
        const employeeRecord = employeeResult.Item || {};
        
        // 7. Update last_login and status
        const now = new Date().toISOString();
        const updateParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Key: {
                id: userRecord.id
            },
            UpdateExpression: 'SET last_login = :now, #status = :status',
            ExpressionAttributeNames: {
                '#status': 'status'
            },
            ExpressionAttributeValues: {
                ':now': now,
                ':status': 'active'
            }
        };
        
        await docClient.send(new UpdateCommand(updateParams));
        
        // 8. Return tokens + profile + routing
        const idToken = authResponse.AuthenticationResult.IdToken;
        const userDataForUrl = encodeURIComponent(JSON.stringify({
            id: userRecord.id,
            username: userRecord.username,
            first_name: employeeRecord.first_name || '',
            last_name: employeeRecord.last_name || '',
            department_name: employeeRecord.department_name || '',
            company_id: userRecord.company_id
        }));
        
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
                        idToken: authResponse.AuthenticationResult.IdToken,
                        accessToken: authResponse.AuthenticationResult.AccessToken,
                        refreshToken: authResponse.AuthenticationResult.RefreshToken,
                        expiresIn: authResponse.AuthenticationResult.ExpiresIn
                    },
                    user: {
                        id: userRecord.id,
                        username: userRecord.username,
                        role: 'employee',
                        companyId: userRecord.company_id,
                        companyName: company.name,
                        ...employeeRecord
                    },
                    routing: {
                        onboarding_complete: userRecord.onboarding_complete,
                        onboarding_step: employeeRecord.onboarding_step || 1,
                        redirect: userRecord.onboarding_complete
                            ? `http://localhost:5175/dashboard?token=${idToken}&user=${userDataForUrl}`
                            : `http://localhost:5175/?token=${idToken}&user=${userDataForUrl}`
                    }
                }
            })
        };
        
    } catch (error) {
        console.error('Login error:', error);
        
        // Handle specific Cognito errors
        if (error.name === 'NotAuthorizedException' || error.name === 'UserNotFoundException') {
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
                        message: 'Invalid credentials'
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
