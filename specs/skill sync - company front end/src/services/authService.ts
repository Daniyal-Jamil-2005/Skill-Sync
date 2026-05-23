// Authentication service for managing user session and company data

export interface User {
  id: string;
  email: string;
  role: string;
  companyId: string;
  companyName: string | null;
  orgCode: string | null;
}

// New token response structure from backend
export interface TokenResponse {
  idToken: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // seconds until expiration
}

// Legacy token structure (for backward compatibility)
export interface AuthTokens {
  token: string;
  refreshToken: string;
}

// Storage keys - New token structure
const ID_TOKEN_KEY = 'skillsync_id_token';
const ACCESS_TOKEN_KEY = 'skillsync_access_token';
const REFRESH_TOKEN_KEY = 'skillsync_refresh_token';
const TOKEN_EXPIRES_AT_KEY = 'skillsync_token_expires_at';

// Storage keys - Legacy (for backward compatibility)
const TOKEN_KEY = 'skillsync_token';
const USER_KEY = 'skillsync_user';
const LOGIN_TIME_KEY = 'skillsync_login_time';
const SESSION_DURATION = 600 * 60 * 1000; // 600 minutes in milliseconds

/**
 * Store authentication tokens in localStorage
 * Supports both new TokenResponse format and legacy AuthTokens format
 */
export const setTokens = (tokens: TokenResponse | AuthTokens): void => {
  if ('idToken' in tokens) {
    // New token format - store all tokens
    localStorage.setItem(ID_TOKEN_KEY, tokens.idToken);
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    
    // Calculate absolute expiration time
    const expiresAt = Date.now() + (tokens.expiresIn * 1000);
    localStorage.setItem(TOKEN_EXPIRES_AT_KEY, expiresAt.toString());
    
    // Store legacy token for backward compatibility
    localStorage.setItem(TOKEN_KEY, tokens.idToken);
  } else {
    // Legacy token format - map to new structure
    localStorage.setItem(TOKEN_KEY, tokens.token);
    localStorage.setItem(ID_TOKEN_KEY, tokens.token); // Map legacy token to idToken
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    
    // Use default 600-minute expiration for legacy format
    const expiresAt = Date.now() + SESSION_DURATION;
    localStorage.setItem(TOKEN_EXPIRES_AT_KEY, expiresAt.toString());
  }
  
  localStorage.setItem(LOGIN_TIME_KEY, Date.now().toString());
};

/**
 * Get ID token from localStorage with legacy fallback
 * Checks for new ID_TOKEN_KEY first, then falls back to legacy TOKEN_KEY
 */
export const getIdToken = (): string | null => {
  return localStorage.getItem(ID_TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
};

/**
 * Get access token from localStorage
 */
export const getAccessToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

/**
 * Get legacy token from localStorage (for backward compatibility)
 */
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Get refresh token from localStorage
 */
export const getRefreshToken = (): string | null => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

/**
 * Store user data in localStorage
 */
export const setUser = (user: User): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/**
 * Get user data from localStorage
 */
export const getUser = (): User | null => {
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr) as User;
  } catch (error) {
    console.error('Failed to parse user data:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 * Verifies that idToken exists (with legacy fallback) and is not expired
 */
export const isAuthenticated = (): boolean => {
  const idToken = getIdToken();
  if (!idToken) return false;
  
  if (isTokenExpired()) return false;
  
  return true;
};

/**
 * Clear all authentication data (logout)
 */
export const clearAuth = (): void => {
  // Remove new token keys
  localStorage.removeItem(ID_TOKEN_KEY);
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(TOKEN_EXPIRES_AT_KEY);
  
  // Remove legacy token keys
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(LOGIN_TIME_KEY);
};

/**
 * Check if the ID token has expired
 * Returns true if current time is within 60 seconds of expiration
 * Falls back to legacy isSessionExpired() if no expiration data exists
 */
export const isTokenExpired = (): boolean => {
  const expiresAt = localStorage.getItem(TOKEN_EXPIRES_AT_KEY);
  
  if (!expiresAt) {
    // No expiration data - fall back to legacy session duration check
    return isSessionExpired();
  }
  
  const expirationTime = parseInt(expiresAt);
  const now = Date.now();
  
  // Add 60-second buffer to refresh before actual expiration
  return now >= (expirationTime - 60000);
};

/**
 * Check if session has expired (600 minutes)
 */
export const isSessionExpired = (): boolean => {
  const loginTime = localStorage.getItem(LOGIN_TIME_KEY);
  if (!loginTime) return true;
  
  const timeSinceLogin = Date.now() - parseInt(loginTime);
  return timeSinceLogin > SESSION_DURATION;
};

/**
 * Logout due to session expiration and redirect to login with message
 */
export const logoutDueToExpiration = (): void => {
  clearAuth();
  localStorage.setItem('session_expired', 'true');
  window.location.href = 'http://localhost:5173/company-auth';
};

/**
 * Refresh authentication tokens using the refresh token
 * Makes a POST request to /auth/refresh endpoint with the stored refresh token
 * Updates all tokens on success, clears auth and redirects on failure
 */
export const refreshAuthTokens = async (): Promise<TokenResponse> => {
  const refreshToken = getRefreshToken();
  
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }
  
  try {
    const response = await fetch(
      'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/auth/refresh',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      }
    );
    
    if (!response.ok) {
      throw new Error('Token refresh failed');
    }
    
    const data = await response.json();
    const tokens: TokenResponse = data.data || data;
    
    setTokens(tokens);
    return tokens;
    
  } catch (error) {
    // Refresh failed - clear auth and redirect to login
    clearAuth();
    logoutDueToExpiration();
    throw error;
  }
};

/**
 * Get company information from stored user data
 */
export const getCompanyInfo = (): { companyName: string | null; orgCode: string | null; companyId: string } | null => {
  const user = getUser();
  if (!user) return null;
  
  return {
    companyName: user.companyName,
    orgCode: user.orgCode,
    companyId: user.companyId
  };
};

/**
 * Fetch wrapper with automatic token refresh
 * Checks if token is expired before making request
 * Retries request once with new token if 401 error occurs
 * 
 * @param url - The URL to fetch
 * @param options - Fetch options (headers, method, body, etc.)
 * @returns Promise with the fetch Response
 * @throws Error if not authenticated or if request fails after retry
 * 
 * Validates Requirements: 4.2, 6.4, 8.1
 */
export const fetchWithAuth = async (url: string, options: RequestInit = {}): Promise<Response> => {
  // Get the ID token for authorization
  let idToken = getIdToken();
  if (!idToken) {
    throw new Error('Not authenticated');
  }
  
  // Check if token is expired before making request
  if (isTokenExpired()) {
    await refreshAuthTokens();
    idToken = getIdToken();
    if (!idToken) {
      throw new Error('Not authenticated');
    }
  }
  
  // Add authorization header
  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${idToken}`,
  };
  
  // Make the initial request
  let response = await fetch(url, { ...options, headers });
  
  // Handle 401 errors by attempting refresh and retry
  if (response.status === 401) {
    try {
      // Attempt to refresh tokens
      await refreshAuthTokens();
      
      // Get the new ID token
      const newIdToken = getIdToken();
      if (!newIdToken) {
        throw new Error('Token refresh failed to provide new token');
      }
      
      // Retry the request with new token
      const retryHeaders = {
        ...options.headers,
        'Authorization': `Bearer ${newIdToken}`,
      };
      
      response = await fetch(url, { ...options, headers: retryHeaders });
    } catch (error) {
      // Refresh failed - error already handled by refreshAuthTokens()
      throw error;
    }
  }
  
  return response;
};

/**
 * Sign out the user
 * Clears all tokens from localStorage and redirects to login page
 * Uses window.location.replace to prevent back button navigation
 */
export const signOut = async (): Promise<void> => {
  try {
    // Optional: Call backend signout endpoint (if implemented)
    const token = getAccessToken() || getIdToken();
    if (token) {
      try {
        await fetch(
          'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/api/auth/signout',
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
      } catch (error) {
        // Ignore errors - always clear local state
        console.log('Backend signout failed, clearing local state anyway');
      }
    }
  } finally {
    // Always clear tokens regardless of API response
    clearAuth();
    
    // Redirect to login with replace to prevent back navigation
    window.location.replace('http://localhost:5173/company-auth');
  }
};
