# admin-employee-api

Admin-side employee management Lambda.

## Commands

- Build: `npm run build`
- Deploy: `npm run deploy`

## Contents

- `index.mjs` — Lambda entrypoint
- `handlers/` — request handlers
- `build.mjs` — deployment bundle builder
- `handlers/create-employee.mjs`
- `handlers/delete-employee.mjs`
- `handlers/list-employees.mjs`
- `handlers/reset-password.mjs`

## Notes

- Uses AWS SDK v3 and `uuid`.
- The deployment bundle is generated from `build.mjs`.