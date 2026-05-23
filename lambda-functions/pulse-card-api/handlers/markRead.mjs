import { docClient, GetCommand, UpdateCommand } from '../../shared/dynamodb-client.mjs';

export async function handler(event) {
    console.log('MarkRead handler - Event:', JSON.stringify(event, null, 2));
    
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
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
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
        
        // Extract card ID from path parameters
        const cardId = event.pathParameters?.id;
        
        if (!cardId) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Card ID is required'
                    }
                })
            };
        }
        
        // Parse request body to get created_at (composite key component)
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body || {};
        }
        
        // Accept employee_id and created_at as composite key (not just id UUID)
        const created_at = body.created_at;
        
        if (!created_at) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Card created_at timestamp is required'
                    }
                })
            };
        }
        
        // Fetch card using composite key {employee_id, created_at}
        const getParams = {
            TableName: process.env.DYNAMODB_PULSE_CARDS_TABLE || 'skillsync-pulse-cards',
            Key: {
                employee_id: employee_id,
                created_at: created_at
            }
        };
        
        const cardResult = await docClient.send(new GetCommand(getParams));
        
        if (!cardResult.Item) {
            return {
                statusCode: 404,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'NOT_FOUND',
                        message: 'Pulse card not found'
                    }
                })
            };
        }
        
        const card = cardResult.Item;
        
        // SECURITY: Verify card.employee_id matches token employee_id
        if (card.employee_id !== employee_id) {
            return {
                statusCode: 403,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'PUT,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'FORBIDDEN',
                        message: 'Access denied to this pulse card'
                    }
                })
            };
        }
        
        const now = new Date().toISOString();
        
        // Update read = true
        const updateParams = {
            TableName: process.env.DYNAMODB_PULSE_CARDS_TABLE || 'skillsync-pulse-cards',
            Key: {
                employee_id: employee_id,
                created_at: created_at
            },
            UpdateExpression: 'SET #read = :read, updated_at = :now',
            ExpressionAttributeNames: {
                '#read': 'read' // 'read' is a reserved word in DynamoDB
            },
            ExpressionAttributeValues: {
                ':read': true,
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
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                card: result.Attributes
            })
        };
        
    } catch (error) {
        console.error('MarkRead error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred while marking card as read'
                }
            })
        };
    }
}