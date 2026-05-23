import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import jwt from "jsonwebtoken";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export async function handler(event) {
    console.log('Get current user handler - Event:', JSON.stringify(event, null, 2));
    
    try {
        // Extract and decode token from Authorization header
        const authHeader = event.headers?.Authorization || event.headers?.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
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
                        message: 'Authorization token required'
                    }
                })
            };
        }
        
        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        
        // Decode token (without verification - Cognito already verified it)
        const decoded = jwt.decode(token);
        
        if (!decoded || !decoded['custom:employee_id']) {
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
                        code: 'INVALID_TOKEN',
                        message: 'Invalid token format'
                    }
                })
            };
        }
        
        const employeeId = decoded['custom:employee_id'];
        
        // Fetch user from skillsync-users
        const userParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Key: {
                id: employeeId
            }
        };
        
        const userResult = await docClient.send(new GetCommand(userParams));
        
        if (!userResult.Item) {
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
        
        const userRecord = userResult.Item;
        
        // Fetch employee from skillsync-employees
        const employeeParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE,
            Key: {
                id: employeeId
            }
        };
        
        const employeeResult = await docClient.send(new GetCommand(employeeParams));
        const employeeRecord = employeeResult.Item || {};
        
        // Return merged profile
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
                data: {
                    ...userRecord,
                    ...employeeRecord
                }
            })
        };
        
    } catch (error) {
        console.error('Get current user error:', error);
        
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
}
