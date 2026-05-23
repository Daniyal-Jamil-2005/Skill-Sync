import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand, DeleteCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";
import { logTaskHistory } from './utils/task-history.mjs';

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Extract company_id from JWT claims
function getCompanyIdFromToken(event) {
    try {
        console.log('Request context:', JSON.stringify(event.requestContext, null, 2));
        
        if (!event.requestContext || !event.requestContext.authorizer) {
            console.error('No authorizer found in request context');
            return null;
        }
        
        const claims = event.requestContext.authorizer.claims;
        console.log('JWT Claims:', JSON.stringify(claims, null, 2));
        
        const companyId = claims['custom:company_id'];
        console.log('Extracted company_id:', companyId);
        
        return companyId;
    } catch (error) {
        console.error('Error extracting company_id:', error);
        return null;
    }
}

// CORS headers
const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
};

export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    const httpMethod = event.httpMethod;
    const path = event.path;
    const pathParameters = event.pathParameters;
    
    // Handle OPTIONS for CORS
    if (httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({ message: 'OK' })
        };
    }
    
    // Extract company_id from JWT
    const companyId = getCompanyIdFromToken(event);
    if (!companyId) {
        return {
            statusCode: 401,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Invalid or missing authentication token'
                }
            })
        };
    }
    
    try {
        // Route to appropriate handler
        if (httpMethod === 'POST' && path === '/admin/tasks') {
            return await createTask(event, companyId);
        } else if (httpMethod === 'GET' && path === '/admin/tasks') {
            return await listTasks(event, companyId);
        } else if (httpMethod === 'GET' && pathParameters?.id) {
            return await getTask(event, companyId, pathParameters.id);
        } else if (httpMethod === 'PUT' && pathParameters?.id) {
            return await updateTask(event, companyId, pathParameters.id);
        } else if (httpMethod === 'DELETE' && pathParameters?.id) {
            return await deleteTask(event, companyId, pathParameters.id);
        } else {
            return {
                statusCode: 404,
                headers: corsHeaders,
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'NOT_FOUND',
                        message: 'Endpoint not found'
                    }
                })
            };
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred processing your request'
                }
            })
        };
    }
};

// Create new task
async function createTask(event, companyId) {
    const body = JSON.parse(event.body);
    const {
        title,
        description,
        priority = 'medium',
        required_skills = [],
        estimated_hours,
        due_date,
        market_duration_hours = 48,
        tags = []
    } = body;
    
    // Validate required fields
    if (!title || !description) {
        return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Title and description are required'
                }
            })
        };
    }
    
    // Validate market duration (1-168 hours)
    if (market_duration_hours < 1 || market_duration_hours > 168) {
        return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Market duration must be between 1 and 168 hours'
                }
            })
        };
    }
    
    const now = new Date().toISOString();
    const taskId = randomUUID();
    const marketPostedAt = now;
    const marketExpiresAt = new Date(Date.now() + market_duration_hours * 60 * 60 * 1000).toISOString();
    
    const task = {
        id: taskId,
        company_id: companyId,
        title,
        description,
        status: 'open',
        market_status: 'in-market',
        priority,
        required_skills,
        created_by: companyId,
        estimated_hours,
        due_date,
        market_duration_hours,
        market_posted_at: marketPostedAt,
        market_expires_at: marketExpiresAt,
        tags,
        created_at: now,
        updated_at: now
    };
    
    const params = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        Item: task
    };
    
    await docClient.send(new PutCommand(params));
    
    // Log task creation
    await logTaskHistory({
        taskId: task.id,
        action: 'created',
        userId: companyId,
        userRole: 'admin',
        oldValues: {},
        newValues: task,
        reason: 'Task created by admin'
    });
    
    return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: task
        })
    };
}

// List all tasks for company
async function listTasks(event, companyId) {
    const queryParams = event.queryStringParameters || {};
    const status = queryParams.status; // Filter by status if provided
    const marketStatus = queryParams.market_status; // Filter by market_status if provided
    
    // Query tasks for this company using company_id-index GSI
    const params = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :company_id',
        ExpressionAttributeValues: {
            ':company_id': companyId
        }
    };
    
    // Add status filter if provided
    if (status) {
        params.FilterExpression = '#status = :status';
        params.ExpressionAttributeNames = { '#status': 'status' };
        params.ExpressionAttributeValues[':status'] = status;
    }
    
    // Add market_status filter if provided
    if (marketStatus) {
        if (params.FilterExpression) {
            params.FilterExpression += ' AND market_status = :market_status';
        } else {
            params.FilterExpression = 'market_status = :market_status';
        }
        params.ExpressionAttributeValues[':market_status'] = marketStatus;
    }
    
    const result = await docClient.send(new QueryCommand(params));
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: {
                tasks: result.Items || [],
                count: result.Items?.length || 0
            }
        })
    };
}

// Get single task
async function getTask(event, companyId, taskId) {
    const params = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        Key: { id: taskId }
    };
    
    const result = await docClient.send(new GetCommand(params));
    
    if (!result.Item) {
        return {
            statusCode: 404,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Task not found'
                }
            })
        };
    }
    
    // Verify task belongs to this company
    if (result.Item.company_id !== companyId) {
        return {
            statusCode: 403,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Access denied'
                }
            })
        };
    }
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: result.Item
        })
    };
}

// Update task
async function updateTask(event, companyId, taskId) {
    const body = JSON.parse(event.body);
    
    // First, verify task exists and belongs to company
    const getParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        Key: { id: taskId }
    };
    
    const existingTask = await docClient.send(new GetCommand(getParams));
    
    if (!existingTask.Item) {
        return {
            statusCode: 404,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Task not found'
                }
            })
        };
    }
    
    if (existingTask.Item.company_id !== companyId) {
        return {
            statusCode: 403,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Access denied'
                }
            })
        };
    }
    
    // Build update expression
    const updateExpressions = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};
    
    const allowedFields = [
        'title', 'description', 'priority', 'required_skills',
        'estimated_hours', 'due_date', 'tags', 'status',
        'assigned_to', 'actual_hours'
    ];
    
    allowedFields.forEach(field => {
        if (body[field] !== undefined) {
            updateExpressions.push(`#${field} = :${field}`);
            expressionAttributeNames[`#${field}`] = field;
            expressionAttributeValues[`:${field}`] = body[field];
        }
    });
    
    // Always update updated_at
    updateExpressions.push('#updated_at = :updated_at');
    expressionAttributeNames['#updated_at'] = 'updated_at';
    expressionAttributeValues[':updated_at'] = new Date().toISOString();
    
    if (updateExpressions.length === 1) { // Only updated_at
        return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'No valid fields to update'
                }
            })
        };
    }
    
    const updateParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        Key: { id: taskId },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW'
    };
    
    const result = await docClient.send(new UpdateCommand(updateParams));
    
    // Log task update
    await logTaskHistory({
        taskId: taskId,
        action: 'updated',
        userId: companyId,
        userRole: 'admin',
        oldValues: existingTask.Item,
        newValues: result.Attributes,
        reason: 'Task updated by admin'
    });
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: result.Attributes
        })
    };
}

// Delete task
async function deleteTask(event, companyId, taskId) {
    // First, verify task exists and belongs to company
    const getParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        Key: { id: taskId }
    };
    
    const existingTask = await docClient.send(new GetCommand(getParams));
    
    if (!existingTask.Item) {
        return {
            statusCode: 404,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Task not found'
                }
            })
        };
    }
    
    if (existingTask.Item.company_id !== companyId) {
        return {
            statusCode: 403,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Access denied'
                }
            })
        };
    }
    
    const deleteParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        Key: { id: taskId }
    };
    
    await docClient.send(new DeleteCommand(deleteParams));
    
    // Log task deletion
    await logTaskHistory({
        taskId: taskId,
        action: 'deleted',
        userId: companyId,
        userRole: 'admin',
        oldValues: existingTask.Item,
        newValues: {},
        reason: 'Task deleted by admin'
    });
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: { message: 'Task deleted successfully' }
        })
    };
}
