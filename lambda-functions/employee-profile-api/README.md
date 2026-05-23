# employee-profile-api

Employee profile and preferences Lambda.

## Commands

- Build: `npm run build`
- Deploy: `npm run deploy`

## Contents

- `index.mjs` — Lambda entrypoint
- `build.mjs` — deployment bundle builder
- `handlers/addSkill.mjs`
- `handlers/flagSkill.mjs`
- `handlers/getProfile.mjs`
- `handlers/removeSkill.mjs`
- `handlers/updateProfile.mjs`

## Notes

- Uses AWS SDK v3 and DynamoDB integration.