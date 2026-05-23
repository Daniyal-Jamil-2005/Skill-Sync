# SkillSync Company Dashboard Backend

AWS Lambda backend for company dashboard administration.

## What lives here

- `admin-employees-api.mjs` — employee management API
- `lambda-functions/admin-analytics-api.mjs` — analytics endpoints
- `lambda-functions/admin-tasks-api.mjs` — task management endpoints
- deployment scripts and API Gateway setup helpers

## Notes

- This backend expects authenticated AWS API Gateway requests.
- Keep deployment bundles and generated archives out of source control.