import { handler as getProfile } from './handlers/getProfile.mjs';
import { handler as updateProfile } from './handlers/updateProfile.mjs';
import { handler as addSkill } from './handlers/addSkill.mjs';
import { handler as removeSkill } from './handlers/removeSkill.mjs';
import { handler as flagSkill } from './handlers/flagSkill.mjs';

export const handler = async (event) => {
    console.log('Employee Profile API - Event:', JSON.stringify(event, null, 2));
    
    try {
        const { httpMethod, resource, pathParameters } = event;
        
        // Handle CORS preflight requests
        if (httpMethod === 'OPTIONS') {
            return {
                statusCode: 200,
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS'
                },
                body: ''
            };
        }
        
        // Route requests based on method and resource
        switch (resource) {
            case '/employee/profile':
                if (httpMethod === 'GET') {
                    return await getProfile(event);
                } else if (httpMethod === 'PUT') {
                    return await updateProfile(event);
                }
                break;
                
            case '/employee/skills':
                if (httpMethod === 'POST') {
                    return await addSkill(event);
                }
                break;
                
            case '/employee/skills/{skillName}':
                if (httpMethod === 'DELETE') {
                    return await removeSkill(event);
                }
                break;
                
            case '/employee/skills/{skillName}/flag':
                if (httpMethod === 'POST') {
                    return await flagSkill(event);
                }
                break;
        }
        
        // Method not allowed
        return {
            statusCode: 405,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'METHOD_NOT_ALLOWED',
                    message: `Method ${httpMethod} not allowed for ${resource}`
                }
            })
        };
        
    } catch (error) {
        console.error('Employee Profile API error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An internal error occurred'
                }
            })
        };
    }
};