import { handler as getCards } from './handlers/getCards.mjs';
import { handler as markRead } from './handlers/markRead.mjs';
import { handler as dismissCard } from './handlers/dismissCard.mjs';

export const handler = async (event) => {
    console.log('Pulse Card API - Event:', JSON.stringify(event, null, 2));
    
    try {
        const { httpMethod, resource, pathParameters } = event;
        
        // Handle CORS preflight requests
        if (httpMethod === 'OPTIONS') {
            return {
                statusCode: 200,
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS'
                },
                body: ''
            };
        }
        
        // Route requests based on method and resource
        switch (resource) {
            case '/employee/pulse-cards':
                if (httpMethod === 'GET') {
                    return await getCards(event);
                }
                break;
                
            case '/employee/pulse-cards/{id}/read':
                if (httpMethod === 'PUT') {
                    return await markRead(event);
                }
                break;
                
            case '/employee/pulse-cards/{id}/dismiss':
                if (httpMethod === 'PUT') {
                    return await dismissCard(event);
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
                'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS'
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
        console.error('Pulse Card API error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS'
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