# Skill Sync

Skill Sync is an AWS-backed workforce orchestration platform with Lambda-based APIs, employee and admin flows, and supporting deployment assets.

## Main code areas

- lambda-functions/ — backend Lambda services and shared helpers
- industry JSON files — seed and taxonomy data
- deployment JSON and PowerShell files — AWS configuration and rollout helpers

## Local cleanup rules

- Do not commit node_modules, zip bundles, or environment files.
- Keep generated deployment outputs out of version control.
- Store local secrets outside the repo.

## Build and deploy

Each Lambda folder has its own package.json, build script, and deploy command.