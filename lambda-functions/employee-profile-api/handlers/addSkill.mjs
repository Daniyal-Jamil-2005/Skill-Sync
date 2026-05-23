import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { docClient, GetCommand, UpdateCommand } from '../../shared/dynamodb-client.mjs';

const lambdaClient = new LambdaClient({ region: process.env.AWS_REGION || 'us-east-1' });

export async function handler(event) {
    console.log('AddSkill handler - Event:', JSON.stringify(event, null, 2));
    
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
        
        // Parse request body
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        // Validate required fields
        if (!body.name) {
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
                        message: 'Skill name is required'
                    }
                })
            };
        }
        
        // Fetch employee record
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
        
        // Check if skill already exists in self_declared_skills
        const existsInSelfDeclared = employeeRecord.self_declared_skills?.some(
            skill => skill.name.toLowerCase() === body.name.toLowerCase()
        );
        
        if (existsInSelfDeclared) {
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
                        code: 'ALREADY_EXISTS',
                        message: 'Skill already declared'
                    }
                })
            };
        }
        
        // Check if skill already exists in official_skills
        const existsInOfficial = employeeRecord.official_skills?.some(
            skill => skill.name.toLowerCase() === body.name.toLowerCase()
        );
        
        if (existsInOfficial) {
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
                        code: 'ALREADY_EXISTS',
                        message: 'Skill already exists in official skills'
                    }
                })
            };
        }
        
        const now = new Date().toISOString();
        
        // Create new skill object
        const newSkill = {
            name: body.name,
            category: body.category || 'Custom',
            is_custom: body.is_custom !== undefined ? body.is_custom : true,
            proficiency_claimed: body.proficiency_claimed || 'intermediate',
            added_at: now
        };
        
        // Add skill to self_declared_skills array
        const currentSelfDeclaredSkills = employeeRecord.self_declared_skills || [];
        const updatedSelfDeclaredSkills = [...currentSelfDeclaredSkills, newSkill];
        
        // Update employee record
        const updateParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE || 'skillsync-employees',
            Key: {
                id: employee_id
            },
            UpdateExpression: 'SET self_declared_skills = :selfDeclaredSkills, updated_at = :now',
            ExpressionAttributeValues: {
                ':selfDeclaredSkills': updatedSelfDeclaredSkills,
                ':now': now
            },
            ReturnValues: 'ALL_NEW'
        };
        
        const result = await docClient.send(new UpdateCommand(updateParams));
        
        // Trigger AI re-verification if verification sources exist
        if (employeeRecord.verification_sources?.github_url) {
            try {
                const aiPayload = {
                    employee_id,
                    incremental: true, // Indicates this is an incremental update
                    new_skill: newSkill
                };
                
                const invokeParams = {
                    FunctionName: process.env.AI_VERIFICATION_LAMBDA || 'skillsync-ai-skill-verification',
                    InvocationType: 'Event', // Async invocation
                    Payload: JSON.stringify(aiPayload)
                };
                
                await lambdaClient.send(new InvokeCommand(invokeParams));
                console.log('AI re-verification triggered for new skill');
            } catch (lambdaError) {
                // Log error but don't fail the skill addition
                console.error('Failed to trigger AI re-verification:', lambdaError);
            }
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
                skill: newSkill,
                profile: result.Attributes
            })
        };
        
    } catch (error) {
        console.error('AddSkill error:', error);
        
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
                    message: 'An error occurred while adding skill'
                }
            })
        };
    }
}