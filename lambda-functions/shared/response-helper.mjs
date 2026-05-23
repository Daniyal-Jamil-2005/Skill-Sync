function getCorsHeaders(event) {
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176',
    'https://skillsync.com'
  ];
  
  const requestOrigin = event?.headers?.origin || event?.headers?.Origin || '';
  const allowedOrigin = allowedOrigins.includes(requestOrigin) 
    ? requestOrigin 
    : allowedOrigins[0];
  
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };
}

function success(data, statusCode = 200, event = null) {
  return {
    statusCode,
    headers: getCorsHeaders(event),
    body: JSON.stringify(data)
  };
}

function error(message, statusCode = 500, details = null, event = null) {
  return {
    statusCode,
    headers: getCorsHeaders(event),
    body: JSON.stringify({
      error: message,
      details
    })
  };
}

export {
  success,
  error,
  getCorsHeaders
};
