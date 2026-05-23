# Department Skill Mapping Restructure

Infrastructure refactoring and seed data utilities for industry-and-department-based skill mapping.

## Contents

- `design.md` — restructuring approach and database changes
- `requirements.md` — requirements for the skill mapping overhaul
- `tasks.md` — implementation checklist
- `seed-data/` — industry template JSON files for db seeding
- PowerShell scripts — validation and batch seeding utilities

## Overview

This project updated the skill taxonomy to be driven by industry and department selection during onboarding, improving data consistency and enabling more targeted employee-task matching.

## Seed Data Files

Industry templates available:
- architecture.json
- construction.json
- education.json
- finance.json
- food_beverage.json
- healthcare.json
- hospitality.json
- legal.json
- logistics.json
- manufacturing.json
- marketing.json
- nonprofit.json
- other.json
- retail.json
- technology.json

## Notes

- Keep generated output and temporary validation files out of version control
- Seed data files are the source of truth for industry skill mappings
