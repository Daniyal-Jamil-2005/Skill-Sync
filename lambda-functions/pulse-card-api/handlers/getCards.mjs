import { docClient, QueryCommand } from '../../shared/dynamodb-client.mjs';

export async function handler(event) {
    console.log('GetCards handler - Event:', JSON.stringify(event, null, 2));
    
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
        const now = new Date().toISOString();
        
        // Query skillsync-pulse-cards by employee_id
        const queryParams = {
            TableName: process.env.DYNAMODB_PULSE_CARDS_TABLE || 'skillsync-pulse-cards',
            KeyConditionExpression: 'employee_id = :employee_id',
            ExpressionAttributeValues: {
                ':employee_id': employee_id
            },
            ScanIndexForward: false // Sort by created_at descending (newest first)
        };
        
        const result = await docClient.send(new QueryCommand(queryParams));
        
        if (!result.Items) {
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
                    cards: [],
                    count: 0
                })
            };
        }
        
        // Filter out dismissed cards and expired cards
        const activeCards = result.Items.filter(card => {
            // Filter out dismissed cards
            if (card.dismissed === true) {
                return false;
            }
            
            // Filter out expired cards (expires_at < now)
            if (card.expires_at && card.expires_at < now) {
                return false;
            }
            
            return true;
        });
        
        // Sort by created_at descending (newest first)
        activeCards.sort((a, b) => {
            if (a.created_at > b.created_at) return -1;
            if (a.created_at < b.created_at) return 1;
            return 0;
        });
        
        // IMPORTANT: Include both id and created_at in response (frontend needs composite key for updates)
        const cardsWithCompositeKey = activeCards.map(card => ({
            id: card.id,
            created_at: card.created_at, // Composite key component
            employee_id: card.employee_id,
            card_type: card.card_type,
            title: card.title,
            message: card.message,
            priority: card.priority || 'medium',
            category: card.category || 'general',
            action_required: card.action_required || false,
            action_url: card.action_url,
            action_text: card.action_text,
            read: card.read || false,
            dismissed: card.dismissed || false,
            expires_at: card.expires_at,
            metadata: card.metadata || {},
            updated_at: card.updated_at
        }));
        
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
                cards: cardsWithCompositeKey,
                count: cardsWithCompositeKey.length
            })
        };
        
    } catch (error) {
        console.error('GetCards error:', error);
        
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
                    message: 'An error occurred while fetching pulse cards'
                }
            })
        };
    }
}