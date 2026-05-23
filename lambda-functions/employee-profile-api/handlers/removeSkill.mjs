import { docClient, GetCommand, UpdateCommand } from '../../shared/dynamodb-client.mjs';

export async function handler(event) {
    console.log('RemoveSkill handler - Event:', JSON.stringify(event, null, 2));
    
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
                    'Access-Control-Allow-Methods': 'DELETE,OPTIONS'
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
        
        // Extract skill name from path parameters
        const skillName = event.pathParameters?.skillName;
        
        if (!skillName) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'DELETE,OPTIONS'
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
        
        // URL decode the skill name (in case it contains special characters)
        const decodedSkillName = decodeURIComponent(skillName);
        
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
                    'Access-Control-Allow-Methods': 'DELETE,OPTIONS'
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
        
        // Find and remove skill from self_declared_skills array
        const currentSelfDeclaredSkills = employeeRecord.self_declared_skills || [];
        const skillIndex = currentSelfDeclaredSkills.findIndex(
            skill => skill.name.toLowerCase() === decodedSkillName.toLowerCase()
        );
        
        if (skillIndex === -1) {
            return {
                statusCode: 404,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'DELETE,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'NOT_FOUND',
                        message: 'Skill not found in self-declared skills'
                    }
                })
            };
        }
        
        // Remove the skill from the array
        const updatedSelfDeclaredSkills = currentSelfDeclaredSkills.filter(
            (_, index) => index !== skillIndex
        );
        
        const now = new Date().toISOString();
        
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
        
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'DELETE,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                removed_skill: decodedSkillName,
                profile: result.Attributes
            })
        };
        
    } catch (error) {
        console.error('RemoveSkill error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'DELETE,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred while removing skill'
                }
            })
        };
    }
}