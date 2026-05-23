function decodeToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('INVALID_TOKEN: Missing or malformed Authorization header');
  }
  
  const token = authHeader.substring(7);
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('INVALID_TOKEN: Malformed JWT structure');
    }
    
    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64url').toString('utf8')
    );
    
    if (!payload) {
      throw new Error('INVALID_TOKEN: Unable to decode token');
    }
    
    return {
      user_id: payload['custom:employee_id'] || payload.sub,
      employee_id: payload['custom:employee_id'],
      company_id: payload['custom:company_id'],
      role: payload['custom:role'],
      username: payload['cognito:username'],
      email: payload.email
    };
  } catch (err) {
    throw new Error('INVALID_TOKEN: ' + err.message);
  }
}

export { decodeToken };
