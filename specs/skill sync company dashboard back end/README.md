# SkillSync Company Dashboard Backend

Backend APIs and Lambda functions for company/admin dashboard operations.

## Contents

- `admin-employees-api.mjs` — top-level admin employee management handler
- `lambda-functions/` — modular Lambda handlers for analytics and task management
- `DEPLOY_EMPLOYEE_MANAGEMENT.sh` — deployment script
- `EMPLOYEE_MANAGEMENT_DEPLOYMENT.md` — deployment documentation
- `ANALYTICS_DEPLOYMENT_GUIDE.md` — analytics service setup

## Services

### admin-employees-api.mjs
Employee CRUD and management operations for administrators

### admin-tasks-api
Task management, filtering, and assignment oversight

### admin-analytics-api  
Dashboard analytics, reporting, and aggregate metrics

## Deployment

Refer to deployment guides for:
- Prerequisites and AWS setup
- Lambda configuration and permissions
- API Gateway integration
- Cross-origin resource sharing (CORS) setup

## Notes

- All endpoints require valid admin authentication tokens
- Keep deployment scripts and generated archives out of source control
- Use the deployment guides for production rollout

## Notes

- This backend expects authenticated AWS API Gateway requests.
- Keep deployment bundles and generated archives out of source control.