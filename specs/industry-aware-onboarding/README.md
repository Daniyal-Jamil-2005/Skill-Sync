# Industry-Aware Onboarding

Onboarding flow backend, deployment helpers, and AWS infrastructure setup for industry-specific tenant provisioning.

## Contents

- `design.md` — onboarding architecture and flow design
- `requirements.md` — onboarding feature requirements
- `tasks.md` — implementation checklist
- `lambda-functions/` — onboarding API Lambda and deployment
- `scripts/` — supporting utilities and seed data scripts

## Overview

This service handles the new-user onboarding flow for employees, collecting company info and industry/department selection, then provisioning appropriate skill taxonomies and permissions.

## Key Features

- Multi-step onboarding wizard
- Industry and department selection
- Skill taxonomy provisioning
- DynamoDB seed and initialization
- AWS API Gateway integration

## Deployment

Refer to design and deployment guides for:
- Lambda function configuration
- API Gateway routes and CORS
- DynamoDB table setup
- Cognito integration

## Notes

- Keep generated archives and build artifacts out of version control
- Deployment scripts are AWS CLI based — ensure AWS credentials are configured
- Review design.md for architecture decisions before modifying