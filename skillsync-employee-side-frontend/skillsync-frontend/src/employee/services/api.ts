/**
 * Shared API helper for making authenticated requests to the SkillSync backend
 * Base URL: https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod
 */

const BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

/**
 * Makes an authenticated API request to the SkillSync backend
 * @param path - API endpoint path (e.g., '/employee/profile')
 * @param options - Fetch options (method, body, headers, etc.)
 * @returns Promise<Response>
 * @throws Error for non-2xx responses
 */
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  // Get the ID token from localStorage for authentication
  const idToken = localStorage.getItem('skillsync_id_token');
  const legacyToken = localStorage.getItem('skillsync_token');
  const accessToken = localStorage.getItem('skillsync_access_token');
  
  // Use the best available token
  const token = idToken || legacyToken || accessToken;
  
  console.log('API Request:', {
    path,
    method: options.method || 'GET',
    hasToken: !!token,
    tokenSource: idToken ? 'id_token' : legacyToken ? 'legacy_token' : accessToken ? 'access_token' : 'none',
    tokenPreview: token ? `${token.substring(0, 20)}...` : 'none',
    allTokensCheck: {
      id_token: !!idToken,
      legacy_token: !!legacyToken,
      access_token: !!accessToken
    }
  });
  
  // Prepare headers with Authorization
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  // Add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    console.error('❌ NO AUTHENTICATION TOKEN FOUND FOR API REQUEST');
    console.log('This indicates the user is not properly authenticated');
  }

  // Make the request
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  console.log('API Response:', {
    path,
    status: response.status,
    statusText: response.statusText,
    ok: response.ok
  });

  // Handle 401 responses by clearing localStorage and redirecting to login
  if (response.status === 401) {
    console.error('401 Unauthorized - Token may be invalid or expired');
    console.log('Current tokens:', {
      id_token: localStorage.getItem('skillsync_id_token') ? 'present' : 'missing',
      legacy_token: localStorage.getItem('skillsync_token') ? 'present' : 'missing',
      access_token: localStorage.getItem('skillsync_access_token') ? 'present' : 'missing'
    });
    
    // Don't automatically redirect on 401 - let the calling code handle it
    // Some endpoints are known to be broken
    console.log('401 error - endpoint may not be properly configured');
    
    // Throw error to let calling code handle it
    throw new Error(`401 Unauthorized: ${path}`);
  }

  // Throw errors for non-2xx responses
  if (!response.ok) {
    const errorMessage = `API request failed: ${response.status} ${response.statusText}`;
    console.error('API Error:', errorMessage);
    throw new Error(errorMessage);
  }

  return response;
}