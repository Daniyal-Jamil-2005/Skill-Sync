import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { CognitoJwtVerifier } from "aws-jwt-verify";

const dynamoClient = new DynamoDBClient({ region: 'us-east-1' });

// Configure DynamoDBDocumentClient with explicit marshalling options
// This ensures data is properly unmarshalled when reading from DynamoDB
const docClient = DynamoDBDocumentClient.from(dynamoClient, {
    marshallOptions: {
        // Convert empty strings, sets, and binary values to null
        convertEmptyValues: false,
        // Remove undefined values from objects
        removeUndefinedValues: true,
        // Convert typeof object to map attribute
        convertClassInstanceToMap: false
    },
    unmarshallOptions: {
        // Return numbers as JavaScript numbers instead of strings
        wrapNumbers: false
    }
});

// JWT Verifier for authentication
const verifier = CognitoJwtVerifier.create({
    userPoolId: process.env.COGNITO_USER_POOL_ID,
    tokenUse: "id",
    clientId: process.env.COGNITO_CLIENT_ID,
});

// CORS headers
const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
};

// Helper function to create success response
function successResponse(statusCode, data) {
    return {
        statusCode,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data
        })
    };
}

// Helper function to create error response
function errorResponse(statusCode, code, message) {
    return {
        statusCode,
        headers: corsHeaders,
        body: JSON.stringify({
            success: false,
            error: { code, message }
        })
    };
}

// Extract and verify JWT token
async function verifyToken(event) {
    try {
        const authHeader = event.headers?.Authorization || event.headers?.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }
        
        const token = authHeader.substring(7);
        const payload = await verifier.verify(token);
        return payload;
    } catch (error) {
        console.error('Token verification failed:', error);
        return null;
    }
}

// GET /onboarding/template?industry={industry_id}
async function getTemplate(event) {
    try {
        let industry = event.queryStringParameters?.industry;
        
        if (!industry) {
            return errorResponse(400, 'VALIDATION_ERROR', 'Industry parameter is required');
        }
        
        console.log(`Fetching template for industry: ${industry}`);
        
        // Normalize industry ID: convert hyphens to underscores for consistency
        // This handles legacy data where industry might be stored as "food-beverage"
        const normalizedIndustry = industry.replace(/-/g, '_');
        
        if (normalizedIndustry !== industry) {
            console.log(`Normalized industry ID from '${industry}' to '${normalizedIndustry}'`);
            industry = normalizedIndustry;
        }
        
        const params = {
            TableName: process.env.INDUSTRY_TEMPLATES_TABLE || 'skillsync-industry-templates',
            Key: { industry_id: industry }
        };
        
        const result = await docClient.send(new GetCommand(params));
        
        if (!result.Item) {
            return errorResponse(404, 'NOT_FOUND', `Industry template '${industry}' not found`);
        }
        
        console.log('Template found:', result.Item);
        
        return successResponse(200, result.Item);
    } catch (error) {
        console.error('Error fetching template:', error);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to fetch industry template');
    }
}

// POST /onboarding/complete
async function completeOnboarding(event) {
    try {
        // Verify authentication
        const tokenPayload = await verifyToken(event);
        if (!tokenPayload) {
            return errorResponse(401, 'UNAUTHORIZED', 'Invalid or missing authentication token');
        }
        
        // Extract company_id from token
        const companyId = tokenPayload['custom:company_id'];
        if (!companyId) {
            return errorResponse(401, 'UNAUTHORIZED', 'Company ID not found in token');
        }
        
        console.log(`Completing onboarding for company: ${companyId}`);
        
        // Parse request body
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
        const { departments, task_types } = body;
        
        // Validation
        if (!departments || !Array.isArray(departments) || departments.length < 1) {
            return errorResponse(400, 'VALIDATION_ERROR', 'Departments must contain at least 1 item');
        }
        
        if (!task_types || !Array.isArray(task_types)) {
            return errorResponse(400, 'VALIDATION_ERROR', 'Task types must be provided as an array');
        }
        
        console.log('Validation passed. Processing departments...');
        
        // Handle both old and new formats
        let configured_departments;
        let configured_skills;
        
        // Check if departments are in new nested format (objects with name and skills)
        const isNestedFormat = departments.length > 0 && 
                               typeof departments[0] === 'object' && 
                               departments[0].name && 
                               Array.isArray(departments[0].skills);
        
        if (isNestedFormat) {
            // New format: departments is array of {name, skills: [{name, category}]}
            console.log('Processing new nested format');
            configured_departments = departments;
            
            // Generate flat skills array for backwards compatibility
            configured_skills = [];
            departments.forEach(dept => {
                if (dept.skills && Array.isArray(dept.skills)) {
                    configured_skills.push(...dept.skills);
                }
            });
            
            // Validate we have at least 3 skills total
            if (configured_skills.length < 3) {
                return errorResponse(400, 'VALIDATION_ERROR', 'Total skills across all departments must be at least 3');
            }
        } else {
            // Old format: departments is flat array of strings, skills passed separately
            console.log('Processing old flat format (backwards compatibility)');
            const { skills } = body;
            
            if (!skills || !Array.isArray(skills) || skills.length < 3) {
                return errorResponse(400, 'VALIDATION_ERROR', 'Skills must contain at least 3 items');
            }
            
            // Normalize skills to objects
            const normalizedSkills = skills.map(skill => {
                if (typeof skill === 'string') {
                    return { name: skill, category: 'General' };
                }
                return skill;
            });
            
            // Convert to new nested format
            configured_departments = departments.map(deptName => ({
                name: deptName,
                skills: normalizedSkills // All skills go to all departments in old format
            }));
            
            configured_skills = normalizedSkills;
        }
        
        console.log('Updating company record...');
        console.log('configured_departments:', JSON.stringify(configured_departments, null, 2));
        console.log('configured_skills (flat):', JSON.stringify(configured_skills, null, 2));
        
        // Update company record
        const params = {
            TableName: process.env.COMPANIES_TABLE || 'skillsync-companies',
            Key: { id: companyId },
            UpdateExpression: 'SET configured_departments = :depts, configured_skills = :skills, configured_task_types = :tasks, onboarding_complete = :complete, updated_at = :updated',
            ExpressionAttributeValues: {
                ':depts': configured_departments,
                ':skills': configured_skills,
                ':tasks': task_types,
                ':complete': true,
                ':updated': new Date().toISOString()
            },
            ReturnValues: 'ALL_NEW'
        };
        
        const result = await docClient.send(new UpdateCommand(params));
        
        console.log('Company record updated successfully:', result.Attributes);
        
        return successResponse(200, {
            message: 'Onboarding completed successfully',
            onboarding_complete: true
        });
    } catch (error) {
        console.error('Error completing onboarding:', error);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to complete onboarding');
    }
}

// GET /company/profile
async function getCompanyProfile(event) {
    try {
        // Verify authentication
        const tokenPayload = await verifyToken(event);
        if (!tokenPayload) {
            return errorResponse(401, 'UNAUTHORIZED', 'Invalid or missing authentication token');
        }
        
        // Extract company_id from token
        const companyId = tokenPayload['custom:company_id'];
        if (!companyId) {
            return errorResponse(401, 'UNAUTHORIZED', 'Company ID not found in token');
        }
        
        console.log(`Fetching profile for company: ${companyId}`);
        
        const params = {
            TableName: process.env.COMPANIES_TABLE || 'skillsync-companies',
            Key: { id: companyId }
        };
        
        const result = await docClient.send(new GetCommand(params));
        
        if (!result.Item) {
            return errorResponse(404, 'NOT_FOUND', 'Company not found');
        }
        
        console.log('Company profile found');
        console.log('Raw DynamoDB result.Item:', JSON.stringify(result.Item, null, 2));
        
        // Log specific fields to debug marshalling
        console.log('configured_departments type:', typeof result.Item.configured_departments);
        console.log('configured_departments value:', JSON.stringify(result.Item.configured_departments));
        console.log('configured_skills type:', typeof result.Item.configured_skills);
        console.log('configured_skills value:', JSON.stringify(result.Item.configured_skills));
        
        return successResponse(200, result.Item);
    } catch (error) {
        console.error('Error fetching company profile:', error);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to fetch company profile');
    }
}

// Main handler - routes requests based on path and method
export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    // Handle OPTIONS requests for CORS
    if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: ''
        };
    }
    
    try {
        const path = event.path || event.requestContext?.http?.path || '';
        const method = event.httpMethod || event.requestContext?.http?.method || '';
        
        console.log(`Request: ${method} ${path}`);
        
        // Route to appropriate handler
        if (path.includes('/onboarding/template') && method === 'GET') {
            return await getTemplate(event);
        } else if (path.includes('/onboarding/complete') && method === 'POST') {
            return await completeOnboarding(event);
        } else if (path.includes('/company/profile') && method === 'GET') {
            return await getCompanyProfile(event);
        } else {
            return errorResponse(404, 'NOT_FOUND', `Endpoint not found: ${method} ${path}`);
        }
    } catch (error) {
        console.error('Unhandled error:', error);
        return errorResponse(500, 'INTERNAL_ERROR', 'An unexpected error occurred');
    }
};
