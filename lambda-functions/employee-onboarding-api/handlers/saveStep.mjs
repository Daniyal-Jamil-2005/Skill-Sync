import { docClient, GetCommand, UpdateCommand, QueryCommand } from '../../shared/dynamodb-client.mjs';
import { decodeToken } from '../../shared/token-decoder.mjs';

export async function handler(event) {
    console.log('SaveStep handler - Event:', JSON.stringify(event, null, 2));
    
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
        
        // Extract step number from path parameters
        const stepNumber = parseInt(event.pathParameters?.step);
        
        if (!stepNumber || stepNumber < 1 || stepNumber > 3) {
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
                        message: 'Invalid step number. Must be 1, 2, or 3.'
                    }
                })
            };
        }
        
        const now = new Date().toISOString();
        let updateExpression = 'SET onboarding_step = :nextStep, updated_at = :now';
        let expressionAttributeValues = {
            ':nextStep': stepNumber + 1,
            ':now': now
        };
        let expressionAttributeNames = {};
        
        // Step 1: Profile information
        if (stepNumber === 1) {
            const { first_name, last_name, avatar_url } = body;
            
            // Validate required fields
            if (!first_name || !last_name) {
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
                            message: 'First name and last name are required'
                        }
                    })
                };
            }
            
            updateExpression += ', first_name = :firstName, last_name = :lastName';
            expressionAttributeValues[':firstName'] = first_name;
            expressionAttributeValues[':lastName'] = last_name;
            
            if (avatar_url) {
                updateExpression += ', avatar_url = :avatarUrl';
                expressionAttributeValues[':avatarUrl'] = avatar_url;
            }
        }
        
        // Step 2: Skills and verification sources
        if (stepNumber === 2) {
            const { self_declared_skills, flagged_skills, verification_sources } = body;
            
            // Validate GitHub URL is required
            if (!verification_sources?.github_url) {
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
            
            // Validate GitHub URL format
            const githubUrlPattern = /^https?:\/\/(www\.)?github\.com\/.+/i;
            if (!githubUrlPattern.test(verification_sources.github_url)) {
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
                            message: 'Invalid GitHub URL format'
                        }
                    })
                };
            }
            
            updateExpression += ', self_declared_skills = :selfDeclaredSkills, flagged_skills = :flaggedSkills, verification_sources = :verificationSources';
            expressionAttributeValues[':selfDeclaredSkills'] = self_declared_skills || [];
            expressionAttributeValues[':flaggedSkills'] = flagged_skills || [];
            expressionAttributeValues[':verificationSources'] = verification_sources;
        }
        
        // Step 3: Availability and preferences
        if (stepNumber === 3) {
            const { weekly_capacity_hours, preference_task_types } = body;
            
            // Validate weekly_capacity_hours
            if (!weekly_capacity_hours || weekly_capacity_hours <= 0) {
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
            
            if (weekly_capacity_hours > 80) {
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
            
            updateExpression += ', weekly_capacity_hours = :weeklyCapacity, preference_task_types = :preferenceTaskTypes';
            expressionAttributeValues[':weeklyCapacity'] = weekly_capacity_hours;
            expressionAttributeValues[':preferenceTaskTypes'] = preference_task_types || [];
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
                next_step: stepNumber + 1,
                employee: result.Attributes
            })
        };
        
    } catch (error) {
        console.error('SaveStep error:', error);
        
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
                    message: 'An error occurred while saving onboarding progress'
                }
            })
        };
    }
}
