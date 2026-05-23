# Lambda Functions

This folder contains the backend Lambda services for Skill Sync.

## Services

- admin-employee-api/ — admin employee management APIs
- employee-login/ — employee authentication
- employee-onboarding-api/ — onboarding flow APIs
- employee-profile-api/ — employee profile and preferences APIs
- pulse-card-api/ — pulse card/task APIs
- shared/ — common helpers used across functions

## Notes

- Each Lambda folder is self-contained with its own package manifest and build script.
- Keep generated zip bundles and node_modules out of source control.