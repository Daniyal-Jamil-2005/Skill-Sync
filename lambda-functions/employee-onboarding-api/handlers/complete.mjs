import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { docClient, GetCommand, UpdateCommand } from '../../shared/dynamodb-client.mjs';

const lambdaClient = new LambdaClient({ region: process.env.AWS_REGION || 'us-east-1' });

export async function handler(event) {
    console.log('Complete Onboarding handler - Event:', JSON.stringify(event, null, 2));
    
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
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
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
        
        // Fetch employee record to validate completion requirements
        const employeeParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE || 'skillsync-employees',
            Key: {
                id: employee_id
            }
        };
        
        const employeeResult = await docClient.send(new GetCommand(employeeParams));
        
        if (!employeeResult.Item) {
            return {
                statusCode: 404,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'NOT_FOUND',
                        message: 'Employee record not found'
                    }
                })
            };
        }
        
        const employeeRecord = employeeResult.Item;
        
        // GUARD: Verify onboarding_step = 4 (all steps completed)
        if (employeeRecord.onboarding_step !== 4) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'All onboarding steps must be completed first'
                    }
                })
            };
        }
        
        // GUARD: Verify verification_sources.github_url is present
        if (!employeeRecord.verification_sources?.github_url) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'GitHub URL is required to complete onboarding'
                    }
                })
            };
        }
        
        const now = new Date().toISOString();
        
        // Mark onboarding_complete = true in skillsync-users
        const updateUserParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE || 'skillsync-users',
            Key: {
                id: employee_id
            },
            UpdateExpression: 'SET onboarding_complete = :true, updated_at = :now',
            ExpressionAttributeValues: {
                ':true': true,
                ':now': now
            }
        };
        
        await docClient.send(new UpdateCommand(updateUserParams));
        
        // Mark onboarding_complete = true and set ai_verification_status = 'pending' in skillsync-employees
        const updateEmployeeParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE || 'skillsync-employees',
            Key: {
                id: employee_id
            },
            UpdateExpression: 'SET onboarding_complete = :true, ai_verification_status = :pending, ai_verification_requested_at = :now, updated_at = :now',
            ExpressionAttributeValues: {
                ':true': true,
                ':pending': 'pending',
                ':now': now
            }
        };
        
        await docClient.send(new UpdateCommand(updateEmployeeParams));
        
        // Trigger AI verification Lambda asynchronously with full payload
        const aiPayload = {
            employee_id,
            verification_sources: {
                github_url: employeeRecord.verification_sources.github_url,
                ...(employeeRecord.verification_sources.stackoverflow_url && {
                    stackoverflow_url: employeeRecord.verification_sources.stackoverflow_url
                }),
                ...(employeeRecord.verification_sources.linkedin_url && {
                    linkedin_url: employeeRecord.verification_sources.linkedin_url
                }),
                ...(employeeRecord.verification_sources.portfolio_url && {
                    portfolio_url: employeeRecord.verification_sources.portfolio_url
                }),
                ...(employeeRecord.verification_sources.npm_url && {
                    npm_url: employeeRecord.verification_sources.npm_url
                }),
                ...(employeeRecord.verification_sources.kaggle_url && {
                    kaggle_url: employeeRecord.verification_sources.kaggle_url
                }),
                ...(employeeRecord.verification_sources.leetcode_url && {
                    leetcode_url: employeeRecord.verification_sources.leetcode_url
                }),
                ...(employeeRecord.verification_sources.dribbble_url && {
                    dribbble_url: employeeRecord.verification_sources.dribbble_url
                })
            },
            official_skills: employeeRecord.official_skills || [],
            self_declared_skills: employeeRecord.self_declared_skills || [],
            flagged_skills: employeeRecord.flagged_skills || [],
            department: employeeRecord.department
        };
        
        // Invoke AI verification Lambda asynchronously (Event invocation type)
        // Note: This Lambda may not exist yet, so we'll wrap in try-catch to not block onboarding completion
        try {
            const invokeParams = {
                FunctionName: process.env.AI_VERIFICATION_LAMBDA || 'skillsync-ai-skill-verification',
                InvocationType: 'Event', // Async invocation
                Payload: JSON.stringify(aiPayload)
            };
            
            await lambdaClient.send(new InvokeCommand(invokeParams));
            console.log('AI verification Lambda invoked successfully');
        } catch (lambdaError) {
            // Log error but don't fail onboarding completion
            console.error('Failed to invoke AI verification Lambda:', lambdaError);
            console.log('Onboarding will complete without AI verification');
        }
        
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                redirect: '/employee/dashboard'
            })
        };
        
    } catch (error) {
        console.error('Complete Onboarding error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred while completing onboarding'
                }
            })
        };
    }
}
