# Design Document: SkillSync AWS Authentication Backend

## Overview

This design implements a serverless authentication system using AWS Cognito, Lambda, API Gateway, and DynamoDB. The system connects the existing frontend login/signup pages (CompanyAuth.tsx and EmployeeLogin.tsx) to a fully functional backend that supports multi-tenant company registration, admin authentication, and employee authentication with JWT token management.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  FRONTEND (React + Vite)                     │
│  • CompanyAuth.tsx (Admin Login/Signup)                     │
│  • EmployeeLogin.tsx (Employee Login)                       │
│  • authService.ts (API calls)                               │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────┐
│            Amazon API Gateway (REST API)                     │
│  POST /api/auth/company/signup  → Lambda: company-signup    │
│  POST /api/auth/company/login   → Lambda: company-login     │
│  POST /api/auth/employee/login  → Lambda: employee-login    │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
   ┌─────────┐      ┌─────────┐     ┌──────────┐
   │ Lambda  │      │ Lambda  │     │  Lambda  │
   │ Company │      │ Company │     │ Employee │
   │ Signup  │      │ Login   │     │  Login   │
   └────┬────┘      └────┬────┘     └────┬─────┘
        │                │               │
        └────────────────┴───────────────┘
                         │
        ┌────────────────┴────────────────┐
        ▼                                 ▼
┌──────────────────┐          ┌────────────────────┐
│ Amazon Cognito   │          │  Amazon DynamoDB   │
│ • User Pool      │          │  • Companies Table │
│ • JWT Tokens     │          │  • Users Table     │
│ • Password Hash  │          │                    │
└──────────────────┘          └────────────────────┘
```

### Technology Stack

- **Authentication:** AWS Cognito User Pool
- **Compute:** AWS Lambda (Node.js 20.x with TypeScript)
- **API Layer:** Amazon API Gateway (REST API)
- **Database:** Amazon DynamoDB
- **Logging:** Amazon CloudWatch
- **IaC:** AWS SAM (Serverless Application Model)

## Data Models

### DynamoDB Schema

#### Companies Table
```typescript
interface Company {
  id: string;                    // UUID (Partition Key)
  name: string;                  // Company name
  org_code: string;              // Unique org code (e.g., "TECH-8921")
  industry: string;              // Industry type
  company_size: string;          // Size range
  admin_email: string;           // Admin email
  created_at: string;            // ISO timestamp
  updated_at: string;            // ISO timestamp
}

// GSI: org_code-index
// Partition Key: org_code
```

#### Users Table
```typescript
interface User {
  id: string;                    // UUID (Partition Key)
  cognito_id: string;            // Cognito user sub
  company_id: string;            // Foreign key to companies
  email: string;                 // User email
  username?: string;             // Username (for employees)
  role: 'admin' | 'employee';    // User role
  phone_number?: string;         // Optional phone
  country_code?: string;         // Optional country code
  created_at: string;            // ISO timestamp
  last_login?: string;           // ISO timestamp
}

// GSI: email-index (Partition Key: email)
// GSI: cognito_id-index (Partition Key: cognito_id)
```

### Cognito User Attributes
```typescript
interface CognitoUser {
  sub: string;                   // Cognito user ID
  email: string;                 // Email (username)
  'custom:role': 'admin' | 'employee';
  'custom:company_id': string;   // UUID
  'custom:org_code': string;     // Organization code
}
```

## Component Design

### Lambda Function 1: company-signup

**Purpose:** Handle company registration and admin user creation

**Input:**
```typescript
interface CompanySignupRequest {
  companyName: string;
  adminEmail: string;
  password: string;
  confirmPassword: string;
  phoneNumber?: string;
  countryCode?: string;
  industry: string;
  companySize: string;
}
```

**Processing Steps:**
1. Validate input (all required fields present)
2. Validate password matches confirmPassword
3. Generate unique organization code (format: XXXX-####)
4. Check if org code already exists (retry if collision)
5. Create Cognito user with AdminCreateUser
6. Set custom attributes (role: admin, company_id, org_code)
7. Create company record in DynamoDB
8. Create user record in DynamoDB
9. Return org code to frontend

**Output:**
```typescript
interface CompanySignupResponse {
  success: true;
  data: {
    orgCode: string;
    companyId: string;
    message: string;
  }
}
```

**Error Handling:**
- Email already exists → 400 Bad Request
- Validation errors → 400 Bad Request
- Cognito errors → 500 Internal Server Error
- DynamoDB errors → 500 Internal Server Error


### Lambda Function 2: company-login

**Purpose:** Authenticate company admin and return JWT token

**Input:**
```typescript
interface CompanyLoginRequest {
  email: string;
  password: string;
}
```

**Processing Steps:**
1. Validate input (email and password present)
2. Authenticate with Cognito using InitiateAuth
3. Verify user has admin role from custom attributes
4. Query DynamoDB Users table by email
5. Query DynamoDB Companies table by company_id
6. Update last_login timestamp
7. Return JWT token and user profile

**Output:**
```typescript
interface CompanyLoginResponse {
  success: true;
  data: {
    token: string;              // JWT access token
    refreshToken: string;       // Refresh token
    user: {
      id: string;
      email: string;
      role: 'admin';
      companyId: string;
      companyName: string;
      orgCode: string;
    }
  }
}
```

**Error Handling:**
- Invalid credentials → 401 Unauthorized
- User not admin → 403 Forbidden
- User not found in DynamoDB → 404 Not Found
- Cognito errors → 500 Internal Server Error

### Lambda Function 3: employee-login

**Purpose:** Authenticate employee using org code and username

**Input:**
```typescript
interface EmployeeLoginRequest {
  orgCode: string;
  username: string;
  password: string;
}
```

**Processing Steps:**
1. Validate input (all fields present)
2. Query DynamoDB Companies table by org_code (using GSI)
3. If company not found → return 401
4. Construct email: `{username}@{company_id}.skillsync.internal`
5. Authenticate with Cognito using constructed email
6. Verify user has employee role
7. Query DynamoDB Users table by cognito_id
8. Update last_login timestamp
9. Return JWT token and user profile

**Output:**
```typescript
interface EmployeeLoginResponse {
  success: true;
  data: {
    token: string;
    refreshToken: string;
    user: {
      id: string;
      username: string;
      role: 'employee';
      companyId: string;
      companyName: string;
    }
  }
}
```

**Error Handling:**
- Invalid org code → 401 Unauthorized
- Invalid credentials → 401 Unauthorized
- User not employee → 403 Forbidden
- Cognito errors → 500 Internal Server Error

## API Gateway Configuration

### REST API Setup

**API Name:** skillsync-api  
**Stage:** dev  
**Base URL:** `https://{api-id}.execute-api.{region}.amazonaws.com/dev`

### Routes

```yaml
POST /api/auth/company/signup:
  integration: Lambda (company-signup)
  authorization: None
  cors: Enabled
  
POST /api/auth/company/login:
  integration: Lambda (company-login)
  authorization: None
  cors: Enabled
  
POST /api/auth/employee/login:
  integration: Lambda (employee-login)
  authorization: None
  cors: Enabled
```

### CORS Configuration

```json
{
  "allowOrigins": ["http://localhost:5173", "https://skillsync.com"],
  "allowMethods": ["POST", "OPTIONS"],
  "allowHeaders": ["Content-Type", "Authorization"],
  "maxAge": 3600
}
```

### Request/Response Mapping

**Request Validation:**
- Content-Type must be application/json
- Body must be valid JSON
- Required fields validated by Lambda

**Response Headers:**
```json
{
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*"
}
```

## Cognito Configuration

### User Pool Settings

**Pool Name:** skillsync-users  
**Username:** Email address  
**Password Policy:**
- Minimum length: 8 characters
- Require uppercase letters
- Require lowercase letters
- Require numbers
- Require special characters: No

**Custom Attributes:**
```typescript
{
  "custom:role": "String",        // "admin" or "employee"
  "custom:company_id": "String",  // UUID
  "custom:org_code": "String"     // Organization code
}
```

**Token Configuration:**
- Access token expiration: 1 hour
- Refresh token expiration: 30 days
- ID token expiration: 1 hour

### App Client Settings

**Client Name:** skillsync-web-client  
**Auth Flows:**
- ALLOW_USER_PASSWORD_AUTH (for login)
- ALLOW_REFRESH_TOKEN_AUTH (for token refresh)
- ALLOW_ADMIN_USER_PASSWORD_AUTH (for admin operations)

**No Client Secret:** True (for public web apps)

## Organization Code Generation

### Algorithm

```typescript
function generateOrgCode(companyName: string): string {
  // Extract first 4 letters from company name
  const prefix = companyName
    .replace(/[^a-zA-Z]/g, '')  // Remove non-letters
    .substring(0, 4)
    .toUpperCase()
    .padEnd(4, 'X');            // Pad with X if < 4 letters
  
  // Generate 4 random digits
  const suffix = Math.floor(1000 + Math.random() * 9000);
  
  return `${prefix}-${suffix}`;
}

// Examples:
// "TechFlow Solutions" → "TECH-8921"
// "ABC" → "ABCX-5432"
// "My Company" → "MYCO-7654"
```

### Uniqueness Check

```typescript
async function ensureUniqueOrgCode(
  companyName: string,
  maxRetries: number = 5
): Promise<string> {
  for (let i = 0; i < maxRetries; i++) {
    const orgCode = generateOrgCode(companyName);
    
    // Check if exists in DynamoDB
    const exists = await checkOrgCodeExists(orgCode);
    
    if (!exists) {
      return orgCode;
    }
  }
  
  throw new Error('Failed to generate unique org code');
}
```

## Frontend Integration

### Authentication Service

**File:** `src/services/authService.ts`

```typescript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const authService = {
  async companySignup(data: CompanySignupRequest) {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/company/signup`,
      data
    );
    return response.data;
  },

  async companyLogin(email: string, password: string) {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/company/login`,
      { email, password }
    );
    
    // Store token and user data
    if (response.data.success) {
      localStorage.setItem('skillsync_token', response.data.data.token);
      localStorage.setItem('skillsync_refresh_token', response.data.data.refreshToken);
      localStorage.setItem('skillsync_user', JSON.stringify(response.data.data.user));
    }
    
    return response.data;
  },

  async employeeLogin(orgCode: string, username: string, password: string) {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/employee/login`,
      { orgCode, username, password }
    );
    
    // Store token and user data
    if (response.data.success) {
      localStorage.setItem('skillsync_token', response.data.data.token);
      localStorage.setItem('skillsync_refresh_token', response.data.data.refreshToken);
      localStorage.setItem('skillsync_user', JSON.stringify(response.data.data.user));
    }
    
    return response.data;
  },

  logout() {
    localStorage.removeItem('skillsync_token');
    localStorage.removeItem('skillsync_refresh_token');
    localStorage.removeItem('skillsync_user');
  },

  getToken(): string | null {
    return localStorage.getItem('skillsync_token');
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('skillsync_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
};
```

### Axios Interceptor

**File:** `src/services/apiClient.ts`

```typescript
import axios from 'axios';
import { authService } from './authService';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = authService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authService.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### Protected Route Component

**File:** `src/components/ProtectedRoute.tsx`

```typescript
import { Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'employee';
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getUser();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
```

### Updated CompanyAuth.tsx

```typescript
// Add to handleLogin function
const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    const response = await authService.companyLogin(
      loginForm.email,
      loginForm.password
    );
    
    if (response.success) {
      // Redirect to admin dashboard
      window.location.href = '/admin-dashboard';
    }
  } catch (error) {
    console.error('Login failed:', error);
    // Show error message to user
  }
};

// Add to handleSignup function
const handleSignup = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    const response = await authService.companySignup(signupForm);
    
    if (response.success) {
      setGeneratedOrgCode(response.data.orgCode);
      setShowOrgCode(true);
    }
  } catch (error) {
    console.error('Signup failed:', error);
    // Show error message to user
  }
};
```

### Updated EmployeeLogin.tsx

```typescript
// Add to handleSubmit function
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Validation...
  
  try {
    const response = await authService.employeeLogin(
      loginForm.orgCode,
      loginForm.username,
      loginForm.password
    );
    
    if (response.success) {
      // Save org code if remember is checked
      if (loginForm.rememberOrgCode) {
        localStorage.setItem('rememberedOrgCode', loginForm.orgCode);
      }
      
      // Redirect to marketplace
      window.location.href = '/marketplace';
    }
  } catch (error) {
    console.error('Login failed:', error);
    // Show error message to user
  }
};
```

## Error Handling Strategy

### Error Response Format

```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  }
}
```

### Error Codes

```typescript
enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  EMAIL_EXISTS = 'EMAIL_EXISTS',
  ORG_CODE_NOT_FOUND = 'ORG_CODE_NOT_FOUND',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}
```

### Lambda Error Handler

```typescript
function handleError(error: any): ErrorResponse {
  console.error('Error:', error);
  
  // Cognito errors
  if (error.name === 'UsernameExistsException') {
    return {
      success: false,
      error: {
        code: 'EMAIL_EXISTS',
        message: 'Email already registered'
      }
    };
  }
  
  if (error.name === 'NotAuthorizedException') {
    return {
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password'
      }
    };
  }
  
  // Default error
  return {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An error occurred. Please try again.'
    }
  };
}
```

## Security Considerations

### Password Security
- Passwords hashed by Cognito using bcrypt
- Minimum 8 characters enforced
- Never logged or stored in plain text
- Transmitted over HTTPS only

### Token Security
- JWT tokens signed by Cognito
- Short expiration (1 hour) for access tokens
- Refresh tokens for extended sessions
- Tokens stored in localStorage (consider httpOnly cookies for production)

### API Security
- CORS configured for specific origins
- Rate limiting on API Gateway (future)
- Input validation on all endpoints
- SQL injection prevented by DynamoDB (NoSQL)

### Data Privacy
- User passwords never stored in DynamoDB
- Sensitive data encrypted at rest in DynamoDB
- CloudWatch logs sanitized (no passwords logged)

## Deployment Configuration

### Environment Variables

```bash
# Lambda Functions
COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
DYNAMODB_COMPANIES_TABLE=skillsync-companies
DYNAMODB_USERS_TABLE=skillsync-users
AWS_REGION=us-east-1

# Frontend
VITE_API_BASE_URL=https://xxxxxx.execute-api.us-east-1.amazonaws.com/dev
```

### IAM Permissions

**Lambda Execution Role:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "cognito-idp:AdminCreateUser",
        "cognito-idp:AdminSetUserPassword",
        "cognito-idp:AdminInitiateAuth",
        "cognito-idp:AdminGetUser"
      ],
      "Resource": "arn:aws:cognito-idp:*:*:userpool/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:Query",
        "dynamodb:UpdateItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/skillsync-companies",
        "arn:aws:dynamodb:*:*:table/skillsync-companies/index/*",
        "arn:aws:dynamodb:*:*:table/skillsync-users",
        "arn:aws:dynamodb:*:*:table/skillsync-users/index/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

## Testing Strategy

### Unit Tests
- Test organization code generation
- Test input validation
- Test error handling
- Test token parsing

### Integration Tests
- Test Cognito user creation
- Test DynamoDB operations
- Test API Gateway routing
- Test end-to-end authentication flow

### Manual Testing Checklist
- [ ] Company can register successfully
- [ ] Organization code is displayed
- [ ] Admin can log in with email/password
- [ ] Employee can log in with org code/username
- [ ] Invalid credentials return 401
- [ ] Invalid org code returns 401
- [ ] JWT token is stored in localStorage
- [ ] Protected routes redirect when not authenticated
- [ ] Admin redirects to /admin-dashboard
- [ ] Employee redirects to /marketplace

## Monitoring and Logging

### CloudWatch Logs
- All Lambda invocations logged
- Error stack traces captured
- Request/response bodies logged (sanitized)
- Performance metrics tracked

### CloudWatch Metrics
- Lambda invocation count
- Lambda error rate
- Lambda duration
- API Gateway 4xx/5xx errors
- DynamoDB read/write capacity

### Alarms
- Lambda error rate > 5%
- API Gateway 5xx errors > 10
- DynamoDB throttling events

## Future Enhancements

1. **Password Reset Flow**
   - Forgot password endpoint
   - Email verification code
   - Reset password endpoint

2. **Email Verification**
   - Send verification email on signup
   - Verify email endpoint
   - Resend verification code

3. **Token Refresh**
   - Automatic token refresh before expiration
   - Refresh token endpoint
   - Silent authentication

4. **Multi-Factor Authentication**
   - SMS or TOTP MFA
   - MFA setup endpoint
   - MFA verification

5. **Employee Registration**
   - Admin creates employee accounts
   - Employee invitation emails
   - First-time password setup

## Success Criteria

✅ Company registration creates Cognito user and DynamoDB records  
✅ Organization code is unique and displayed to admin  
✅ Admin login returns valid JWT token  
✅ Employee login with org code returns valid JWT token  
✅ Frontend stores tokens and redirects appropriately  
✅ All authentication flows complete within 1 second  
✅ Error messages are user-friendly and secure  
✅ Infrastructure deployed via AWS SAM template
