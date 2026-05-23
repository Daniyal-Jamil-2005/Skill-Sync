# SkillSync AWS Backend Architecture

## AWS Services Stack

### Core Services

#### 1. **AWS Lambda**
**Purpose:** Serverless compute for all API logic

**Functions We'll Create:**
- `skillsync-auth-api` - Authentication operations
- `skillsync-tasks-api` - Task CRUD operations
- `skillsync-users-api` - User profile management
- `skillsync-notifications-api` - Notification system
- `skillsync-ai-scoring` - AI feasibility calculations
- `skillsync-auto-assign` - Automatic task assignment

**Endpoints Handled:**
```
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

GET    /tasks
GET    /tasks/:id
POST   /tasks
PUT    /tasks/:id
DELETE /tasks/:id
POST   /tasks/:id/claim
POST   /tasks/:id/complete
POST   /tasks/:id/abandon
GET    /tasks/search

GET    /users/me
PUT    /users/me
GET    /users/me/tasks
POST   /users/me/skills
DELETE /users/me/skills/:skillId

GET    /notifications
PUT    /notifications/:id/read
POST   /notifications/mark-all-read

GET    /analytics/overview
GET    /analytics/task-distribution
GET    /analytics/user-performance

POST   /ai/calculate-feasibility
GET    /ai/recommendations
```

---

#### 2. **Amazon API Gateway**
**Purpose:** HTTP API routing and request handling

**Configuration:**
- REST API endpoint
- CORS enabled for frontend domain
- Request validation
- Rate limiting (1000 requests/minute per user)
- API key authentication (optional)
- Integration with Cognito authorizer

**Routes:**
```
https://api.skillsync.com/dev/auth/*     → Lambda: skillsync-auth-api
https://api.skillsync.com/dev/tasks/*    → Lambda: skillsync-tasks-api
https://api.skillsync.com/dev/users/*    → Lambda: skillsync-users-api
https://api.skillsync.com/dev/notifications/* → Lambda: skillsync-notifications-api
https://api.skillsync.com/dev/analytics/* → Lambda: skillsync-analytics-api
https://api.skillsync.com/dev/ai/*       → Lambda: skillsync-ai-scoring
```

**Security:**
- Cognito JWT token validation
- Request throttling
- Input validation

---

#### 3. **Amazon Cognito**
**Purpose:** User authentication and authorization

**User Pool Configuration:**
- Email-based registration
- Password requirements: min 8 chars, uppercase, lowercase, number
- Email verification required
- JWT token expiration: 1 hour
- Refresh token expiration: 30 days

**User Attributes:**
```
Standard Attributes:
- email (required, unique)
- name
- given_name
- family_name

Custom Attributes:
- custom:role (user, manager, admin)
- custom:total_points
- custom:rank
```

**Authentication Flow:**
1. User registers → Cognito creates user → Email verification
2. User logs in → Cognito validates → Returns JWT + Refresh tokens
3. Frontend stores tokens → Sends JWT in Authorization header
4. API Gateway validates JWT → Routes to Lambda
5. Token expires → Frontend uses refresh token → Gets new JWT

**Integration Points:**
- API Gateway Authorizer (validates JWT)
- Lambda functions (get user info from JWT)
- Frontend (stores and manages tokens)

---

#### 4. **Amazon DynamoDB**
**Purpose:** Primary NoSQL database for all application data

**Tables:**

##### Table 1: **Users**
```
Primary Key: PK (Partition Key)
Sort Key: SK (Sort Key)

PK Format: USER#<userId>
SK Format: PROFILE

Attributes:
- userId (string)
- email (string)
- cognitoId (string) - Link to Cognito user
- firstName (string)
- lastName (string)
- bio (string)
- totalPoints (number)
- rank (string) - Beginner, Intermediate, Advanced, Expert
- createdAt (string - ISO timestamp)
- updatedAt (string - ISO timestamp)

GSI1 (Global Secondary Index):
- PK: EMAIL#<email>
- SK: PROFILE
- Purpose: Query user by email
```

##### Table 2: **Tasks**
```
Primary Key: PK
Sort Key: SK

PK Format: TASK#<taskId>
SK Format: METADATA

Attributes:
- taskId (string)
- title (string)
- description (string)
- rewardPoints (number)
- requiredSkills (list of strings)
- status (string) - OPEN, ASSIGNED, COMPLETED
- aiFeasibilityScore (number, optional)
- createdBy (string) - userId
- assignedTo (string, optional) - userId
- completedAt (string, optional)
- createdAt (string)
- updatedAt (string)

GSI1 (Status Index):
- PK: STATUS#<status>
- SK: CREATED_AT#<timestamp>
- Purpose: Query tasks by status, sorted by creation date

GSI2 (Assigned User Index):
- PK: ASSIGNED_TO#<userId>
- SK: TASK#<taskId>
- Purpose: Query tasks assigned to specific user
```

##### Table 3: **UserTasks**
```
Primary Key: PK
Sort Key: SK

PK Format: USER#<userId>
SK Format: TASK#<taskId>#<status>

Attributes:
- userId (string)
- taskId (string)
- status (string) - CLAIMED, COMPLETED, ABANDONED
- claimedAt (string)
- completedAt (string, optional)
- abandonedAt (string, optional)
- pointsEarned (number, optional)

GSI1 (Task Index):
- PK: TASK#<taskId>
- SK: USER#<userId>
- Purpose: Query all users who interacted with a task
```

##### Table 4: **Skills**
```
Primary Key: PK
Sort Key: SK

PK Format: SKILL#<skillId>
SK Format: METADATA

Attributes:
- skillId (string)
- name (string)
- category (string)
- createdAt (string)

GSI1 (Name Index):
- PK: SKILL_NAME#<name>
- SK: METADATA
- Purpose: Query skill by name
```

##### Table 5: **UserSkills**
```
Primary Key: PK
Sort Key: SK

PK Format: USER#<userId>
SK Format: SKILL#<skillId>

Attributes:
- userId (string)
- skillId (string)
- skillName (string)
- proficiencyLevel (number) - 1-5
- addedAt (string)

GSI1 (Skill Index):
- PK: SKILL#<skillId>
- SK: USER#<userId>
- Purpose: Query all users with a specific skill
```

##### Table 6: **Notifications**
```
Primary Key: PK
Sort Key: SK

PK Format: USER#<userId>
SK Format: NOTIFICATION#<timestamp>#<notificationId>

Attributes:
- notificationId (string)
- userId (string)
- type (string) - TASK_ASSIGNED, TASK_COMPLETED, NEW_MATCH
- title (string)
- message (string)
- read (boolean)
- relatedTaskId (string, optional)
- createdAt (string)

GSI1 (Unread Index):
- PK: USER#<userId>#UNREAD
- SK: CREATED_AT#<timestamp>
- Purpose: Query unread notifications for user
```

##### Table 7: **TaskHistory**
```
Primary Key: PK
Sort Key: SK

PK Format: TASK#<taskId>
SK Format: HISTORY#<timestamp>#<historyId>

Attributes:
- historyId (string)
- taskId (string)
- userId (string)
- action (string) - CREATED, CLAIMED, COMPLETED, ABANDONED
- pointsEarned (number, optional)
- createdAt (string)

GSI1 (User History Index):
- PK: USER#<userId>
- SK: HISTORY#<timestamp>
- Purpose: Query user's task history
```

**DynamoDB Access Patterns:**
```
1. Get user by ID: Query Users where PK = USER#<userId>
2. Get user by email: Query Users.GSI1 where PK = EMAIL#<email>
3. Get all open tasks: Query Tasks.GSI1 where PK = STATUS#OPEN
4. Get user's active tasks: Query UserTasks where PK = USER#<userId> and SK begins_with TASK#
5. Get task details: Query Tasks where PK = TASK#<taskId>
6. Get user's skills: Query UserSkills where PK = USER#<userId>
7. Get unread notifications: Query Notifications.GSI1 where PK = USER#<userId>#UNREAD
8. Get task history: Query TaskHistory where PK = TASK#<taskId>
```

---

#### 5. **Amazon EventBridge**
**Purpose:** Event-driven automation and scheduling

**Rules We'll Create:**

##### Rule 1: Task Auto-Assignment Timer
```
Event Pattern: Custom event from Lambda when task is created
Target: Step Function (auto-assignment workflow)
Schedule: Triggered 3 hours after task creation
```

##### Rule 2: Daily Analytics Update
```
Schedule: cron(0 9 * * ? *) - Every day at 9 AM UTC
Target: Lambda (calculate-daily-analytics)
```

##### Rule 3: Task Completion Event
```
Event Pattern: Custom event when task is completed
Target: Lambda (send-completion-notification)
```

##### Rule 4: New Task Match Notification
```
Event Pattern: Custom event when AI finds good match
Target: Lambda (send-match-notification)
```

**Event Formats:**
```json
// Task Created Event
{
  "source": "skillsync.tasks",
  "detail-type": "TaskCreated",
  "detail": {
    "taskId": "task-123",
    "title": "Task Title",
    "requiredSkills": ["Python", "AWS"],
    "rewardPoints": 500
  }
}

// Task Completed Event
{
  "source": "skillsync.tasks",
  "detail-type": "TaskCompleted",
  "detail": {
    "taskId": "task-123",
    "userId": "user-456",
    "pointsEarned": 500
  }
}
```

---

#### 6. **AWS Step Functions**
**Purpose:** Orchestrate complex multi-step workflows

**State Machines We'll Create:**

##### State Machine 1: Task Claiming Workflow
```
States:
1. ValidateUser - Check user exists and is active
2. CheckTaskAvailable - Verify task is OPEN
3. ClaimTask - Update task status to ASSIGNED
4. UpdateUserTasks - Create UserTasks record
5. SendNotification - Notify user of successful claim
6. Success/Failure - End states

Error Handling:
- Retry on DynamoDB throttling (3 attempts)
- Catch validation errors → Return error response
```

##### State Machine 2: Task Completion Workflow
```
States:
1. ValidateCompletion - Check user owns the task
2. UpdateTaskStatus - Set task to COMPLETED
3. AwardPoints - Add points to user profile
4. UpdateUserStats - Increment tasks_completed
5. CreateHistory - Log in TaskHistory
6. SendNotification - Notify user and manager
7. UpdateLeaderboard - Recalculate rankings
8. Success

Error Handling:
- Rollback on failure
- Retry on transient errors
```

##### State Machine 3: AI Auto-Assignment Workflow
```
States:
1. GetOpenTasks - Query tasks with STATUS = OPEN
2. GetEligibleUsers - Query users with matching skills
3. CalculateFeasibilityScores - Call Bedrock for each user-task pair
4. RankCandidates - Sort by feasibility score
5. AssignTask - Update task with best match
6. SendNotification - Notify assigned user
7. Success

Parallel Execution:
- Calculate scores for multiple users in parallel
- Timeout: 30 seconds
```

---

#### 7. **Amazon Bedrock**
**Purpose:** AI-powered task matching and recommendations

**Models We'll Use:**
- **Claude 3 Sonnet** - Task-user matching, feasibility scoring
- **Claude 3 Haiku** - Quick recommendations, text analysis

**Use Cases:**

##### Use Case 1: AI Feasibility Score Calculation
```
Lambda Function: skillsync-ai-scoring

Input:
{
  "userId": "user-123",
  "taskId": "task-456",
  "userSkills": ["Python", "AWS", "React"],
  "userProficiency": [4, 3, 5],
  "taskRequiredSkills": ["Python", "AWS"],
  "userPastPerformance": {
    "completedTasks": 15,
    "averageRating": 4.5,
    "completionRate": 0.93
  }
}

Bedrock Prompt:
"Analyze the match between this user and task. 
User skills: Python (4/5), AWS (3/5), React (5/5)
Task requirements: Python, AWS
Past performance: 15 tasks completed, 93% completion rate, 4.5 avg rating

Return a feasibility score from 0-100 and brief explanation."

Output:
{
  "feasibilityScore": 85,
  "explanation": "Strong match. User has required skills with good proficiency. Excellent track record.",
  "confidence": "high"
}
```

##### Use Case 2: Task Recommendations
```
Lambda Function: skillsync-ai-recommendations

Input:
{
  "userId": "user-123",
  "userProfile": { ... },
  "availableTasks": [ ... ]
}

Bedrock Prompt:
"Given this user's profile and skills, recommend the top 5 tasks from the available list. 
Consider skill match, difficulty level, and user's experience."

Output:
{
  "recommendations": [
    {
      "taskId": "task-789",
      "score": 95,
      "reason": "Perfect skill match, appropriate difficulty"
    },
    ...
  ]
}
```

##### Use Case 3: Smart Task Categorization
```
Lambda Function: skillsync-task-analysis

Input:
{
  "taskTitle": "Build REST API for user authentication",
  "taskDescription": "Create secure authentication endpoints..."
}

Bedrock Prompt:
"Analyze this task and suggest required skills and estimated difficulty."

Output:
{
  "suggestedSkills": ["Node.js", "Express", "JWT", "Security"],
  "difficulty": "Intermediate",
  "estimatedHours": 8
}
```

---

#### 8. **Amazon Bedrock AgentCore**
**Purpose:** Autonomous AI agent for intelligent task management

**Agent Configuration:**

##### Agent: SkillSync Agentic Manager
```
Role: Autonomous task assignment and workload optimization

Capabilities:
1. Analyze all open tasks
2. Evaluate all available employees
3. Make optimal task assignments
4. Balance workload across team
5. Learn from assignment outcomes

Tools Available to Agent:
- get_open_tasks() - Query DynamoDB for OPEN tasks
- get_available_users() - Query users with capacity
- calculate_match_score() - Use Bedrock for scoring
- assign_task() - Update DynamoDB
- send_notification() - Notify user
- get_user_workload() - Check current assignments
- get_historical_performance() - Query TaskHistory

Decision Logic:
- Maximize skill match scores
- Balance workload (max 3 active tasks per user)
- Prioritize high-reward tasks
- Consider user preferences
- Learn from completion rates
```

**Invocation:**
```
Trigger: EventBridge schedule (every hour)
OR
Trigger: Manual invocation from Manager Dashboard

Lambda Function: skillsync-agent-manager
→ Invokes Bedrock Agent
→ Agent executes multi-step reasoning
→ Makes assignments
→ Returns summary report
```

**Agent Prompt:**
```
You are the SkillSync Agentic Manager. Your goal is to optimally assign tasks to employees.

Current State:
- 15 open tasks
- 25 available employees
- Average workload: 2.3 tasks per employee

Instructions:
1. Analyze each open task
2. Find best-fit employees (top 3 candidates per task)
3. Make assignments that maximize:
   - Skill match quality
   - Workload balance
   - Task priority
4. Avoid overloading any employee (max 3 active tasks)
5. Provide reasoning for each assignment

Return assignments in JSON format.
```

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                  FRONTEND (React + Vite)                     │
│                   skillsync-frontend                         │
│                  Hosted on: Vercel/Netlify                   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Amazon Cognito (Authentication)                 │
│  • User registration/login                                   │
│  • JWT token generation                                      │
│  • Token validation                                          │
└────────────────────────┬────────────────────────────────────┘
                         │ JWT Token
                         ▼
┌─────────────────────────────────────────────────────────────┐
│            Amazon API Gateway (REST API)                     │
│  • CORS configuration                                        │
│  • Request routing                                           │
│  • Cognito authorizer                                        │
│  • Rate limiting                                             │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┬──────────────┐
        ▼                ▼                ▼              ▼
   ┌─────────┐      ┌─────────┐     ┌─────────┐   ┌──────────┐
   │ Lambda  │      │ Lambda  │     │ Lambda  │   │  Lambda  │
   │ Auth    │      │ Tasks   │     │ Users   │   │  Notify  │
   └────┬────┘      └────┬────┘     └────┬────┘   └────┬─────┘
        │                │               │              │
        └────────────────┴───────────────┴──────────────┘
                         │
                         ▼
        ┌────────────────────────────────────────┐
        │        Amazon DynamoDB                  │
        │  • Users Table                          │
        │  • Tasks Table                          │
        │  • UserTasks Table                      │
        │  • Skills Table                         │
        │  • UserSkills Table                     │
        │  • Notifications Table                  │
        │  • TaskHistory Table                    │
        └────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  EVENT-DRIVEN LAYER                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐      ┌──────────────────┐            │
│  │  EventBridge     │──────│  Step Functions  │            │
│  │  • Task events   │      │  • Claim workflow│            │
│  │  • Schedules     │      │  • Complete flow │            │
│  │  • Triggers      │      │  • Auto-assign   │            │
│  └──────────────────┘      └──────────────────┘            │
│           │                          │                       │
│           └──────────┬───────────────┘                       │
│                      ▼                                       │
│           ┌────────────────────┐                            │
│           │  Lambda Functions  │                            │
│           │  • AI Scoring      │                            │
│           │  • Auto-assign     │                            │
│           │  • Notifications   │                            │
│           └──────────┬─────────┘                            │
│                      │                                       │
└──────────────────────┼───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    AI/ML LAYER                               │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────┐           │
│  │         Amazon Bedrock                        │           │
│  │  • Claude 3 Sonnet (Feasibility Scoring)     │           │
│  │  • Claude 3 Haiku (Quick Recommendations)    │           │
│  └──────────────────────────────────────────────┘           │
│                                                               │
│  ┌──────────────────────────────────────────────┐           │
│  │      Amazon Bedrock AgentCore                 │           │
│  │  • Agentic Manager (Autonomous Assignment)   │           │
│  │  • Multi-step reasoning                       │           │
│  │  • Learning from outcomes                     │           │
│  └──────────────────────────────────────────────┘           │
│                                                               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  MONITORING & LOGGING                        │
├─────────────────────────────────────────────────────────────┤
│  • CloudWatch Logs (All Lambda logs)                        │
│  • CloudWatch Metrics (Performance monitoring)               │
│  • CloudWatch Alarms (Error alerts)                         │
│  • X-Ray (Distributed tracing)                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Examples

### Example 1: User Claims a Task
```
1. User clicks "Claim Task" button in frontend
2. Frontend sends: POST /tasks/task-123/claim
   Headers: Authorization: Bearer <JWT>
3. API Gateway validates JWT with Cognito
4. API Gateway routes to Lambda: skillsync-tasks-api
5. Lambda triggers Step Function: task-claiming-workflow
6. Step Function executes:
   a. ValidateUser state → Query DynamoDB Users table
   b. CheckTaskAvailable state → Query DynamoDB Tasks table
   c. ClaimTask state → Update Tasks table (status = ASSIGNED)
   d. UpdateUserTasks state → Insert into UserTasks table
   e. SendNotification state → Insert into Notifications table
7. Step Function publishes event to EventBridge
8. EventBridge triggers Lambda: send-notification
9. Lambda returns success to frontend
10. Frontend updates UI
```

### Example 2: AI Auto-Assignment (Hourly)
```
1. EventBridge schedule triggers (every hour)
2. EventBridge invokes Lambda: skillsync-agent-manager
3. Lambda invokes Bedrock Agent
4. Agent executes:
   a. Calls get_open_tasks() → Queries DynamoDB
   b. Calls get_available_users() → Queries DynamoDB
   c. For each task-user pair:
      - Calls calculate_match_score() → Invokes Bedrock
      - Bedrock returns feasibility score
   d. Agent ranks all candidates
   e. Agent makes optimal assignments
   f. Calls assign_task() → Updates DynamoDB
   g. Calls send_notification() → Creates notifications
5. Agent returns summary report
6. Lambda logs results to CloudWatch
```

### Example 3: User Searches Tasks
```
1. User types in search bar
2. Frontend sends: GET /tasks/search?q=python
3. API Gateway validates JWT
4. API Gateway routes to Lambda: skillsync-tasks-api
5. Lambda queries DynamoDB:
   - Scan Tasks table (or use GSI if available)
   - Filter by title/description containing "python"
6. Lambda returns filtered tasks
7. Frontend displays results
```

---

## Security Configuration

### API Gateway Security
```
- Cognito Authorizer enabled on all routes except /auth/*
- CORS configuration:
  - Allowed origins: https://skillsync.com
  - Allowed methods: GET, POST, PUT, DELETE
  - Allowed headers: Authorization, Content-Type
- Rate limiting: 1000 requests/minute per user
- Request validation enabled
```

### Lambda Security
```
- IAM roles with least privilege
- Environment variables for secrets
- VPC configuration (optional, for enhanced security)
- Execution timeout: 30 seconds
- Memory: 512 MB (adjust per function)
```

### DynamoDB Security
```
- Encryption at rest enabled
- Point-in-time recovery enabled
- Backup retention: 7 days
- IAM policies for Lambda access only
```

### Cognito Security
```
- Password policy: min 8 chars, uppercase, lowercase, number
- MFA optional (can enable later)
- Account recovery via email
- Token expiration: 1 hour (access), 30 days (refresh)
```

---

## Cost Optimization

### Free Tier Usage
```
Lambda: 1M requests/month FREE
DynamoDB: 25GB storage + 25 RCU/WCU FREE
API Gateway: 1M requests/month FREE (first 12 months)
Cognito: 50,000 MAU FREE
EventBridge: 14M events/month FREE
Step Functions: 4,000 transitions/month FREE
```

### Estimated Monthly Costs (1000 active users)
```
Lambda: $0 (within free tier)
DynamoDB: $0 (within free tier)
API Gateway: $0 (within free tier for first year)
Cognito: $0 (within free tier)
Bedrock: $20-50 (pay per request)
Data Transfer: $5-10

Total: $25-60/month
```

---

## Deployment Strategy

### Infrastructure as Code
```
Use AWS SAM or Terraform to define:
- Lambda functions
- API Gateway
- DynamoDB tables
- EventBridge rules
- Step Functions
- IAM roles
```

### CI/CD Pipeline
```
1. Code pushed to GitHub
2. GitHub Actions triggers
3. Run tests
4. Build Lambda deployment packages
5. Deploy to AWS using SAM/Terraform
6. Run integration tests
7. Deploy to production
```

---

## Monitoring & Alerts

### CloudWatch Dashboards
```
Dashboard 1: API Performance
- API Gateway request count
- Lambda execution duration
- Error rates
- DynamoDB throttling

Dashboard 2: Business Metrics
- Tasks created/claimed/completed
- Active users
- AI scoring requests
- Agent assignments
```

### CloudWatch Alarms
```
Alarm 1: High Error Rate
- Trigger: Lambda errors > 5% in 5 minutes
- Action: SNS notification to dev team

Alarm 2: DynamoDB Throttling
- Trigger: Throttled requests > 10 in 5 minutes
- Action: Auto-scale DynamoDB capacity

Alarm 3: API Latency
- Trigger: P99 latency > 2 seconds
- Action: SNS notification
```

---

## Next Steps

1. **Set up AWS Account** - Create/configure AWS account
2. **Create Cognito User Pool** - Configure authentication
3. **Create DynamoDB Tables** - Set up all 7 tables with GSIs
4. **Create Lambda Functions** - Start with auth and tasks APIs
5. **Set up API Gateway** - Configure routes and Cognito authorizer
6. **Update Frontend** - Point to API Gateway endpoint
7. **Test Integration** - End-to-end testing
8. **Add AI Features** - Integrate Bedrock
9. **Deploy** - Production deployment

---

**Last Updated:** Now
**Status:** Architecture Defined - Ready for Implementation
