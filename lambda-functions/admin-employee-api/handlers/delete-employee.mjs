import { docClient, GetCommand, DeleteCommand, QueryCommand, BatchWriteCommand } from '../shared/dynamodb-client.mjs';
import { cognitoClient, AdminDeleteUserCommand } from '../shared/cognito-client.mjs';
import { success, error } from '../shared/response-helper.mjs';

const USER_POOL_ID = process.env.COGNITO_USER_POOL_ID || 'us-east-1_QdUF837oq';

async function deleteEmployee(tokenData, employeeId, event) {
  try {
    // 1. Fetch user record
    const getUserCommand = new GetCommand({
      TableName: 'skillsync-users',
      Key: { id: employeeId }
    });
    const userResult = await docClient.send(getUserCommand);
    const userRecord = userResult.Item;
    
    if (!userRecord) {
      return error('Employee not found', 404, null, event);
    }
    
    // 2. Verify ownership
    if (userRecord.company_id !== tokenData.company_id) {
      return error('Forbidden', 403, null, event);
    }
    
    // 3. Delete pulse cards
    const pulseCardsQuery = new QueryCommand({
      TableName: 'skillsync-pulse-cards',
      KeyConditionExpression: 'employee_id = :eid',
      ExpressionAttributeValues: { ':eid': employeeId }
    });
    const pulseCardsResult = await docClient.send(pulseCardsQuery);
    
    if (pulseCardsResult.Items && pulseCardsResult.Items.length > 0) {
      const deleteRequests = pulseCardsResult.Items.map(item => ({
        DeleteRequest: {
          Key: {
            employee_id: item.employee_id,
            created_at: item.created_at
          }
        }
      }));
      
      // Batch delete in chunks of 25
      for (let i = 0; i < deleteRequests.length; i += 25) {
        const chunk = deleteRequests.slice(i, i + 25);
        await docClient.send(new BatchWriteCommand({
          RequestItems: {
            'skillsync-pulse-cards': chunk
          }
        }));
      }
    }
    
    // 4. Delete employee tasks
    const employeeTasksQuery = new QueryCommand({
      TableName: 'skillsync-employee-tasks',
      KeyConditionExpression: 'employee_id = :eid',
      ExpressionAttributeValues: { ':eid': employeeId }
    });
    const employeeTasksResult = await docClient.send(employeeTasksQuery);
    
    if (employeeTasksResult.Items && employeeTasksResult.Items.length > 0) {
      const deleteRequests = employeeTasksResult.Items.map(item => ({
        DeleteRequest: {
          Key: {
            employee_id: item.employee_id,
            task_id: item.task_id
          }
        }
      }));
      
      for (let i = 0; i < deleteRequests.length; i += 25) {
        const chunk = deleteRequests.slice(i, i + 25);
        await docClient.send(new BatchWriteCommand({
          RequestItems: {
            'skillsync-employee-tasks': chunk
          }
        }));
      }
    }
    
    // 5. Delete employee record
    await docClient.send(new DeleteCommand({
      TableName: 'skillsync-employees',
      Key: { id: employeeId }
    }));
    
    // 6. Delete user record
    await docClient.send(new DeleteCommand({
      TableName: 'skillsync-users',
      Key: { id: employeeId }
    }));
    
    // 7. Delete Cognito user
    try {
      await cognitoClient.send(new AdminDeleteUserCommand({
        UserPoolId: USER_POOL_ID,
        Username: userRecord.username
      }));
    } catch (cognitoError) {
      console.error('Cognito delete error:', cognitoError);
      // Continue even if Cognito delete fails
    }
    
    return success({ success: true, message: 'Employee deleted successfully' }, 200, event);
    
  } catch (err) {
    console.error('Delete employee error:', err);
    return error(err.message || 'Internal server error', 500, null, event);
  }
}

export default deleteEmployee;
