import { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminSetUserPasswordCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Generate organization code
function generateOrgCode(companyName) {
    const prefix = companyName
        .replace(/[^a-zA-Z]/g, '')
        .substring(0, 4)
        .toUpperCase()
        .padEnd(4, 'X');
    
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${suffix}`;
}

// Check if org code exists
async function checkOrgCodeExists(orgCode) {
    const params = {
        TableName: process.env.DYNAMODB_COMPANIES_TABLE,
        IndexName: 'org_code-index',
        KeyConditionExpression: 'org_code = :orgCode',
        ExpressionAttributeValues: {
            ':orgCode': orgCode
        }
    };
    
    const result = await docClient.send(new QueryCommand(params));
    return result.Items && result.Items.length > 0;
}

// Generate unique org code
async function ensureUniqueOrgCode(companyName, maxRetries = 5) {
    for (let i = 0; i < maxRetries; i++) {
        const orgCode = generateOrgCode(companyName);
        const exists = await checkOrgCodeExists(orgCode);
        
        if (!exists) {
            return orgCode;
        }
    }
    
    throw new Error('Failed to generate unique organization code');
}

export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    try {
        // Parse request body
        const body = JSON.parse(event.body);
        const { companyName, adminEmail, password, confirmPassword, phoneNumber, countryCode, industry, companySize } = body;
        
        // Validate required fields
        if (!companyName || !adminEmail || !password || !industry || !companySize) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Missing required fields'
                    }
                })
            };
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(adminEmail)) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'INVALID_EMAIL',
                        message: 'Invalid email format'
                    }
                })
            };
        }
        
        // Validate company name length
        if (companyName.trim().length < 2) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'INVALID_COMPANY_NAME',
                        message: 'Company name must be at least 2 characters'
                    }
                })
            };
        }
        
        // Validate password match
        if (password !== confirmPassword) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Passwords do not match'
                    }
                })
            };
        }
        
        // Validate password policy (min 8 chars, uppercase, lowercase, number, special character)
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'INVALID_PASSWORD',
                        message: 'Password must be at least 8 characters and contain uppercase, lowercase, number, and special character (@$!%*?&)'
                    }
                })
            };
        }
        
        // Validate phone number if provided
        if (phoneNumber && phoneNumber.trim().length > 0) {
            const phoneRegex = /^[0-9\s\-\(\)]+$/;
            if (!phoneRegex.test(phoneNumber)) {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                        'Access-Control-Allow-Methods': 'POST,OPTIONS'
                    },
                    body: JSON.stringify({
                        success: false,
                        error: {
                            code: 'INVALID_PHONE',
                            message: 'Phone number can only contain numbers, spaces, dashes, and parentheses'
                        }
                    })
                };
            }
        }
        
        // Generate unique org code
        const orgCode = await ensureUniqueOrgCode(companyName);
        const companyId = randomUUID();
        const userId = randomUUID();
        
        // Create Cognito user
        const createUserParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            Username: adminEmail,
            UserAttributes: [
                { Name: 'email', Value: adminEmail },
                { Name: 'email_verified', Value: 'true' },
                { Name: 'custom:role', Value: 'admin' },
                { Name: 'custom:company_id', Value: companyId },
                { Name: 'custom:org_code', Value: orgCode }
            ],
            MessageAction: 'SUPPRESS'
        };
        
        const createUserResponse = await cognitoClient.send(new AdminCreateUserCommand(createUserParams));
        const cognitoId = createUserResponse.User.Username;
        
        // Set permanent password
        const setPasswordParams = {
            UserPoolId: process.env.COGNITO_USER_POOL_ID,
            Username: adminEmail,
            Password: password,
            Permanent: true
        };
        
        await cognitoClient.send(new AdminSetUserPasswordCommand(setPasswordParams));
        
        // Create company record in DynamoDB
        const now = new Date().toISOString();
        const companyParams = {
            TableName: process.env.DYNAMODB_COMPANIES_TABLE,
            Item: {
                id: companyId,
                name: companyName,
                org_code: orgCode,
                industry: industry,
                company_size: companySize,
                admin_email: adminEmail,
                created_at: now,
                updated_at: now
            }
        };
        
        await docClient.send(new PutCommand(companyParams));
        
        // Create user record in DynamoDB
        const userParams = {
            TableName: process.env.DYNAMODB_USERS_TABLE,
            Item: {
                id: userId,
                cognito_id: cognitoId,
                company_id: companyId,
                email: adminEmail,
                role: 'admin',
                phone_number: phoneNumber || null,
                country_code: countryCode || null,
                created_at: now,
                last_login: null
            }
        };
        
        await docClient.send(new PutCommand(userParams));
        
        // Return success response
        return {
            statusCode: 201,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            body: JSON.stringify({
                success: true,
                data: {
                    orgCode: orgCode,
                    companyId: companyId,
                    message: 'Company registered successfully'
                }
            })
        };
        
    } catch (error) {
        console.error('Error:', error);
        
        // Handle specific Cognito errors
        if (error.name === 'UsernameExistsException') {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'EMAIL_EXISTS',
                        message: 'Email already registered'
                    }
                })
            };
        }
        
        if (error.name === 'InvalidPasswordException') {
            return {
                statusCode: 400,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'INVALID_PASSWORD',
                        message: error.message || 'Password does not meet requirements'
                    }
                })
            };
        }
        
        // Generic error response
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred. Please try again.'
                }
            })
        };
    }
};
