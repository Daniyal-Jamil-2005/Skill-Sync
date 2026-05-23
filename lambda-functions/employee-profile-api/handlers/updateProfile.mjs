import { docClient, UpdateCommand } from '../../shared/dynamodb-client.mjs';

export async function handler(event) {
    console.log('UpdateProfile handler - Event:', JSON.stringify(event, null, 2));
    
    try {
        // Extract employee_id from token (API Gateway Cognito authorizer injects claims)
        const claims = event.requestContext?.authorizer?.claims;
        if (!claims || !claims['custom:employee_id']) {
            return {
                statusCode: 401,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'UNAUTHORIZED',
                        message: 'Authentication required'
                    }
                })
            };
        }
        
        const employee_id = claims['custom:employee_id'];
        
        // Parse request body
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        const now = new Date().toISOString();
        
        // Build update expression for allowed fields only
        let updateExpression = 'SET updated_at = :now';
        let expressionAttributeValues = {
            ':now': now
        };
        let expressionAttributeNames = {};
        
        // Allow updates to: first_name, last_name, avatar_url, weekly_capacity_hours, preference_task_types
        if (body.first_name !== undefined) {
            updateExpression += ', first_name = :firstName';
            expressionAttributeValues[':firstName'] = body.first_name;
        }
        
        if (body.last_name !== undefined) {
            updateExpression += ', last_name = :lastName';
            expressionAttributeValues[':lastName'] = body.last_name;
        }
        
        if (body.avatar_url !== undefined) {
            updateExpression += ', avatar_url = :avatarUrl';
            expressionAttributeValues[':avatarUrl'] = body.avatar_url;
        }
        
        if (body.weekly_capacity_hours !== undefined) {
            // Validate weekly_capacity_hours
            if (typeof body.weekly_capacity_hours !== 'number' || body.weekly_capacity_hours <= 0) {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                        'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                    },
                    body: JSON.stringify({
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Weekly capacity hours must be a positive number'
                        }
                    })
                };
            }
            
            if (body.weekly_capacity_hours > 80) {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                        'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                    },
                    body: JSON.stringify({
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Weekly capacity hours cannot exceed 80 hours'
                        }
                    })
                };
            }
            
            updateExpression += ', weekly_capacity_hours = :weeklyCapacity';
            expressionAttributeValues[':weeklyCapacity'] = body.weekly_capacity_hours;
        }
        
        if (body.preference_task_types !== undefined) {
            // Validate preference_task_types is an array
            if (!Array.isArray(body.preference_task_types)) {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                        'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                    },
                    body: JSON.stringify({
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'Preference task types must be an array'
                        }
                    })
                };
            }
            
            updateExpression += ', preference_task_types = :preferenceTaskTypes';
            expressionAttributeValues[':preferenceTaskTypes'] = body.preference_task_types;
        }
        
        // Update verification_sources if provided
        if (body.verification_sources !== undefined) {
            // Validate GitHub URL is still present if updating verification sources
            if (!body.verification_sources.github_url) {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                        'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                    },
                    body: JSON.stringify({
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: 'GitHub URL is required'
                        }
                    })
                };
            }
            
            updateExpression += ', verification_sources = :verificationSources';
            expressionAttributeValues[':verificationSources'] = body.verification_sources;
        }
        
        // Update employee record
        const updateParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE || 'skillsync-employees',
            Key: {
                id: employee_id
            },
            UpdateExpression: updateExpression,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: 'ALL_NEW'
        };
        
        if (Object.keys(expressionAttributeNames).length > 0) {
            updateParams.ExpressionAttributeNames = expressionAttributeNames;
        }
        
        const result = await docClient.send(new UpdateCommand(updateParams));
        
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                profile: result.Attributes
            })
        };
        
    } catch (error) {
        console.error('UpdateProfile error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred while updating profile'
                }
            })
        };
    }
}