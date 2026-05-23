import { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminSetUserPasswordCommand, AdminInitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID, createHmac } from "crypto";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Calculate SECRET_HASH for Cognito
function calculateSecretHash(username, clientId, clientSecret) {
    const message = username + clientId;
    const hmac = createHmac('sha256', clientSecret);
    hmac.update(message);
    return hmac.digest('base64');
}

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

export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    try {
        // Parse request body - handle both string and already-parsed object
        let body;
        if (typeof event.body === 'string') {
            body = JSON.parse(event.body);
        } else {
            body = event.body;
        }
        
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
        
        // Generate org code (will be validated atomically during write)
        const companyId = randomUUID();
        const userId = randomUUID();
        
        // Try to create company with unique org code (with retries for race conditions)
        let orgCode;
        let companyCreated = false;
        const maxRetries = 5;
        
        for (let attempt = 0; attempt < maxRetries && !companyCreated; attempt++) {
            orgCode = generateOrgCode(companyName);
            
            try {
                // Create Cognito user first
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
                // Extract the actual Cognito user ID (sub claim) from the User attributes
                const subAttribute = createUserResponse.User.Attributes?.find(attr => attr.Name === 'sub');
                const cognitoId = subAttribute ? subAttribute.Value : createUserResponse.User.Username;
                
                // Set permanent password
                const setPasswordParams = {
                    UserPoolId: process.env.COGNITO_USER_POOL_ID,
                    Username: adminEmail,
                    Password: password,
                    Permanent: true
                };
                
                await cognitoClient.send(new AdminSetUserPasswordCommand(setPasswordParams));
                
                // Create company record with conditional write (atomic uniqueness check)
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
                    },
                    ConditionExpression: 'attribute_not_exists(org_code)'
                };
                
                await docClient.send(new PutCommand(companyParams));
                companyCreated = true;
                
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
                
            } catch (error) {
                if (error.name === 'ConditionalCheckFailedException') {
                    // Org code collision - retry with new code
                    console.log(`Org code collision on attempt ${attempt + 1}, retrying...`);
                    if (attempt === maxRetries - 1) {
                        throw new Error('Failed to generate unique organization code after multiple attempts');
                    }
                    continue;
                } else {
                    // Other error - rethrow
                    throw error;
                }
            }
        }
        
        if (!companyCreated) {
            throw new Error('Failed to create company after multiple attempts');
        }
        
        // Auto-login after successful signup
        try {
            const authParams = {
                UserPoolId: process.env.COGNITO_USER_POOL_ID,
                ClientId: process.env.COGNITO_CLIENT_ID,
                AuthFlow: 'ADMIN_USER_PASSWORD_AUTH',
                AuthParameters: {
                    USERNAME: adminEmail,
                    PASSWORD: password,
                    SECRET_HASH: calculateSecretHash(adminEmail, process.env.COGNITO_CLIENT_ID, process.env.COGNITO_CLIENT_SECRET)
                }
            };
            
            const authResponse = await cognitoClient.send(new AdminInitiateAuthCommand(authParams));
            
            // Return success response with tokens and user data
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
                        idToken: authResponse.AuthenticationResult.IdToken,
                        accessToken: authResponse.AuthenticationResult.AccessToken,
                        refreshToken: authResponse.AuthenticationResult.RefreshToken,
                        expiresIn: authResponse.AuthenticationResult.ExpiresIn,
                        user: {
                            id: userId,
                            email: adminEmail,
                            role: 'admin',
                            companyId: companyId,
                            companyName: companyName,
                            orgCode: orgCode,
                            industry: industry
                        },
                        message: 'Company registered successfully'
                    }
                })
            };
        } catch (authError) {
            console.error('Auto-login failed after signup:', authError);
            // Return success without tokens - user will need to login manually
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
                        message: 'Company registered successfully. Please login to continue.'
                    }
                })
            };
        }
        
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
