# employee-onboarding-api

Employee onboarding Lambda.

## Commands

- Build: `npm run build`
- Deploy: `npm run deploy`

## Contents

- `index.mjs` — Lambda entrypoint
- `build.mjs` — deployment bundle builder
- `handlers/complete.mjs`
- `handlers/saveStep.mjs`

## Notes

- Uses AWS SDK v3 and Lambda integration helpers.