import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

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
        
        // Return cognito_id (sub claim) and email
        return {
            cognito_id: payload.sub,
            email: payload.email
        };
    } catch (error) {
        console.error('Token extraction error:', error);
        throw new Error('Invalid token');
    }
}

// Validate profile update input
function validateInput(body) {
    const errors = [];
    
    // Validate display_name if provided
    if (body.display_name !== undefined) {
        if (typeof body.display_name !== 'string') {
            errors.push('display_name must be a string');
        } else if (body.display_name.trim() === '') {
            errors.push('display_name cannot be empty');
        } else if (body.display_name.length > 100) {
            errors.push('display_name must be 100 characters or less');
        }
    }
    
    // Validate profile_picture_url if provided
    if (body.profile_picture_url !== undefined && body.profile_picture_url !== null) {
        if (typeof body.profile_picture_url !== 'string') {
            errors.push('profile_picture_url must be a string');
        } else if (body.profile_picture_url.trim() !== '') {
            // Basic URL validation
            try {
                const url = new URL(body.profile_picture_url);
                if (url.protocol !== 'https:') {
                    errors.push('profile_picture_url must use HTTPS protocol');
                }
            } catch (e) {
                errors.push('profile_picture_url must be a valid URL');
            }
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
        
        // Validate input
        const validationErrors = validateInput(body);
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
                        message: 'User profile not found'
                    }
                })
            };
        }
        
        const user = userQueryResult.Items[0];
        
        // Build update expression dynamically
        const updateExpressions = [];
        const expressionAttributeNames = {};
        const expressionAttributeValues = {};
        
        if (body.display_name !== undefined) {
            updateExpressions.push('#display_name = :display_name');
            expressionAttributeNames['#display_name'] = 'display_name';
            expressionAttributeValues[':display_name'] = body.display_name.trim();
        }
        
        if (body.profile_picture_url !== undefined) {
            updateExpressions.push('#profile_picture_url = :profile_picture_url');
            expressionAttributeNames['#profile_picture_url'] = 'profile_picture_url';
            expressionAttributeValues[':profile_picture_url'] = body.profile_picture_url ? body.profile_picture_url.trim() : null;
        }
        
        // If no fields to update, return current profile
        if (updateExpressions.length === 0) {
            // Get company data
            const companyGetParams = {
                TableName: process.env.DYNAMODB_COMPANIES_TABLE,
                Key: {
                    id: user.company_id
                }
            };
            
            const companyGetResult = await docClient.send(new GetCommand(companyGetParams));
            const company = companyGetResult.Item || null;
            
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
                    data: {
                        id: user.id,
                        email: user.email,
                        display_name: user.display_name || user.email.split('@')[0],
                        role: user.role,
                        company_id: user.company_id,
                        company_name: company ? company.name : null,
                        org_code: company ? company.org_code : null,
                        profile_picture_url: user.profile_picture_url || null,
                        created_at: user.created_at
                    }
                })
            };
        }
        
        // Update user in DynamoDB
        const updateParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Key: {
                id: user.id
            },
            UpdateExpression: 'SET ' + updateExpressions.join(', '),
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: 'ALL_NEW'
        };
        
        const updateResult = await docClient.send(new UpdateCommand(updateParams));
        const updatedUser = updateResult.Attributes;
        
        // Get company data
        const companyGetParams = {
            TableName: process.env.DYNAMODB_COMPANIES_TABLE,
            Key: {
                id: updatedUser.company_id
            }
        };
        
        const companyGetResult = await docClient.send(new GetCommand(companyGetParams));
        const company = companyGetResult.Item || null;
        
        // Build profile response
        const profileData = {
            id: updatedUser.id,
            email: updatedUser.email,
            display_name: updatedUser.display_name || updatedUser.email.split('@')[0],
            role: updatedUser.role,
            company_id: updatedUser.company_id,
            company_name: company ? company.name : null,
            org_code: company ? company.org_code : null,
            profile_picture_url: updatedUser.profile_picture_url || null,
            created_at: updatedUser.created_at
        };
        
        // Return success response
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
                data: profileData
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
