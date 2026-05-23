import { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminSetUserPasswordCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand, GetCommand, UpdateCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Generate username from name (firstname.lastname)
function generateUsername(firstName, lastName) {
    const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`.replace(/[^a-z.]/g, '');
    return username;
}

// Generate temporary password
function generateTemporaryPassword() {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '@$!%*?&';
    
    let password = '';
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    const allChars = uppercase + lowercase + numbers + special;
    for (let i = 0; i < 8; i++) {
        password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    return password.split('').sort(() => Math.random() - 0.5).join('');
}

// Get company info from JWT token
function getCompanyIdFromToken(event) {
    try {
        console.log('Request context:', JSON.stringify(event.requestContext, null, 2));
        
        // Check if authorizer claims exist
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
        console.error('Failed to extract company ID from token:', error);
        return null;
    }
}

export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    const { httpMethod, path, pathParameters } = event;
    
    // CORS headers
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    };
    
    // Handle OPTIONS for CORS
    if (httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }
    
    // Get company ID from JWT token
    const companyId = getCompanyIdFromToken(event);
    if (!companyId) {
        return {
            statusCode: 401,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'UNAUTHORIZED', message: 'Invalid or missing authentication token' }
            })
        };
    }
    
    try {
        // Route to appropriate handler
        if (httpMethod === 'POST' && path === '/admin/employees') {
            return await createEmployee(event, companyId, headers);
        } else if (httpMethod === 'GET' && path === '/admin/employees') {
            return await listEmployees(companyId, headers);
        } else if (httpMethod === 'GET' && pathParameters?.id) {
            return await getEmployee(pathParameters.id, companyId, headers);
        } else if (httpMethod === 'PUT' && pathParameters?.id) {
            return await updateEmployee(event, pathParameters.id, companyId, headers);
        } else if (httpMethod === 'DELETE' && pathParameters?.id) {
            return await deleteEmployee(pathParameters.id, companyId, headers);
        } else {
            return {
                statusCode: 404,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Endpoint not found' }
                })
            };
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'INTERNAL_ERROR', message: 'An error occurred. Please try again.' }
            })
        };
    }
};

// POST /admin/employees - Create new employee
async function createEmployee(event, companyId, headers) {
    const body = JSON.parse(event.body);
    const { firstName, lastName, email, role, department, officialSkills } = body;
    
    // Validate required fields
    if (!firstName || !lastName || !email || !role || !department) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'VALIDATION_ERROR', message: 'Missing required fields: firstName, lastName, email, role, department' }
            })
        };
    }
    
    // Validate officialSkills structure if provided
    if (officialSkills && !Array.isArray(officialSkills)) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'VALIDATION_ERROR', message: 'officialSkills must be an array' }
            })
        };
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'INVALID_EMAIL', message: 'Invalid email format' }
            })
        };
    }
    
    // Get company details
    const companyParams = {
        TableName: process.env.DYNAMODB_COMPANIES_TABLE,
        Key: { id: companyId }
    };
    const companyResult = await docClient.send(new GetCommand(companyParams));
    const company = companyResult.Item;
    
    if (!company) {
        return {
            statusCode: 404,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'COMPANY_NOT_FOUND', message: 'Company not found' }
            })
        };
    }
    
    // Generate username and password
    const username = generateUsername(firstName, lastName);
    const temporaryPassword = generateTemporaryPassword();
    const userId = randomUUID();
    
    try {
        // Create Cognito user
        const createUserParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            Username: email,
            UserAttributes: [
                { Name: 'email', Value: email },
                { Name: 'email_verified', Value: 'true' },
                { Name: 'custom:role', Value: 'employee' },
                { Name: 'custom:company_id', Value: companyId },
                { Name: 'custom:org_code', Value: company.org_code }
            ],
            MessageAction: 'SUPPRESS'
        };
        
        const createUserResponse = await cognitoClient.send(new AdminCreateUserCommand(createUserParams));
        const cognitoId = createUserResponse.User.Username;
        
        // Set permanent password
        const setPasswordParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            Username: email,
            Password: temporaryPassword,
            Permanent: true
        };
        
        await cognitoClient.send(new AdminSetUserPasswordCommand(setPasswordParams));
        
        // Create user record in DynamoDB
        const now = new Date().toISOString();
        
        // Process official skills (Layer 1)
        const processedOfficialSkills = (officialSkills || []).map(skill => ({
            skill_id: randomUUID(),
            name: skill.name,
            category: skill.category || 'technical',
            proficiency: skill.proficiency || 'intermediate',
            required_for_role: skill.required_for_role !== false,
            verified_by: companyId, // Company admin who created the employee
            verified_at: now,
            source: 'company_admin',
            evidence: skill.evidence || []
        }));
        
        const userParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Item: {
                id: userId,
                cognito_id: cognitoId,
                company_id: companyId,
                email: email,
                username: username,
                first_name: firstName,
                last_name: lastName,
                role: 'employee',
                department: department,
                job_title: role,
                
                // Three-layer skill system
                official_skills: processedOfficialSkills,
                self_declared_skills: {
                    core_skills: [],
                    growth_skills: []
                },
                ai_validated_skills: [],
                skill_scores: [],
                
                // Metadata
                created_at: now,
                updated_at: now,
                last_login: null,
                status: 'active'
            }
        };
        
        await docClient.send(new PutCommand(userParams));
        
        // Return success response (no email sent)
        return {
            statusCode: 201,
            headers,
            body: JSON.stringify({
                success: true,
                data: {
                    userId: userId,
                    email: email,
                    username: username,
                    firstName: firstName,
                    lastName: lastName,
                    role: role,
                    department: department,
                    temporaryPassword: temporaryPassword,
                    orgCode: company.org_code,
                    message: 'Employee created successfully. Share credentials manually via Credentials tab.'
                }
            })
        };
        
    } catch (error) {
        console.error('Error creating employee:', error);
        
        // Handle specific Cognito errors
        if (error.name === 'UsernameExistsException') {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: { code: 'EMAIL_EXISTS', message: 'An employee with this email already exists' }
                })
            };
        }
        
        throw error;
    }
}

// GET /admin/employees - List all company employees
async function listEmployees(companyId, headers) {
    const params = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        FilterExpression: 'company_id = :companyId AND #role = :role AND #status = :status',
        ExpressionAttributeNames: {
            '#role': 'role',
            '#status': 'status'
        },
        ExpressionAttributeValues: {
            ':companyId': companyId,
            ':role': 'employee',
            ':status': 'active'
        }
    };
    
    // Note: For production, use a GSI on company_id for better performance
    const result = await docClient.send(new ScanCommand(params));
    
    const employees = result.Items.map(item => ({
        id: item.id,
        firstName: item.first_name,
        lastName: item.last_name,
        name: `${item.first_name} ${item.last_name}`,
        email: item.email,
        username: item.username,
        role: item.job_title,
        department: item.department,
        
        // Three-layer skills
        officialSkills: item.official_skills || [],
        selfDeclaredSkills: item.self_declared_skills || { core_skills: [], growth_skills: [] },
        aiValidatedSkills: item.ai_validated_skills || [],
        skillScores: item.skill_scores || [],
        
        status: item.status || 'active',
        createdAt: item.created_at,
        lastLogin: item.last_login
    }));
    
    return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
            success: true,
            data: {
                employees: employees,
                count: employees.length
            }
        })
    };
}

// GET /admin/employees/:id - Get single employee
async function getEmployee(employeeId, companyId, headers) {
    const params = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        Key: { id: employeeId }
    };
    
    const result = await docClient.send(new GetCommand(params));
    const employee = result.Item;
    
    if (!employee) {
        return {
            statusCode: 404,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'EMPLOYEE_NOT_FOUND', message: 'Employee not found' }
            })
        };
    }
    
    // Verify employee belongs to this company
    if (employee.company_id !== companyId) {
        return {
            statusCode: 403,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Access denied' }
            })
        };
    }
    
    return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
            success: true,
            data: {
                id: employee.id,
                firstName: employee.first_name,
                lastName: employee.last_name,
                email: employee.email,
                username: employee.username,
                role: employee.job_title,
                department: employee.department,
                
                // Three-layer skills
                officialSkills: employee.official_skills || [],
                selfDeclaredSkills: employee.self_declared_skills || { core_skills: [], growth_skills: [] },
                aiValidatedSkills: employee.ai_validated_skills || [],
                skillScores: employee.skill_scores || [],
                
                status: employee.status,
                createdAt: employee.created_at,
                lastLogin: employee.last_login
            }
        })
    };
}

// PUT /admin/employees/:id - Update employee
async function updateEmployee(event, employeeId, companyId, headers) {
    const body = JSON.parse(event.body);
    const { firstName, lastName, role, department, officialSkills, status } = body;
    
    // Get existing employee
    const getParams = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        Key: { id: employeeId }
    };
    
    const getResult = await docClient.send(new GetCommand(getParams));
    const employee = getResult.Item;
    
    if (!employee) {
        return {
            statusCode: 404,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'EMPLOYEE_NOT_FOUND', message: 'Employee not found' }
            })
        };
    }
    
    // Verify employee belongs to this company
    if (employee.company_id !== companyId) {
        return {
            statusCode: 403,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Access denied' }
            })
        };
    }
    
    // Update employee in DynamoDB
    const now = new Date().toISOString();
    
    // Process official skills if provided
    let processedOfficialSkills = employee.official_skills || [];
    if (officialSkills) {
        processedOfficialSkills = officialSkills.map(skill => ({
            skill_id: skill.skill_id || randomUUID(),
            name: skill.name,
            category: skill.category || 'technical',
            proficiency: skill.proficiency || 'intermediate',
            required_for_role: skill.required_for_role !== false,
            verified_by: companyId,
            verified_at: now,
            source: 'company_admin',
            evidence: skill.evidence || []
        }));
    }
    
    const updateParams = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        Key: { id: employeeId },
        UpdateExpression: 'SET first_name = :fn, last_name = :ln, job_title = :role, department = :dept, official_skills = :skills, #status = :status, updated_at = :now',
        ExpressionAttributeNames: {
            '#status': 'status'
        },
        ExpressionAttributeValues: {
            ':fn': firstName || employee.first_name,
            ':ln': lastName || employee.last_name,
            ':role': role || employee.job_title,
            ':dept': department || employee.department,
            ':skills': processedOfficialSkills,
            ':status': status || employee.status || 'active',
            ':now': now
        },
        ReturnValues: 'ALL_NEW'
    };
    
    const updateResult = await docClient.send(new UpdateCommand(updateParams));
    const updated = updateResult.Attributes;
    
    return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
            success: true,
            data: {
                id: updated.id,
                firstName: updated.first_name,
                lastName: updated.last_name,
                email: updated.email,
                role: updated.job_title,
                department: updated.department,
                officialSkills: updated.official_skills || [],
                status: updated.status,
                updatedAt: updated.updated_at
            }
        })
    };
}

// DELETE /admin/employees/:id - Deactivate employee
async function deleteEmployee(employeeId, companyId, headers) {
    // Get existing employee
    const getParams = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        Key: { id: employeeId }
    };
    
    const getResult = await docClient.send(new GetCommand(getParams));
    const employee = getResult.Item;
    
    if (!employee) {
        return {
            statusCode: 404,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'EMPLOYEE_NOT_FOUND', message: 'Employee not found' }
            })
        };
    }
    
    // Verify employee belongs to this company
    if (employee.company_id !== companyId) {
        return {
            statusCode: 403,
            headers,
            body: JSON.stringify({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Access denied' }
            })
        };
    }
    
    // Soft delete - set status to inactive
    const now = new Date().toISOString();
    const updateParams = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        Key: { id: employeeId },
        UpdateExpression: 'SET #status = :status, updated_at = :now',
        ExpressionAttributeNames: {
            '#status': 'status'
        },
        ExpressionAttributeValues: {
            ':status': 'inactive',
            ':now': now
        }
    };
    
    await docClient.send(new UpdateCommand(updateParams));
    
    // Optionally disable Cognito user
    // Commented out for now - can be enabled if needed
    // try {
    //   const disableParams = {
    //     UserPoolId: process.env.COGNITO_USER_POOL_ID,
    //     Username: employee.email
    //   };
    //   await cognitoClient.send(new AdminDisableUserCommand(disableParams));
    // } catch (error) {
    //   console.error('Failed to disable Cognito user:', error);
    // }
    
    return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
            success: true,
            data: {
                message: 'Employee deactivated successfully'
            }
        })
    };
}
