# Design Document: Profile Management System

## Overview

This design implements a complete profile management system for the SkillSync company dashboard, transforming the mock Profile Button dropdown into a fully functional feature with backend APIs, database storage, and interactive frontend components.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              COMPANY DASHBOARD (React)                       │
│  • ProfileDropdown (displays name/email)                    │
│  • ProfileSettingsModal (edit profile)                      │
│  • PreferencesModal (manage preferences)                    │
│  • SignOut handler                                          │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS + JWT Auth
                         ▼
┌─────────────────────────────────────────────────────────────┐
│            Amazon API Gateway (REST API)                     │
│  GET  /api/profile        → Lambda: get-profile             │
│  PUT  /api/profile        → Lambda: update-profile          │
│  GET  /api/preferences    → Lambda: get-preferences         │
│  PUT  /api/preferences    → Lambda: update-preferences      │
│  POST /api/auth/signout   → Lambda: signout (optional)      │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┴────────────────┐
        ▼                                 ▼
┌──────────────────┐          ┌────────────────────┐
│ AWS Lambda       │          │  Amazon DynamoDB   │
│ • get-profile    │◄────────►│  • Users Table     │
│ • update-profile │          │    - display_name  │
│ • get-prefs      │          │    - profile_pic   │
│ • update-prefs   │          │    - preferences   │
│ • signout        │          │  • Companies Table │
└──────┬───────────┘          └────────────────────┘
       │
       ▼
┌──────────────────┐
│ Amazon Cognito   │
│ • Token verify   │
│ • GlobalSignOut  │
└──────────────────┘
```

## Data Models

### DynamoDB Schema Updates

#### Users Table (Updated)
```typescript
interface User {
  // Existing fields
  id: string;                    // UUID (Partition Key)
  cognito_id: string;            // Cognito user sub
  company_id: string;            // Foreign key to companies
  email: string;                 // User email
  role: 'admin' | 'employee';    // User role
  created_at: string;            // ISO timestamp
  last_login?: string;           // ISO timestamp
  
  // NEW FIELDS
  display_name?: string;         // User's display name (defaults to email prefix)
  profile_picture_url?: string;  // URL to profile picture
  preferences?: {                // User preferences (Map)
    dashboard_density?: 'compact' | 'comfortable';
    default_landing_tab?: string;
    email_notifications?: boolean;
    inapp_notifications?: boolean;
    theme?: 'light' | 'dark' | 'system';
  };
}
```

### API Response Models

#### Profile Response
```typescript
interface ProfileResponse {
  success: true;
  data: {
    id: string;
    email: string;
    display_name: string;
    role: 'admin' | 'employee';
    company_id: string;
    company_name: string;
    org_code?: string;
    profile_picture_url?: string;
    created_at: string;
  }
}
```

#### Preferences Response
```typescript
interface PreferencesResponse {
  success: true;
  data: {
    dashboard_density: 'compact' | 'comfortable';
    default_landing_tab: string;
    email_notifications: boolean;
    inapp_notifications: boolean;
    theme: 'light' | 'dark' | 'system';
  }
}
```

## Component Design

### Lambda Function 1: get-profile

**Purpose:** Return authenticated user's profile data

**Input:** Authorization header with JWT token

**Processing Steps:**
1. Extract and verify JWT token from Authorization header
2. Get user's cognito_id from token claims (sub)
3. Query DynamoDB Users table by cognito_id using GSI
4. Query DynamoDB Companies table by company_id
5. Build profile response with user and company data
6. Return profile data

**Output:**
```typescript
{
  success: true,
  data: {
    id: "uuid",
    email: "admin@company.com",
    display_name: "John Doe",
    role: "admin",
    company_id: "company-uuid",
    company_name: "TechFlow Solutions",
    org_code: "TECH-8921",
    profile_picture_url: "https://...",
    created_at: "2024-01-15T10:30:00Z"
  }
}
```

**Error Handling:**
- Missing/invalid token → 401 Unauthorized
- User not found → 404 Not Found
- Database errors → 500 Internal Server Error

### Lambda Function 2: update-profile

**Purpose:** Update authenticated user's editable profile fields

**Input:**
```typescript
{
  display_name?: string;
  profile_picture_url?: string;
}
```

**Processing Steps:**
1. Extract and verify JWT token
2. Get user's cognito_id from token
3. Validate input fields:
   - display_name: not empty, max 100 chars
   - profile_picture_url: valid URL format
4. Query user by cognito_id
5. Update DynamoDB Users table with new values
6. Return updated profile data

**Output:** Same as get-profile

**Error Handling:**
- Invalid input → 400 Bad Request
- Unauthorized → 401
- User not found → 404
- Database errors → 500

### Lambda Function 3: get-preferences

**Purpose:** Return authenticated user's preferences

**Input:** Authorization header with JWT token

**Processing Steps:**
1. Extract and verify JWT token
2. Get user's cognito_id from token
3. Query DynamoDB Users table by cognito_id
4. Extract preferences from user record
5. Apply defaults if preferences not set
6. Return preferences

**Default Preferences:**
```typescript
{
  dashboard_density: 'comfortable',
  default_landing_tab: 'dashboard',
  email_notifications: true,
  inapp_notifications: true,
  theme: 'system'
}
```

**Output:**
```typescript
{
  success: true,
  data: {
    dashboard_density: 'comfortable',
    default_landing_tab: 'dashboard',
    email_notifications: true,
    inapp_notifications: true,
    theme: 'system'
  }
}
```

### Lambda Function 4: update-preferences

**Purpose:** Save authenticated user's preferences

**Input:**
```typescript
{
  dashboard_density?: 'compact' | 'comfortable';
  default_landing_tab?: string;
  email_notifications?: boolean;
  inapp_notifications?: boolean;
  theme?: 'light' | 'dark' | 'system';
}
```

**Processing Steps:**
1. Extract and verify JWT token
2. Get user's cognito_id from token
3. Validate preference values:
   - dashboard_density: must be 'compact' or 'comfortable'
   - theme: must be 'light', 'dark', or 'system'
   - booleans: must be true or false
4. Query user by cognito_id
5. Merge new preferences with existing
6. Update DynamoDB Users table
7. Return updated preferences

**Output:** Same as get-preferences

**Error Handling:**
- Invalid preference values → 400 Bad Request
- Unauthorized → 401
- Database errors → 500

### Lambda Function 5: signout (Optional)

**Purpose:** Invalidate user's refresh token via Cognito GlobalSignOut

**Input:** Authorization header with AccessToken

**Processing Steps:**
1. Extract AccessToken from Authorization header
2. Call Cognito GlobalSignOut API with AccessToken
3. Return success response

**Output:**
```typescript
{
  success: true,
  message: 'Signed out successfully'
}
```

**Error Handling:**
- Invalid token → 401 Unauthorized
- Cognito errors → 500 Internal Server Error

**Note:** Frontend should clear tokens regardless of API response

## Frontend Components

### Component 1: ProfileDropdown Header

**File:** `src/components/layout/ProfileDropdown.tsx`

**State:**
```typescript
interface ProfileState {
  displayName: string;
  email: string;
  loading: boolean;
}
```

**Behavior:**
- Fetch profile on component mount
- Display loading skeleton while fetching
- Show display_name or email prefix as fallback
- Show email address
- Subscribe to profile updates (via context or event)
- Update immediately when profile changes

**Implementation:**
```typescript
useEffect(() => {
  const fetchProfile = async () => {
    try {
      const response = await apiClient.get('/api/profile');
      setDisplayName(response.data.data.display_name || 
                     response.data.data.email.split('@')[0]);
      setEmail(response.data.data.email);
    } catch (error) {
      // Fallback to token data
      const user = authService.getUser();
      setEmail(user?.email || '');
      setDisplayName(user?.email?.split('@')[0] || 'User');
    }
  };
  fetchProfile();
}, []);
```

### Component 2: ProfileSettingsModal

**File:** `src/components/profile/ProfileSettingsModal.tsx`

**State:**
```typescript
interface ProfileFormState {
  display_name: string;
  profile_picture_url: string;
  email: string; // read-only
  company_name: string; // read-only
  role: string; // read-only
  created_at: string; // read-only
  loading: boolean;
  saving: boolean;
  error: string | null;
  isDirty: boolean;
}
```

**Behavior:**
- Open when "Profile Settings" clicked
- Fetch profile via GET /api/profile
- Display all fields with appropriate controls
- Track form changes (isDirty)
- Enable save button only when changes made
- Validate display_name not empty
- Call PUT /api/profile on save
- Show success toast on save
- Update profile context/state
- Close modal on success

**Form Fields:**
- Display Name: text input (editable)
- Profile Picture URL: text input (editable)
- Email: text display (read-only with tooltip)
- Company: text display (read-only)
- Role: badge display (read-only)
- Member Since: date display (read-only)

### Component 3: PreferencesModal

**File:** `src/components/profile/PreferencesModal.tsx`

**State:**
```typescript
interface PreferencesFormState {
  dashboard_density: 'compact' | 'comfortable';
  default_landing_tab: string;
  email_notifications: boolean;
  inapp_notifications: boolean;
  theme: 'light' | 'dark' | 'system';
  loading: boolean;
  saving: boolean;
  error: string | null;
}
```

**Behavior:**
- Open when "Preferences" clicked
- Fetch preferences via GET /api/preferences
- Display current values in controls
- Call PUT /api/preferences on save
- Apply changes immediately:
  - Dashboard density: update CSS classes
  - Theme: update theme context
  - Default tab: store for next login
- Show success toast on save

**Form Controls:**
- Dashboard Density: Radio buttons (Compact / Comfortable)
- Default Landing Tab: Dropdown (Dashboard / Tasks / Employees / Analytics)
- Email Notifications: Toggle switch
- In-App Notifications: Toggle switch
- Theme: Radio buttons (Light / Dark / System)

### Component 4: SignOut Handler

**File:** `src/services/authService.ts` (update existing)

**Implementation:**
```typescript
async signOut() {
  try {
    // Optional: Call backend signout
    const token = this.getToken();
    if (token) {
      await axios.post('/api/auth/signout', {}, {
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {
        // Ignore errors - always clear local state
      });
    }
  } finally {
    // Always clear tokens regardless of API response
    this.clearAllTokens();
    this.resetAuthState();
    
    // Redirect to login with replace to prevent back navigation
    window.location.replace('/');
  }
}

private clearAllTokens() {
  localStorage.removeItem('skillsync_id_token');
  localStorage.removeItem('skillsync_access_token');
  localStorage.removeItem('skillsync_refresh_token');
  localStorage.removeItem('skillsync_token_expires_at');
  localStorage.removeItem('skillsync_user');
  localStorage.removeItem('skillsync_token');
  localStorage.removeItem('skillsync_login_time');
}
```

## API Gateway Configuration

### New Routes

```yaml
GET /api/profile:
  integration: Lambda (get-profile)
  authorization: Cognito Authorizer
  cors: Enabled
  
PUT /api/profile:
  integration: Lambda (update-profile)
  authorization: Cognito Authorizer
  cors: Enabled
  
GET /api/preferences:
  integration: Lambda (get-preferences)
  authorization: Cognito Authorizer
  cors: Enabled
  
PUT /api/preferences:
  integration: Lambda (update-preferences)
  authorization: Cognito Authorizer
  cors: Enabled
  
POST /api/auth/signout:
  integration: Lambda (signout)
  authorization: Cognito Authorizer
  cors: Enabled
```

### CORS Configuration
```json
{
  "allowOrigins": ["http://localhost:5174", "https://dashboard.skillsync.com"],
  "allowMethods": ["GET", "PUT", "POST", "OPTIONS"],
  "allowHeaders": ["Content-Type", "Authorization"],
  "maxAge": 3600
}
```

## Token Extraction Pattern

All Lambda functions use this pattern to extract user identity:

```javascript
function extractUserFromToken(event) {
  // Get token from Authorization header
  const authHeader = event.headers.Authorization || event.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Missing or invalid Authorization header');
  }
  
  // Extract token
  const token = authHeader.substring(7);
  
  // Decode JWT (without verification - API Gateway already verified)
  const payload = JSON.parse(
    Buffer.from(token.split('.')[1], 'base64').toString()
  );
  
  // Return cognito_id (sub claim)
  return {
    cognito_id: payload.sub,
    email: payload.email
  };
}
```

## Database Migration

### Step 1: Add New Fields to Users Table

No schema migration needed for DynamoDB (schemaless), but document new fields:

**New Attributes:**
- `display_name` (String, optional)
- `profile_picture_url` (String, optional)
- `preferences` (Map, optional)

### Step 2: Backfill Display Names (Optional)

Run one-time script to set display_name for existing users:

```javascript
// For each user without display_name
if (!user.display_name) {
  user.display_name = user.email.split('@')[0];
}
```

## Security Considerations

### Authentication
- All endpoints require valid JWT token
- API Gateway Cognito Authorizer validates tokens
- Lambda extracts user identity from verified token
- No user_id accepted in request body

### Authorization
- Users can only access their own profile and preferences
- cognito_id from token used to query database
- No cross-user data access possible

### Input Validation
- Display name: max 100 characters, not empty
- Profile picture URL: valid URL format, HTTPS only
- Preference values: validated against allowed options
- XSS prevention: sanitize URLs before storage

### Data Privacy
- Profile data only returned to authenticated owner
- Preferences not shared across users
- No sensitive data logged to CloudWatch

## Error Handling Strategy

### Lambda Error Responses

```typescript
// Validation Error
{
  statusCode: 400,
  body: JSON.stringify({
    success: false,
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Display name cannot be empty',
      field: 'display_name'
    }
  })
}

// Unauthorized
{
  statusCode: 401,
  body: JSON.stringify({
    success: false,
    error: {
      code: 'UNAUTHORIZED',
      message: 'Invalid or expired token'
    }
  })
}

// Not Found
{
  statusCode: 404,
  body: JSON.stringify({
    success: false,
    error: {
      code: 'USER_NOT_FOUND',
      message: 'User profile not found'
    }
  })
}

// Internal Error
{
  statusCode: 500,
  body: JSON.stringify({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An error occurred. Please try again.'
    }
  })
}
```

### Frontend Error Handling

```typescript
try {
  await updateProfile(data);
  showSuccessToast('Profile updated successfully');
} catch (error) {
  if (error.response?.status === 400) {
    showErrorToast(error.response.data.error.message);
  } else if (error.response?.status === 401) {
    // Token expired - redirect to login
    authService.logout();
    navigate('/login');
  } else {
    showErrorToast('Failed to update profile. Please try again.');
  }
}
```

## Deployment Configuration

### Environment Variables

**Lambda Functions:**
```bash
COGNITO_USER_POOL_ID=us-east-1_QdUF837oq
COGNITO_CLIENT_ID=5646sm5qiponjhrlgo9l1h1ht4
DYNAMODB_USERS_TABLE=skillsync-users
DYNAMODB_COMPANIES_TABLE=skillsync-companies
AWS_REGION=us-east-1
```

**Frontend:**
```bash
VITE_API_BASE_URL=https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod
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
        "dynamodb:GetItem",
        "dynamodb:Query",
        "dynamodb:UpdateItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/skillsync-users",
        "arn:aws:dynamodb:*:*:table/skillsync-users/index/*",
        "arn:aws:dynamodb:*:*:table/skillsync-companies"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "cognito-idp:GlobalSignOut"
      ],
      "Resource": "arn:aws:cognito-idp:*:*:userpool/*"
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
- Test token extraction logic
- Test input validation
- Test default preferences logic
- Test error handling

### Integration Tests
- Test GET /profile with valid token
- Test PUT /profile with valid data
- Test GET /preferences returns defaults
- Test PUT /preferences saves correctly
- Test unauthorized access returns 401
- Test invalid input returns 400

### Manual Testing Checklist
- [ ] Profile dropdown shows real name and email
- [ ] Profile Settings modal opens and loads data
- [ ] Can edit display name and save
- [ ] Email field is read-only
- [ ] Profile dropdown updates after save
- [ ] Preferences modal opens and loads data
- [ ] Can change preferences and save
- [ ] Dashboard density applies immediately
- [ ] Theme changes apply immediately
- [ ] Sign out clears all tokens
- [ ] Cannot navigate back after sign out
- [ ] All modals match dashboard design

## Monitoring and Logging

### CloudWatch Metrics
- Lambda invocation count per endpoint
- Lambda error rate
- Lambda duration
- API Gateway 4xx/5xx errors
- DynamoDB read/write capacity

### CloudWatch Logs
- All Lambda invocations logged
- Error stack traces captured
- User actions logged (profile updates, preference changes)
- Token validation failures logged

### Alarms
- Lambda error rate > 5%
- API Gateway 5xx errors > 10
- Lambda duration > 3 seconds

## Future Enhancements

1. **Profile Picture Upload**
   - S3 bucket for image storage
   - Image resize/optimization
   - Upload endpoint

2. **Password Change**
   - Cognito ChangePassword flow
   - Password strength validation
   - Email confirmation

3. **Email Change**
   - Cognito email change flow
   - Verification code
   - Update DynamoDB on confirmation

4. **Activity Log**
   - Track profile changes
   - Track preference changes
   - Display in settings modal

5. **Export Data**
   - GDPR compliance
   - Download profile data
   - Download activity history

## Success Criteria

✅ Profile dropdown displays real user data  
✅ Profile Settings modal fully functional  
✅ Preferences modal fully functional  
✅ All preferences persist across sessions  
✅ Sign out completely clears session  
✅ All endpoints protected with authentication  
✅ No hardcoded data in UI  
✅ Matches existing dashboard design  
✅ All error cases handled gracefully  
✅ Documentation updated
