import { docClient, QueryCommand } from './dynamodb-client.mjs';

async function generateUniqueUsername(firstName, lastName) {
  const base = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`
    .replace(/[^a-z.]/g, '');
  
  // Check if base username is available (globally unique across all companies)
  const existing = await queryUsernameIndex(base);
  if (!existing) {
    return base;
  }
  
  // Try numbered variants
  let counter = 2;
  while (counter < 1000) {
    const candidate = `${base}${counter}`;
    const taken = await queryUsernameIndex(candidate);
    if (!taken) {
      return candidate;
    }
    counter++;
  }
  
  throw new Error('Unable to generate unique username');
}

async function queryUsernameIndex(username) {
  const command = new QueryCommand({
    TableName: 'skillsync-users',
    IndexName: 'username-index',
    KeyConditionExpression: 'username = :u',
    ExpressionAttributeValues: {
      ':u': username
    },
    Limit: 1
  });
  
  const result = await docClient.send(command);
  return result.Items && result.Items.length > 0 ? result.Items[0] : null;
}

export { generateUniqueUsername };
