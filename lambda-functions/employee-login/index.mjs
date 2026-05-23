import { handler as loginHandler } from './handlers/login.mjs';
import { handler as setPasswordHandler } from './handlers/set-password.mjs';
import { handler as refreshTokenHandler } from './handlers/refresh-token.mjs';
import { handler as logoutHandler } from './handlers/logout.mjs';
import { handler as meHandler } from './handlers/me.mjs';

export const handler = async (event) => {
    console.log('Employee Auth API - Event:', JSON.stringify(event, null, 2));
    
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
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
            },
            body: ''
        };
    }
    
    // Route to appropriate handler - match any path containing these keywords
    if ((path.includes('/login') || path.endsWith('/login')) && method === 'POST') {
        console.log('Routing to login handler');
        return loginHandler(event);
    }
    
    if ((path.includes('/set-password') || path.endsWith('/set-password')) && method === 'POST') {
        console.log('Routing to set-password handler');
        return setPasswordHandler(event);
    }
    
    if ((path.includes('/refresh') || path.endsWith('/refresh')) && method === 'POST') {
        console.log('Routing to refresh handler');
        return refreshTokenHandler(event);
    }
    
    if ((path.includes('/logout') || path.endsWith('/logout')) && method === 'POST') {
        console.log('Routing to logout handler');
        return logoutHandler(event);
    }
    
    if ((path.includes('/me') || path.endsWith('/me')) && method === 'GET') {
        console.log('Routing to me handler');
        return meHandler(event);
    }
    
    // Unknown route
    console.log('No route matched - returning 404');
    return {
        statusCode: 404,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
            'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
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
