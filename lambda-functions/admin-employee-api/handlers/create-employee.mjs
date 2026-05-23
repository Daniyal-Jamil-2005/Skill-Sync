import { v4 as uuidv4 } from 'uuid';
import { docClient, GetCommand, PutCommand, QueryCommand } from '../shared/dynamodb-client.mjs';
import { cognitoClient, AdminCreateUserCommand } from '../shared/cognito-client.mjs';
import { generateUniqueUsername } from '../shared/username-generator.mjs';
import { generateTempPassword } from '../shared/password-generator.mjs';
import { getIndustryTemplate, findSkillCategory, isInTaxonomy, findDepartmentInTemplate } from '../shared/taxonomy-helper.mjs';
import { success, error } from '../shared/response-helper.mjs';

const USER_POOL_ID = process.env.COGNITO_USER_POOL_ID || 'us-east-1_QdUF837oq';

async function createEmployee(tokenData, formData, event) {
  const { company_id } = tokenData;
  
  // Validate required fields
  if (!formData.firstName || !formData.lastName || !formData.department) {
    return error('Missing required fields: firstName, lastName, department', 400, null, event);
  }
  
  try {
    // 1. Fetch company for org_code and industry
    const companyCommand = new GetCommand({
      TableName: 'skillsync-companies',
      Key: { id: company_id }
    });
    const companyResult = await docClient.send(companyCommand);
    const company = companyResult.Item;
    
    if (!company) {
      return error('Company not found', 404, null, event);
    }
    
    // 2. Fetch industry template for department context
    const template = await getIndustryTemplate(company.industry);
    const deptContext = findDepartmentInTemplate(template, formData.department);
    
    // 3. Generate credentials
    const employeeId = uuidv4();
    const username = await generateUniqueUsername(formData.firstName, formData.lastName);
    const tempPassword = generateTempPassword();
    
    // 4. Create Cognito user
    try {
      const createUserCommand = new AdminCreateUserCommand({
        UserPoolId: USER_POOL_ID,
        Username: username,
        TemporaryPassword: tempPassword,
        MessageAction: 'SUPPRESS',
        UserAttributes: [
          { Name: 'email', Value: formData.email || `${username}@${company_id}.internal` },
          { Name: 'custom:role', Value: 'employee' },
          { Name: 'custom:company_id', Value: company_id },
          { Name: 'custom:employee_id', Value: employeeId }
        ]
      });
      
      await cognitoClient.send(createUserCommand);
    } catch (cognitoError) {
      console.error('Cognito error:', cognitoError);
      return error('Failed to create Cognito user: ' + cognitoError.message, 500, null, event);
    }
    
    // 5. Write to skillsync-users
    const now = new Date().toISOString();
    const userRecord = {
      id: employeeId,
      cognito_id: username,
      company_id,
      role: 'employee',
      username,
      email: formData.email || null,
      status: 'inactive',
      org_code: company.org_code,
      password_temp: true,
      onboarding_complete: false,
      created_at: now,
      updated_at: now,
      last_login: null
    };
    
    try {
      const putUserCommand = new PutCommand({
        TableName: 'skillsync-users',
        Item: userRecord
      });
      await docClient.send(putUserCommand);
    } catch (dbError) {
      // Rollback Cognito
      const { AdminDeleteUserCommand } = await import('../shared/cognito-client.mjs');
      await cognitoClient.send(new AdminDeleteUserCommand({
        UserPoolId: USER_POOL_ID,
        Username: username
      }));
      return error('Failed to create user record: ' + dbError.message, 500, null, event);
    }
    
    // 6. Write to skillsync-employees
    const employeeRecord = {
      id: employeeId,
      company_id,
      username,
      first_name: formData.firstName,
      last_name: formData.lastName,
      avatar_url: null,
      
      department: {
        name: formData.department,
        category: deptContext?.group_name || formData.department,
        skill_categories: deptContext?.skill_categories || []
      },
      
      department_name: formData.department,
      
      onboarding_complete: false,
      onboarding_step: 1,
      
      official_skills: (formData.skills || []).map(skill => ({
        name: typeof skill === 'string' ? skill : skill.name,
        category: findSkillCategory(template, typeof skill === 'string' ? skill : skill.name),
        department: formData.department,
        proficiency: typeof skill === 'string' ? 'Intermediate' : skill.proficiency,
        is_custom: !isInTaxonomy(template, typeof skill === 'string' ? skill : skill.name),
        assigned_by: tokenData.user_id,
        assigned_at: now
      })),
      
      self_declared_skills: [],
      flagged_skills: [],
      ai_validated_skills: [],
      ai_suggested_skills: [],
      skill_scores: {},
      verification_sources: {},
      
      ai_verification_complete: false,
      ai_verification_status: 'pending',
      ai_verification_started_at: null,
      ai_verification_completed_at: null,
      ai_verification_error: null,
      
      weekly_capacity_hours: 40,
      current_workload_hours: 0,
      preference_task_types: [],
      
      reward_points: 0,
      on_time_rate: 0,
      tasks_completed_count: 0,
      tasks_active_count: 0,
      avg_task_score: 0,
      performance_score: 0,
      
      pulse_last_generated: null,
      career_path_current: null,
      career_path_next: null,
      
      created_at: now,
      updated_at: now
    };
    
    try {
      const putEmployeeCommand = new PutCommand({
        TableName: 'skillsync-employees',
        Item: employeeRecord
      });
      await docClient.send(putEmployeeCommand);
    } catch (dbError) {
      // Rollback both
      const { DeleteCommand } = await import('../shared/dynamodb-client.mjs');
      const { AdminDeleteUserCommand } = await import('../shared/cognito-client.mjs');
      await docClient.send(new DeleteCommand({
        TableName: 'skillsync-users',
        Key: { id: employeeId }
      }));
      await cognitoClient.send(new AdminDeleteUserCommand({
        UserPoolId: USER_POOL_ID,
        Username: username
      }));
      return error('Failed to create employee record: ' + dbError.message, 500, null, event);
    }
    
    // 7. Return credentials (shown once only)
    return success({
      success: true,
      employee_id: employeeId,
      credentials: {
        username,
        org_code: company.org_code,
        temp_password: tempPassword
      }
    }, 201, event);
    
  } catch (err) {
    console.error('Create employee error:', err);
    return error(err.message || 'Internal server error', 500, null, event);
  }
}

export default createEmployee;
