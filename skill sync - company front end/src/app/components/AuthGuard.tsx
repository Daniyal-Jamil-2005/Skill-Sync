import { useEffect, useState } from 'react';
import { getToken, getUser, setTokens, setUser, isSessionExpired, logoutDueToExpiration, clearAuth, User } from '../../services/authService';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      console.log('=== AuthGuard checkAuth START ===');
      
      // STEP 1: Check for tokens in URL hash (from landing page on port 5173)
      const hash = window.location.hash.substring(1); // Remove leading #
      
      if (hash) {
        console.log('📦 Hash found in URL, processing tokens from landing page...');
        
        try {
          // Parse tokens from hash
          const params = new URLSearchParams(hash);
          const idToken = params.get('idToken');
          const accessToken = params.get('accessToken');
          const refreshToken = params.get('refreshToken');
          const expiresAt = params.get('expiresAt');
          const userStr = params.get('user');
          
          console.log('Parsed from hash:', {
            hasIdToken: !!idToken,
            hasAccessToken: !!accessToken,
            hasRefreshToken: !!refreshToken,
            hasExpiresAt: !!expiresAt,
            hasUser: !!userStr,
            idTokenPreview: idToken ? idToken.substring(0, 20) + '...' : 'null'
          });
          
          // Validate required tokens
          if (!idToken || !refreshToken || !userStr) {
            console.error('❌ Missing required tokens in hash');
            throw new Error('Invalid token data in URL');
          }
          
          // Parse and validate user data
          let user: User;
          try {
            user = JSON.parse(decodeURIComponent(userStr));
            console.log('User data from hash:', {
              email: user.email,
              companyId: user.companyId,
              companyName: user.companyName,
              role: user.role
            });
          } catch (e) {
            console.error('❌ Failed to parse user data:', e);
            throw new Error('Invalid user data in URL');
          }
          
          // CRITICAL: Clear ALL old tokens BEFORE storing new ones
          // This prevents User A's tokens from persisting when User B logs in
          console.log('🧹 Clearing ALL old tokens from localStorage (port 5174)...');
          clearAuth();
          
          // Verify old tokens were cleared
          const oldToken = getToken();
          const oldUser = getUser();
          console.log('Verification after clear:', {
            oldTokenCleared: !oldToken,
            oldUserCleared: !oldUser
          });
          
          // Store new tokens in localStorage (port 5174) SYNCHRONOUSLY
          console.log('💾 Storing new tokens in localStorage (port 5174)...');
          
          if (expiresAt) {
            // New token format with expiration
            const expiresIn = Math.floor((parseInt(expiresAt) - Date.now()) / 1000);
            console.log('Token expiration:', {
              expiresAt: new Date(parseInt(expiresAt)).toISOString(),
              expiresInSeconds: expiresIn
            });
            
            setTokens({
              idToken,
              accessToken: accessToken || '',
              refreshToken,
              expiresIn
            });
          } else {
            // Legacy format
            console.log('Using legacy token format');
            setTokens({
              token: idToken,
              refreshToken
            });
          }
          
          setUser(user);
          
          // CRITICAL: Verify tokens were stored successfully
          console.log('✅ Verifying tokens were stored in localStorage...');
          const storedToken = getToken();
          const storedUser = getUser();
          
          console.log('Verification after storage:', {
            hasStoredToken: !!storedToken,
            hasStoredUser: !!storedUser,
            storedTokenPreview: storedToken ? storedToken.substring(0, 20) + '...' : 'null',
            storedUserEmail: storedUser?.email,
            storedUserCompanyId: storedUser?.companyId
          });
          
          if (!storedToken || !storedUser) {
            console.error('❌ CRITICAL: Tokens not found in localStorage after storage!');
            console.error('This indicates a localStorage write failure');
            throw new Error('Failed to store authentication tokens');
          }
          
          // Validate stored data matches what we tried to store
          if (storedUser.email !== user.email || storedUser.companyId !== user.companyId) {
            console.error('❌ CRITICAL: Stored user data does not match!');
            console.error('Expected:', { email: user.email, companyId: user.companyId });
            console.error('Got:', { email: storedUser.email, companyId: storedUser.companyId });
            throw new Error('Token storage validation failed');
          }
          
          console.log('✅ Tokens verified in localStorage - storage successful');
          
          // Clear hash from URL (no page reload)
          console.log('🧹 Clearing hash from URL...');
          window.history.replaceState(null, '', window.location.pathname);
          console.log('✅ Hash cleared from URL');
          
          // Set authenticated state
          console.log('✅ Authentication complete, rendering dashboard');
          setChecking(false);
          
          console.log('=== AuthGuard checkAuth END (from hash) ===');
          return;
          
        } catch (error) {
          console.error('❌ Error processing tokens from hash:', error);
          
          // Clear any partial state
          clearAuth();
          
          // Clear hash from URL
          window.history.replaceState(null, '', window.location.pathname);
          
          // Redirect to login with error
          console.log('Redirecting to login due to hash processing error');
          window.location.href = 'http://localhost:5173/company-auth';
          return;
        }
      }
      
      // STEP 2: No hash - check for existing tokens in localStorage (port 5174)
      console.log('No hash in URL, checking localStorage for existing tokens...');
      
      // Check if session expired (600 minutes)
      if (isSessionExpired()) {
        console.log('❌ Session expired after 600 minutes');
        logoutDueToExpiration();
        return;
      }
      
      // Check if already authenticated
      const token = getToken();
      const user = getUser();
      
      console.log('Authentication check:', {
        hasToken: !!token,
        hasUser: !!user,
        tokenPreview: token ? token.substring(0, 20) + '...' : 'null',
        userEmail: user?.email,
        userCompanyId: user?.companyId,
        userCompanyName: user?.companyName,
        userOrgCode: user?.orgCode
      });
      
      if (!token || !user) {
        console.log('❌ Not authenticated, redirecting to login');
        window.location.href = 'http://localhost:5173/company-auth';
        return;
      }
      
      // CRITICAL: Validate JWT token matches user object
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
          const jwtCompanyId = payload['custom:company_id'];
          const userCompanyId = user.companyId;
          
          console.log('Token validation:', {
            jwtCompanyId,
            userCompanyId,
            match: jwtCompanyId === userCompanyId
          });
          
          if (jwtCompanyId !== userCompanyId) {
            console.error('❌ CRITICAL: JWT company_id does not match user company_id!');
            console.error('JWT says:', jwtCompanyId);
            console.error('User object says:', userCompanyId);
            console.error('This will cause wrong data to be displayed. Forcing logout...');
            
            // Clear everything and force re-login
            clearAuth();
            window.location.href = 'http://localhost:5173/company-auth';
            return;
          }
        }
      } catch (e) {
        console.error('Failed to validate token:', e);
        // If token validation fails, clear auth and redirect
        clearAuth();
        window.location.href = 'http://localhost:5173/company-auth';
        return;
      }
      
      console.log('✅ Authenticated successfully');
      setChecking(false);
      
      console.log('=== AuthGuard checkAuth END (from localStorage) ===');
    };
    
    // Run auth check immediately (no setTimeout delay)
    checkAuth();
    
    // Set up interval to check session expiration every minute
    const intervalId = setInterval(() => {
      if (isSessionExpired()) {
        console.log('Session expired after 600 minutes');
        logoutDueToExpiration();
      }
    }, 60000); // Check every minute
    
    return () => clearInterval(intervalId);
  }, []); // Empty dependency array - only run once on mount

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
