import axios from 'axios';

const API_BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

interface CompanySignupData {
  companyName: string;
  adminEmail: string;
  password: string;
  confirmPassword: string;
  phoneNumber?: string;
  countryCode?: string;
  industry: string;
  companySize: string;
}

interface User {
  id: string;
  email?: string;
  username?: string;
  role: 'admin' | 'employee';
  companyId: string;
  companyName: string;
  orgCode?: string;
}

interface TokenResponse {
  idToken: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export const authService = {
  async companySignup(data: CompanySignupData) {
    console.log('API URL:', `${API_BASE_URL}/api/auth/company/signup`);
    console.log('Request data:', data);
    
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/company/signup`,
        data,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('Response:', response);
      
      // CRITICAL: Clear all old tokens first to prevent showing previous user's data
      if (response.data.success && response.data.data.idToken) {
        this.logout(); // Clear old user's tokens before storing new ones
        
        this.storeTokens({
          idToken: response.data.data.idToken,
          accessToken: response.data.data.accessToken,
          refreshToken: response.data.data.refreshToken,
          expiresIn: response.data.data.expiresIn
        });
        
        if (response.data.data.user) {
          localStorage.setItem('skillsync_user', JSON.stringify(response.data.data.user));
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('Axios error:', error);
      throw error;
    }
  },

  async companyLogin(email: string, password: string) {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/company/login`,
      { email, password }
    );
    
    if (response.data.success) {
      // Clear old tokens before storing new ones
      this.logout();
      
      this.storeTokens({
        idToken: response.data.data.idToken,
        accessToken: response.data.data.accessToken,
        refreshToken: response.data.data.refreshToken,
        expiresIn: response.data.data.expiresIn
      });
      
      if (response.data.data.user) {
        localStorage.setItem('skillsync_user', JSON.stringify(response.data.data.user));
      }
    }
    
    return response.data;
  },

  async employeeLogin(orgCode: string, username: string, password: string) {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/employee/login`,
      { org_code: orgCode, username, password }  // snake_case to match Lambda
    );
    
    console.log('Employee login response:', response.data);
    
    if (response.data.success) {
      // Clear old tokens before storing new ones
      this.logout();
      
      // Handle response structure - data is already at response.data.data
      const responseData = response.data.data;
      
      console.log('Response data:', responseData);
      
      if (responseData && responseData.tokens) {
        this.storeTokens({
          idToken: responseData.tokens.idToken,
          accessToken: responseData.tokens.accessToken,
          refreshToken: responseData.tokens.refreshToken,
          expiresIn: responseData.tokens.expiresIn
        });
        
        console.log('STORED TOKEN:', localStorage.getItem('skillsync_id_token'));
        
        if (responseData.user) {
          localStorage.setItem('skillsync_user', JSON.stringify(responseData.user));
        }
      } else {
        console.error('No tokens in response data:', responseData);
      }
    } else {
      console.error('Login not successful:', response.data);
    }
    
    return response.data;
  },

  storeTokens(tokens: TokenResponse) {
    // Store new token format
    localStorage.setItem('skillsync_id_token', tokens.idToken);
    localStorage.setItem('skillsync_access_token', tokens.accessToken);
    localStorage.setItem('skillsync_refresh_token', tokens.refreshToken);
    
    // Calculate absolute expiration time
    const expiresAt = Date.now() + (tokens.expiresIn * 1000);
    localStorage.setItem('skillsync_token_expires_at', expiresAt.toString());
    
    // Store legacy token for backward compatibility
    localStorage.setItem('skillsync_token', tokens.idToken);
    localStorage.setItem('skillsync_login_time', Date.now().toString());
  },

  logout() {
    // Remove new token keys
    localStorage.removeItem('skillsync_id_token');
    localStorage.removeItem('skillsync_access_token');
    localStorage.removeItem('skillsync_refresh_token');
    localStorage.removeItem('skillsync_token_expires_at');
    
    // Remove legacy token keys
    localStorage.removeItem('skillsync_token');
    localStorage.removeItem('skillsync_user');
    localStorage.removeItem('skillsync_login_time');
  },

  getToken(): string | null {
    return localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('skillsync_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    // Check if token is expired
    const expiresAt = localStorage.getItem('skillsync_token_expires_at');
    if (expiresAt) {
      const expirationTime = parseInt(expiresAt);
      const now = Date.now();
      // Add 60-second buffer
      if (now >= (expirationTime - 60000)) {
        return false;
      }
    }
    
    return true;
  }
};
