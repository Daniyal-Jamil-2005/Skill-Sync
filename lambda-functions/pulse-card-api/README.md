# pulse-card-api

Pulse card and task Lambda.

## Commands

- Build: `npm run build`
- Deploy: `npm run deploy`

## Contents

- `index.mjs` — Lambda entrypoint
- `build.mjs` — deployment bundle builder
- `handlers/dismissCard.mjs`
- `handlers/getCards.mjs`
- `handlers/markRead.mjs`

## Notes

- Uses AWS SDK v3 and DynamoDB integration.