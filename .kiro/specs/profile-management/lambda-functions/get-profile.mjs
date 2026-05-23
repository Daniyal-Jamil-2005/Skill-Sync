import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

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
                        message: 'User profile not found'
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
        
        // Build profile response
        const profileData = {
            id: user.id,
            email: user.email,
            display_name: user.display_name || user.email.split('@')[0], // Fallback to email prefix
            role: user.role,
            company_id: user.company_id,
            company_name: company ? company.name : null,
            org_code: company ? company.org_code : null,
            profile_picture_url: user.profile_picture_url || null,
            created_at: user.created_at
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
