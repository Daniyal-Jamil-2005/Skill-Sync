import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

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

// Validate preference values
function validatePreferences(body) {
    const errors = [];
    
    // Validate dashboard_density
    if (body.dashboard_density !== undefined) {
        if (!['compact', 'comfortable'].includes(body.dashboard_density)) {
            errors.push('dashboard_density must be "compact" or "comfortable"');
        }
    }
    
    // Validate theme
    if (body.theme !== undefined) {
        if (!['light', 'dark', 'system'].includes(body.theme)) {
            errors.push('theme must be "light", "dark", or "system"');
        }
    }
    
    // Validate email_notifications
    if (body.email_notifications !== undefined) {
        if (typeof body.email_notifications !== 'boolean') {
            errors.push('email_notifications must be a boolean');
        }
    }
    
    // Validate inapp_notifications
    if (body.inapp_notifications !== undefined) {
        if (typeof body.inapp_notifications !== 'boolean') {
            errors.push('inapp_notifications must be a boolean');
        }
    }
    
    // Validate default_landing_tab
    if (body.default_landing_tab !== undefined) {
        if (typeof body.default_landing_tab !== 'string' || body.default_landing_tab.trim() === '') {
            errors.push('default_landing_tab must be a non-empty string');
        }
    }
    
    return errors;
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
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
            },
            body: ''
        };
    }
    
    try {
        // Extract user identity from token
        const tokenUser = extractUserFromToken(event);
        console.log('Token user:', tokenUser);
        
        // Parse request body
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        // Validate preferences
        const validationErrors = validatePreferences(body);
        if (validationErrors.length > 0) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: validationErrors.join(', '),
                        details: validationErrors
                    }
                })
            };
        }
        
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
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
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
        
        // Get existing preferences or use defaults
        const existingPreferences = user.preferences || {};
        
        // Merge new preferences with existing ones
        const updatedPreferences = {
            dashboard_density: body.dashboard_density !== undefined ? body.dashboard_density : (existingPreferences.dashboard_density || DEFAULT_PREFERENCES.dashboard_density),
            default_landing_tab: body.default_landing_tab !== undefined ? body.default_landing_tab : (existingPreferences.default_landing_tab || DEFAULT_PREFERENCES.default_landing_tab),
            email_notifications: body.email_notifications !== undefined ? body.email_notifications : (existingPreferences.email_notifications !== undefined ? existingPreferences.email_notifications : DEFAULT_PREFERENCES.email_notifications),
            inapp_notifications: body.inapp_notifications !== undefined ? body.inapp_notifications : (existingPreferences.inapp_notifications !== undefined ? existingPreferences.inapp_notifications : DEFAULT_PREFERENCES.inapp_notifications),
            theme: body.theme !== undefined ? body.theme : (existingPreferences.theme || DEFAULT_PREFERENCES.theme)
        };
        
        // Update preferences in DynamoDB
        const updateParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Key: {
                id: user.id
            },
            UpdateExpression: 'SET preferences = :preferences',
            ExpressionAttributeValues: {
                ':preferences': updatedPreferences
            },
            ReturnValues: 'ALL_NEW'
        };
        
        await docClient.send(new UpdateCommand(updateParams));
        
        // Return success response with updated preferences
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                data: updatedPreferences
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
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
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
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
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
