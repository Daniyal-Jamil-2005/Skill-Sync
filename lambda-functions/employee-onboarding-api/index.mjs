import { handler as saveStepHandler } from './handlers/saveStep.mjs';
import { handler as completeHandler } from './handlers/complete.mjs';

export const handler = async (event) => {
    console.log('Employee Onboarding API - Event:', JSON.stringify(event, null, 2));
    
    const path = event.path || event.rawPath || '';
    const method = event.httpMethod || event.requestContext?.http?.method || '';
    
    console.log('Received path:', path);
    console.log('Received method:', method);
    
    // Handle CORS preflight
    if (method === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'PUT,POST,OPTIONS'
            },
            body: ''
        };
    }
    
    // Route: PUT /employee/onboarding/step/:step → saveStep
    if (path.includes('/step/') && method === 'PUT') {
        console.log('Routing to saveStep handler');
        return saveStepHandler(event);
    }
    
    // Route: POST /employee/onboarding/complete → complete
    if ((path.includes('/complete') || path.endsWith('/complete')) && method === 'POST') {
        console.log('Routing to complete handler');
        return completeHandler(event);
    }
    
    // Unknown route
    console.log('No route matched - returning 404');
    return {
        statusCode: 404,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type,Authorization',
            'Access-Control-Allow-Methods': 'PUT,POST,OPTIONS'
        },
        body: JSON.stringify({
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: `Route not found. Path: ${path}, Method: ${method}`
            }
        })
    };
};
