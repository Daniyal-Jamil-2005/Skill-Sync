import { docClient, QueryCommand } from '../shared/dynamodb-client.mjs';
import { success, error } from '../shared/response-helper.mjs';

async function listEmployees(tokenData, event) {
  try {
    const { company_id } = tokenData;
    
    // Query employees for this company using company_id-index GSI
    const queryCommand = new QueryCommand({
      TableName: 'skillsync-employees',
      IndexName: 'company_id-index',
      KeyConditionExpression: 'company_id = :company_id',
      ExpressionAttributeValues: {
        ':company_id': company_id
      }
    });
    
    const result = await docClient.send(queryCommand);
    
    return success({
      success: true,
      employees: result.Items || [],
      count: result.Items?.length || 0
    }, 200, event);
    
  } catch (err) {
    console.error('List employees error:', err);
    return error(err.message || 'Internal server error', 500, null, event);
  }
}

export default listEmployees;
