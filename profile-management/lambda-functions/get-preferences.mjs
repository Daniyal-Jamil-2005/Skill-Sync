import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Default preferences
const DEFAULT_PREFERENCES = {
    dashboard_density: 'comfortable',
    default_landing_tab: 'dashboard',
    email_notifications: true,
    inapp_notifications: true,
    theme: 'system'
};

// Extract user identity from JWT token
function extractUserFromToken(event) {
    try {
        // Get token from Authorization header
        const authHeader = event.headers.Authorization || event.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new Error('Missing or invalid Authorization header');
        }
        
        // Extract token
        const token = authHeader.substring(7);
        
        // Decode JWT (without verification - API Gateway already verified)
        const payload = JSON.parse(
            Buffer.from(token.split('.')[1], 'base64').toString()
        );
        
        // Return cognito_id (sub claim)
        return {
            cognito_id: payload.sub,
            email: payload.email
        };
    } catch (error) {
        console.error('Token extraction error:', error);
        throw new Error('Invalid token');
    }
}

export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    // Handle OPTIONS request for CORS preflight
    if (event.httpMethod === 'OPTIONS' || event.requestContext?.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'GET,OPTIONS'
            },
            body: ''
        };
    }
    
    try {
        // Extract user identity from token
        const tokenUser = extractUserFromToken(event);
        console.log('Token user:', tokenUser);
        
        // Query user from DynamoDB by cognito_id using GSI
        const userQueryParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            IndexName: 'cognito_id-index',
            KeyConditionExpression: 'cognito_id = :cognito_id',
            ExpressionAttributeValues: {
                ':cognito_id': tokenUser.cognito_id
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
                    'Access-Control-Allow-Methods': 'GET,OPTIONS'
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
        
        // Get preferences from user record or use defaults
        const preferences = user.preferences || {};
        
        // Merge with defaults to ensure all fields are present
        const preferencesData = {
            dashboard_density: preferences.dashboard_density || DEFAULT_PREFERENCES.dashboard_density,
            default_landing_tab: preferences.default_landing_tab || DEFAULT_PREFERENCES.default_landing_tab,
            email_notifications: preferences.email_notifications !== undefined ? preferences.email_notifications : DEFAULT_PREFERENCES.email_notifications,
            inapp_notifications: preferences.inapp_notifications !== undefined ? preferences.inapp_notifications : DEFAULT_PREFERENCES.inapp_notifications,
            theme: preferences.theme || DEFAULT_PREFERENCES.theme
        };
        
        // Return success response
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'GET,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                data: preferencesData
            })
        };
        
    } catch (error) {
        console.error('Error:', error);
        
        // Handle token errors
        if (error.message === 'Invalid token' || error.message === 'Missing or invalid Authorization header') {
            return {
                statusCode: 401,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'GET,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'UNAUTHORIZED',
                        message: 'Invalid or expired token'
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
                'Access-Control-Allow-Methods': 'GET,OPTIONS'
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
