import { docClient, GetCommand, UpdateCommand } from '../../shared/dynamodb-client.mjs';

export async function handler(event) {
    console.log('FlagSkill handler - Event:', JSON.stringify(event, null, 2));
    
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
        
        // Extract skill name from path parameters
        const skillName = event.pathParameters?.skillName;
        
        if (!skillName) {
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
        
        // URL decode the skill name (in case it contains special characters)
        const decodedSkillName = decodeURIComponent(skillName);
        
        // Parse request body
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        // Validate reason is provided
        if (!body.reason) {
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
                        message: 'Reason for flagging is required'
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
        
        // Check if skill exists in official_skills, self_declared_skills, or ai_validated_skills
        const skillExistsInOfficial = employeeRecord.official_skills?.some(
            skill => skill.name.toLowerCase() === decodedSkillName.toLowerCase()
        );
        
        const skillExistsInSelfDeclared = employeeRecord.self_declared_skills?.some(
            skill => skill.name.toLowerCase() === decodedSkillName.toLowerCase()
        );
        
        const skillExistsInAiValidated = employeeRecord.ai_validated_skills?.some(
            skill => skill.name.toLowerCase() === decodedSkillName.toLowerCase()
        );
        
        if (!skillExistsInOfficial && !skillExistsInSelfDeclared && !skillExistsInAiValidated) {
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
                        message: 'Skill not found in employee profile'
                    }
                })
            };
        }
        
        // Check if skill is already flagged
        const currentFlaggedSkills = employeeRecord.flagged_skills || [];
        const alreadyFlagged = currentFlaggedSkills.some(
            flaggedSkill => flaggedSkill.name.toLowerCase() === decodedSkillName.toLowerCase()
        );
        
        if (alreadyFlagged) {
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
                        message: 'Skill is already flagged'
                    }
                })
            };
        }
        
        const now = new Date().toISOString();
        
        // Create flagged skill object
        const flaggedSkill = {
            name: decodedSkillName,
            reason: body.reason,
            flagged_at: now
        };
        
        // Add to flagged_skills array
        const updatedFlaggedSkills = [...currentFlaggedSkills, flaggedSkill];
        
        // Update employee record
        const updateParams = {
            TableName: process.env.DYNAMODB_EMPLOYEES_TABLE || 'skillsync-employees',
            Key: {
                id: employee_id
            },
            UpdateExpression: 'SET flagged_skills = :flaggedSkills, updated_at = :now',
            ExpressionAttributeValues: {
                ':flaggedSkills': updatedFlaggedSkills,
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
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                flagged_skill: flaggedSkill,
                profile: result.Attributes
            })
        };
        
    } catch (error) {
        console.error('FlagSkill error:', error);
        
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
                    message: 'An error occurred while flagging skill'
                }
            })
        };
    }
}