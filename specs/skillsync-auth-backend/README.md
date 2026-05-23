# SkillSync Auth Backend

Authentication Lambda functions and Cognito integration for company and employee login flows.

## Contents

- Lambda functions for company signup/login
- Employee login function
- Token refresh handler
- Shared utilities for auth operations
- Design and requirements documentation

## Services

- Company authentication (signup, login, password reset)
- Employee authentication (login via tenant code)
- Token refresh and validation
- Session management

## Stack

- AWS Lambda
- Amazon Cognito
- AWS SDK v3
- DynamoDB (for custom attributes and mappings)

## Notes

- Uses JWT tokens for authentication
- Cognito manages user pool and identity
- Keep deployment bundles and local secrets out of version control
- Refer to design.md for architecture and flow diagrams