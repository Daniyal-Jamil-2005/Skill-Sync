# Profile Management

Backend utilities and API Gateway helpers for employee profile and preference management.

## Contents

- `design.md` — profile API architecture
- `requirements.md` — feature requirements
- `tasks.md` — implementation checklist
- `lambda-functions/` — Lambda handlers for profile/preference APIs
- `cors-templates/` — API Gateway CORS configuration templates
- Deployment scripts for configuration and testing

## Overview

This service provides APIs for employees to manage their profiles, preferences, skill history, and other account-related settings.

## Services

- Get/update employee profile
- Get/update employee preferences
- Skill history and audit
- Profile validation

## API Gateway Templates

- `method-response-params.json` — response parameter definitions
- `integration-response-params.json` — integration response mapping
- `cors-templates/` — CORS header configuration

## Notes

- Keep generated deployment archives out of source control
- Preserve request and response template files for API Gateway setup
- Refer to design.md for API contract details