import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

/**
 * Log task history event
 * @param {Object} params
 * @param {string} params.taskId - Task ID
 * @param {string} params.action - Action type (created, updated, claimed, completed, cancelled)
 * @param {string} params.userId - User who performed action
 * @param {string} params.userRole - User role (admin, employee, ai-agent)
 * @param {Object} params.oldValues - Previous state
 * @param {Object} params.newValues - New state
 * @param {string} params.reason - Optional reason for change
 */
export async function logTaskHistory(params) {
    const { taskId, action, userId, userRole, oldValues, newValues, reason } = params;
    
    const timestamp = new Date().toISOString();
    const ttl = Math.floor(Date.now() / 1000) + (2 * 365 * 24 * 60 * 60); // 2 years
    
    try {
        await docClient.send(new PutCommand({
            TableName: process.env.DYNAMODB_TASK_HISTORY_TABLE,
            Item: {
                task_id: taskId,
                timestamp_action: `${timestamp}#${action}`,
                user_id: userId,
                user_role: userRole,
                action: action,
                old_values: oldValues || {},
                new_values: newValues || {},
                reason: reason || '',
                created_at: timestamp,
                ttl: ttl
            }
        }));
        
        console.log(`Task history logged: ${taskId} - ${action}`);
    } catch (error) {
        console.error('Error logging task history:', error);
        // Don't throw - history logging should not break main operation
    }
}
