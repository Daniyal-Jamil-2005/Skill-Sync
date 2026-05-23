import { docClient, GetCommand, UpdateCommand } from '../shared/dynamodb-client.mjs';
import { cognitoClient, AdminSetUserPasswordCommand } from '../shared/cognito-client.mjs';
import { generateTempPassword } from '../shared/password-generator.mjs';
import { success, error } from '../shared/response-helper.mjs';

const USER_POOL_ID = process.env.COGNITO_USER_POOL_ID || 'us-east-1_QdUF837oq';

async function resetPassword(tokenData, employeeId, event) {
  try {
    // 1. Fetch employee record
    const getUserCommand = new GetCommand({
      TableName: 'skillsync-users',
      Key: { id: employeeId }
    });
    const userResult = await docClient.send(getUserCommand);
    const employee = userResult.Item;
    
    if (!employee) {
      return error('Employee not found', 404, null, event);
    }
    
    // 2. Verify ownership
    if (employee.company_id !== tokenData.company_id) {
      return error('Forbidden', 403, null, event);
    }
    
    // 3. Generate new temp password
    const newTempPassword = generateTempPassword();
    
    // 4. Update Cognito password
    try {
      await cognitoClient.send(new AdminSetUserPasswordCommand({
        UserPoolId: USER_POOL_ID,
        Username: employee.username,
        Password: newTempPassword,
        Permanent: false
      }));
    } catch (cognitoError) {
      console.error('Cognito password reset error:', cognitoError);
      return error('Failed to reset password in Cognito: ' + cognitoError.message, 500, null, event);
    }
    
    // 5. Update password_temp flag
    await docClient.send(new UpdateCommand({
      TableName: 'skillsync-users',
      Key: { id: employeeId },
      UpdateExpression: 'SET password_temp = :temp, updated_at = :now',
      ExpressionAttributeValues: {
        ':temp': true,
        ':now': new Date().toISOString()
      }
    }));
    
    return success({
      success: true,
      temp_password: newTempPassword
    }, 200, event);
    
  } catch (err) {
    console.error('Reset password error:', err);
    return error(err.message || 'Internal server error', 500, null, event);
  }
}

export default resetPassword;
