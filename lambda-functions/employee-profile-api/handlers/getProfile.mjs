import { docClient, GetCommand } from '../../shared/dynamodb-client.mjs';

export async function handler(event) {
    console.log('GetProfile handler - Event:', JSON.stringify(event, null, 2));
    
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
                    'Access-Control-Allow-Methods': 'GET,OPTIONS'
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
        
        // Fetch from skillsync-users
        const userParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE || 'skillsync-users',
            Key: {
                id: employee_id
            }
        };
        
        const userResult = await docClient.send(new GetCommand(userParams));
        
        if (!userResult.Item) {
            return {
                statusCode: 404,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'GET,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'NOT_FOUND',
                        message: 'User record not found'
                    }
                })
            };
        }
        
        // Fetch from skillsync-employees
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
                    'Access-Control-Allow-Methods': 'GET,OPTIONS'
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
        
        // Merge user and employee data
        const profile = {
            // User data
            id: userResult.Item.id,
            username: userResult.Item.username,
            email: userResult.Item.email,
            role: userResult.Item.role,
            company_id: userResult.Item.company_id,
            status: userResult.Item.status,
            onboarding_complete: userResult.Item.onboarding_complete,
            password_temp: userResult.Item.password_temp,
            last_login: userResult.Item.last_login,
            created_at: userResult.Item.created_at,
            updated_at: userResult.Item.updated_at,
            
            // Employee data
            first_name: employeeResult.Item.first_name,
            last_name: employeeResult.Item.last_name,
            avatar_url: employeeResult.Item.avatar_url,
            department: employeeResult.Item.department,
            department_name: employeeResult.Item.department_name,
            onboarding_step: employeeResult.Item.onboarding_step,
            
            // Skills
            official_skills: employeeResult.Item.official_skills || [],
            self_declared_skills: employeeResult.Item.self_declared_skills || [],
            flagged_skills: employeeResult.Item.flagged_skills || [],
            ai_validated_skills: employeeResult.Item.ai_validated_skills || [],
            ai_suggested_skills: employeeResult.Item.ai_suggested_skills || [],
            skill_scores: employeeResult.Item.skill_scores || {},
            
            // Verification sources
            verification_sources: employeeResult.Item.verification_sources || {},
            
            // AI verification state
            ai_verification_complete: employeeResult.Item.ai_verification_complete || false,
            ai_verification_status: employeeResult.Item.ai_verification_status || 'pending',
            ai_verification_started_at: employeeResult.Item.ai_verification_started_at,
            ai_verification_completed_at: employeeResult.Item.ai_verification_completed_at,
            ai_verification_error: employeeResult.Item.ai_verification_error,
            
            // Workload & capacity
            weekly_capacity_hours: employeeResult.Item.weekly_capacity_hours || 40,
            current_workload_hours: employeeResult.Item.current_workload_hours || 0,
            preference_task_types: employeeResult.Item.preference_task_types || [],
            
            // Performance metrics
            reward_points: employeeResult.Item.reward_points || 0,
            on_time_rate: employeeResult.Item.on_time_rate || 0,
            tasks_completed_count: employeeResult.Item.tasks_completed_count || 0,
            tasks_active_count: employeeResult.Item.tasks_active_count || 0,
            avg_task_score: employeeResult.Item.avg_task_score || 0,
            performance_score: employeeResult.Item.performance_score || 0,
            
            // AI pulse
            pulse_last_generated: employeeResult.Item.pulse_last_generated,
            career_path_current: employeeResult.Item.career_path_current,
            career_path_next: employeeResult.Item.career_path_next
        };
        
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'GET,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                data: profile
            })
        };
        
    } catch (error) {
        console.error('GetProfile error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'GET,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred while fetching profile'
                }
            })
        };
    }
}