import { success, error, getCorsHeaders } from './shared/response-helper.mjs';
import { docClient, GetCommand, UpdateCommand } from './shared/dynamodb-client.mjs';
import createEmployee from './handlers/create-employee.mjs';
import deleteEmployee from './handlers/delete-employee.mjs';
import resetPassword from './handlers/reset-password.mjs';
import listEmployees from './handlers/list-employees.mjs';

async function getEmployee(tokenData, employeeId, event) {
  try {
    const result = await docClient.send(new GetCommand({
      TableName: 'skillsync-employees',
      Key: { id: employeeId }
    }));

    if (!result.Item) {
      return error('Employee not found', 404, null, event);
    }

    if (result.Item.company_id !== tokenData.company_id) {
      return error('Forbidden', 403, null, event);
    }

    return success({ success: true, employee: result.Item }, 200, event);
  } catch (err) {
    console.error('Get employee error:', err);
    return error(err.message || 'Internal server error', 500, null, event);
  }
}

async function updateEmployee(tokenData, employeeId, body, event) {
  try {
    const result = await docClient.send(new GetCommand({
      TableName: 'skillsync-employees',
      Key: { id: employeeId }
    }));

    if (!result.Item) {
      return error('Employee not found', 404, null, event);
    }

    if (result.Item.company_id !== tokenData.company_id) {
      return error('Forbidden', 403, null, event);
    }

    const now = new Date().toISOString();

    // Build official_skills from incoming data
    const officialSkills = (body.officialSkills || []).map(skill => ({
      name: typeof skill === 'string' ? skill : skill.name,
      category: skill.category || 'technical',
      proficiency: skill.proficiency || 'intermediate',
      required_for_role: skill.required_for_role ?? true,
      assigned_by: tokenData.user_id,
      assigned_at: now
    }));

    await docClient.send(new UpdateCommand({
      TableName: 'skillsync-employees',
      Key: { id: employeeId },
      UpdateExpression: 'SET first_name = :fn, last_name = :ln, email = :em, department_name = :dn, official_skills = :os, updated_at = :ua',
      ExpressionAttributeValues: {
        ':fn': body.firstName,
        ':ln': body.lastName,
        ':em': body.email,
        ':dn': body.department,
        ':os': officialSkills,
        ':ua': now
      }
    }));

    return success({ success: true }, 200, event);
  } catch (err) {
    console.error('Update employee error:', err);
    return error(err.message || 'Internal server error', 500, null, event);
  }
}

export const handler = async (event) => {
  console.log('Event received:', JSON.stringify(event, null, 2));

  try {
    const path = event.path || event.rawPath;
    const method = event.httpMethod || event.requestContext?.http?.method;

    if (method === 'OPTIONS') {
      return {
        statusCode: 200,
        headers: getCorsHeaders(event),
        body: JSON.stringify({ message: 'OK' })
      };
    }

    const claims = event.requestContext?.authorizer?.claims;
    if (!claims) {
      return error('Unauthorized', 401, null, event);
    }

    const tokenData = {
      user_id: claims.sub,
      company_id: claims['custom:company_id'],
      role: claims['custom:role'],
      username: claims['cognito:username'],
      email: claims.email
    };

    if (tokenData.role !== 'admin') {
      return error('Forbidden: Admin access required', 403, null, event);
    }

    if (method === 'GET' && path.endsWith('/admin/employees')) {
      return await listEmployees(tokenData, event);
    }

    if (method === 'GET' && path.match(/\/admin\/employees\/[^/]+$/)) {
      const employeeId = path.split('/').pop();
      return await getEmployee(tokenData, employeeId, event);
    }

    if (method === 'POST' && path.endsWith('/admin/employees')) {
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
      return await createEmployee(tokenData, body, event);
    }

    if (method === 'PUT' && path.match(/\/admin\/employees\/[^/]+$/)) {
      const employeeId = path.split('/').pop();
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
      return await updateEmployee(tokenData, employeeId, body, event);
    }

    if (method === 'DELETE' && path.match(/\/admin\/employees\/[^/]+$/)) {
      const employeeId = path.split('/').pop();
      return await deleteEmployee(tokenData, employeeId, event);
    }

    if (method === 'POST' && path.match(/\/admin\/employees\/[^/]+\/reset-password$/)) {
      const employeeId = path.split('/')[3];
      return await resetPassword(tokenData, employeeId, event);
    }

    return error('Not Found', 404, null, event);
  } catch (err) {
    console.error('HANDLER_ERROR:', err.message);
    console.error('STACK:', err.stack);
    return error(err.message || 'Internal Server Error', 500, null, event);
  }
};
