# shared

Common utilities used by the Skill Sync Lambda functions.

## Files

- `cognito-client.mjs`
- `dynamodb-client.mjs`
- `password-generator.mjs`
- `response-helper.mjs`
- `taxonomy-helper.mjs`
- `token-decoder.mjs`
- `username-generator.mjs`

## Notes

- Keep shared helpers dependency-free where possible.
- Reuse these modules instead of duplicating logic across handlers.