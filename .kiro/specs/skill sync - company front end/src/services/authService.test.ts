/**
 * Unit tests for authService - isAuthenticated() function
 * Validates Requirements: 6.3, 7.5
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { isAuthenticated, setTokens, clearAuth, refreshAuthTokens, TokenResponse, AuthTokens } from './authService';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
});

describe('isAuthenticated()', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorageMock.clear();
    // Reset Date.now mock
    vi.restoreAllMocks();
  });

  describe('Token existence checks', () => {
    it('should return false when no token exists', () => {
      expect(isAuthenticated()).toBe(false);
    });

    it('should return true when idToken exists and is not expired', () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600, // 1 hour
      };

      setTokens(tokens);
      expect(isAuthenticated()).toBe(true);
    });

    it('should return true when legacy token exists and is not expired', () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: AuthTokens = {
        token: 'test-legacy-token',
        refreshToken: 'test-refresh-token',
      };

      setTokens(tokens);
      expect(isAuthenticated()).toBe(true);
    });
  });

  describe('Token expiration checks', () => {
    it('should return false when token is expired', () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600, // 1 hour
      };

      setTokens(tokens);

      // Move time forward past expiration (1 hour + 1 minute)
      vi.spyOn(Date, 'now').mockReturnValue(now + (3600 * 1000) + (60 * 1000));

      expect(isAuthenticated()).toBe(false);
    });

    it('should return false when token is within 60 seconds of expiration', () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600, // 1 hour
      };

      setTokens(tokens);

      // Move time forward to 30 seconds before expiration
      vi.spyOn(Date, 'now').mockReturnValue(now + (3600 * 1000) - (30 * 1000));

      expect(isAuthenticated()).toBe(false);
    });

    it('should return true when token has plenty of time before expiration', () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600, // 1 hour
      };

      setTokens(tokens);

      // Move time forward 30 minutes (still 30 minutes before expiration)
      vi.spyOn(Date, 'now').mockReturnValue(now + (30 * 60 * 1000));

      expect(isAuthenticated()).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('should return false after clearAuth() is called', () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600,
      };

      setTokens(tokens);
      expect(isAuthenticated()).toBe(true);

      clearAuth();
      expect(isAuthenticated()).toBe(false);
    });

    it('should handle missing expiration data by falling back to legacy session check', () => {
      // Manually set token without expiration data
      localStorageMock.setItem('skillsync_id_token', 'test-token');
      localStorageMock.setItem('skillsync_login_time', Date.now().toString());

      expect(isAuthenticated()).toBe(true);
    });

    it('should return false when token exists but expiration data is missing and login time is old', () => {
      // Set token with old login time (more than 600 minutes ago)
      const oldLoginTime = Date.now() - (601 * 60 * 1000);
      localStorageMock.setItem('skillsync_id_token', 'test-token');
      localStorageMock.setItem('skillsync_login_time', oldLoginTime.toString());

      expect(isAuthenticated()).toBe(false);
    });
  });
});

/**
 * Unit tests for authService - refreshAuthTokens() function
 * Validates Requirements: 4.1, 4.2, 4.3, 4.4
 */
describe('refreshAuthTokens()', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorageMock.clear();
    // Reset all mocks
    vi.restoreAllMocks();
  });

  describe('Successful token refresh', () => {
    it('should retrieve refresh token from storage and make POST request to /auth/refresh', async () => {
      // Setup: Store a refresh token
      localStorageMock.setItem('skillsync_refresh_token', 'test-refresh-token');

      // Mock successful fetch response
      const mockTokenResponse: TokenResponse = {
        idToken: 'new-id-token',
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresIn: 3600,
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: mockTokenResponse }),
      });

      const result = await refreshAuthTokens();

      // Verify fetch was called with correct parameters
      expect(global.fetch).toHaveBeenCalledWith(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/auth/refresh',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: 'test-refresh-token' }),
        }
      );

      // Verify tokens were updated
      expect(result).toEqual(mockTokenResponse);
      expect(localStorageMock.getItem('skillsync_id_token')).toBe('new-id-token');
      expect(localStorageMock.getItem('skillsync_access_token')).toBe('new-access-token');
      expect(localStorageMock.getItem('skillsync_refresh_token')).toBe('new-refresh-token');
    });

    it('should handle response with data wrapper', async () => {
      localStorageMock.setItem('skillsync_refresh_token', 'test-refresh-token');

      const mockTokenResponse: TokenResponse = {
        idToken: 'new-id-token',
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresIn: 3600,
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: mockTokenResponse }),
      });

      const result = await refreshAuthTokens();
      expect(result).toEqual(mockTokenResponse);
    });

    it('should handle response without data wrapper', async () => {
      localStorageMock.setItem('skillsync_refresh_token', 'test-refresh-token');

      const mockTokenResponse: TokenResponse = {
        idToken: 'new-id-token',
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresIn: 3600,
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockTokenResponse,
      });

      const result = await refreshAuthTokens();
      expect(result).toEqual(mockTokenResponse);
    });
  });

  describe('Token refresh failures', () => {
    it('should throw error when no refresh token is available', async () => {
      // No refresh token in storage
      await expect(refreshAuthTokens()).rejects.toThrow('No refresh token available');
    });

    it('should clear auth and call logoutDueToExpiration on 401 response', async () => {
      localStorageMock.setItem('skillsync_refresh_token', 'test-refresh-token');
      localStorageMock.setItem('skillsync_id_token', 'old-id-token');

      // Mock window.location.href
      delete (window as any).location;
      (window as any).location = { href: '' };

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
      });

      await expect(refreshAuthTokens()).rejects.toThrow('Token refresh failed');

      // Verify auth was cleared
      expect(localStorageMock.getItem('skillsync_id_token')).toBeNull();
      expect(localStorageMock.getItem('skillsync_refresh_token')).toBeNull();
      expect(localStorageMock.getItem('session_expired')).toBe('true');
      expect(window.location.href).toBe('http://localhost:5173/company-auth');
    });

    it('should clear auth and call logoutDueToExpiration on network error', async () => {
      localStorageMock.setItem('skillsync_refresh_token', 'test-refresh-token');
      localStorageMock.setItem('skillsync_id_token', 'old-id-token');

      // Mock window.location.href
      delete (window as any).location;
      (window as any).location = { href: '' };

      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      await expect(refreshAuthTokens()).rejects.toThrow('Network error');

      // Verify auth was cleared
      expect(localStorageMock.getItem('skillsync_id_token')).toBeNull();
      expect(localStorageMock.getItem('skillsync_refresh_token')).toBeNull();
      expect(localStorageMock.getItem('session_expired')).toBe('true');
      expect(window.location.href).toBe('http://localhost:5173/company-auth');
    });

    it('should clear auth and call logoutDueToExpiration on 500 server error', async () => {
      localStorageMock.setItem('skillsync_refresh_token', 'test-refresh-token');
      localStorageMock.setItem('skillsync_id_token', 'old-id-token');

      // Mock window.location.href
      delete (window as any).location;
      (window as any).location = { href: '' };

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      });

      await expect(refreshAuthTokens()).rejects.toThrow('Token refresh failed');

      // Verify auth was cleared
      expect(localStorageMock.getItem('skillsync_id_token')).toBeNull();
      expect(localStorageMock.getItem('skillsync_refresh_token')).toBeNull();
      expect(localStorageMock.getItem('session_expired')).toBe('true');
      expect(window.location.href).toBe('http://localhost:5173/company-auth');
    });
  });
});

/**
 * Unit tests for authService - fetchWithAuth() function
 * Validates Requirements: 4.2, 6.4, 8.1
 */
describe('fetchWithAuth()', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorageMock.clear();
    // Reset all mocks
    vi.restoreAllMocks();
  });

  describe('Successful requests', () => {
    it('should make request with Authorization header when token is valid', async () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      // Setup: Store valid tokens
      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600, // 1 hour
      };
      setTokens(tokens);

      // Mock successful API response
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ data: 'success' }),
      });

      const { fetchWithAuth } = await import('./authService');
      const response = await fetchWithAuth('https://api.example.com/data');

      // Verify fetch was called with Authorization header
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.example.com/data',
        {
          headers: {
            'Authorization': 'Bearer test-id-token',
          },
        }
      );

      expect(response.ok).toBe(true);
      expect(response.status).toBe(200);
    });

    it('should refresh token before request if token is expired', async () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      // Setup: Store expired tokens
      const tokens: TokenResponse = {
        idToken: 'old-id-token',
        accessToken: 'old-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600,
      };
      setTokens(tokens);

      // Move time forward past expiration
      vi.spyOn(Date, 'now').mockReturnValue(now + (3600 * 1000) + (60 * 1000));

      // Mock token refresh response
      const newTokens: TokenResponse = {
        idToken: 'new-id-token',
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresIn: 3600,
      };

      let fetchCallCount = 0;
      global.fetch = vi.fn().mockImplementation((url: string) => {
        fetchCallCount++;
        if (url.includes('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ data: newTokens }),
          });
        } else {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ data: 'success' }),
          });
        }
      });

      const { fetchWithAuth } = await import('./authService');
      const response = await fetchWithAuth('https://api.example.com/data');

      // Verify refresh was called first
      expect(fetchCallCount).toBe(2);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/auth/refresh',
        expect.any(Object)
      );

      // Verify API call was made with new token
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.example.com/data',
        {
          headers: {
            'Authorization': 'Bearer new-id-token',
          },
        }
      );

      expect(response.ok).toBe(true);
    });

    it('should preserve custom headers and options', async () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600,
      };
      setTokens(tokens);

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
      });

      const { fetchWithAuth } = await import('./authService');
      await fetchWithAuth('https://api.example.com/data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Custom-Header': 'custom-value',
        },
        body: JSON.stringify({ test: 'data' }),
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.example.com/data',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Custom-Header': 'custom-value',
            'Authorization': 'Bearer test-id-token',
          },
          body: JSON.stringify({ test: 'data' }),
        }
      );
    });
  });

  describe('401 error handling with retry', () => {
    it('should retry request with new token after 401 error', async () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      // Setup: Store valid tokens
      const tokens: TokenResponse = {
        idToken: 'old-id-token',
        accessToken: 'old-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600,
      };
      setTokens(tokens);

      // Mock responses: first API call returns 401, refresh succeeds, retry succeeds
      const newTokens: TokenResponse = {
        idToken: 'new-id-token',
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresIn: 3600,
      };

      let apiCallCount = 0;
      global.fetch = vi.fn().mockImplementation((url: string) => {
        if (url.includes('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ data: newTokens }),
          });
        } else {
          apiCallCount++;
          if (apiCallCount === 1) {
            // First API call returns 401
            return Promise.resolve({
              ok: false,
              status: 401,
            });
          } else {
            // Retry succeeds
            return Promise.resolve({
              ok: true,
              status: 200,
              json: async () => ({ data: 'success' }),
            });
          }
        }
      });

      const { fetchWithAuth } = await import('./authService');
      const response = await fetchWithAuth('https://api.example.com/data');

      // Verify the sequence: initial call (401) -> refresh -> retry (200)
      expect(apiCallCount).toBe(2);
      expect(response.ok).toBe(true);
      expect(response.status).toBe(200);

      // Verify retry used new token
      const calls = (global.fetch as any).mock.calls;
      const retryCall = calls.find((call: any) => 
        call[0] === 'https://api.example.com/data' && 
        call[1]?.headers?.Authorization === 'Bearer new-id-token'
      );
      expect(retryCall).toBeDefined();
    });

    it('should throw error if refresh fails during 401 retry', async () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'old-id-token',
        accessToken: 'old-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600,
      };
      setTokens(tokens);

      // Mock window.location.href
      delete (window as any).location;
      (window as any).location = { href: '' };

      // Mock responses: API returns 401, refresh fails
      global.fetch = vi.fn().mockImplementation((url: string) => {
        if (url.includes('/auth/refresh')) {
          return Promise.resolve({
            ok: false,
            status: 401,
          });
        } else {
          return Promise.resolve({
            ok: false,
            status: 401,
          });
        }
      });

      const { fetchWithAuth } = await import('./authService');
      await expect(fetchWithAuth('https://api.example.com/data')).rejects.toThrow();

      // Verify auth was cleared
      expect(localStorageMock.getItem('skillsync_id_token')).toBeNull();
    });
  });

  describe('Error handling', () => {
    it('should throw error when not authenticated', async () => {
      // No tokens in storage
      global.fetch = vi.fn();

      const { fetchWithAuth } = await import('./authService');
      await expect(fetchWithAuth('https://api.example.com/data')).rejects.toThrow('Not authenticated');

      // Verify fetch was never called
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should propagate non-401 errors without retry', async () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600,
      };
      setTokens(tokens);

      // Mock 500 error response
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      const { fetchWithAuth } = await import('./authService');
      const response = await fetchWithAuth('https://api.example.com/data');

      // Should return the error response without retry
      expect(response.ok).toBe(false);
      expect(response.status).toBe(500);

      // Verify only one fetch call was made (no retry)
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should propagate network errors', async () => {
      const now = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(now);

      const tokens: TokenResponse = {
        idToken: 'test-id-token',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: 3600,
      };
      setTokens(tokens);

      // Mock network error
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const { fetchWithAuth } = await import('./authService');
      await expect(fetchWithAuth('https://api.example.com/data')).rejects.toThrow('Network error');
    });
  });
});

