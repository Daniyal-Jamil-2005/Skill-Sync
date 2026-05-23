// Profile management service for fetching and updating user profile and preferences

import { fetchWithAuth } from './authService';

const API_BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

export interface ProfileData {
  id: string;
  email: string;
  display_name: string;
  role: string;
  company_id: string;
  company_name: string | null;
  org_code: string | null;
  profile_picture_url: string | null;
  created_at: string;
}

export interface ProfileUpdateData {
  display_name?: string;
  profile_picture_url?: string;
}

export interface PreferencesData {
  dashboard_density: 'compact' | 'comfortable';
  default_landing_tab: string;
  email_notifications: boolean;
  inapp_notifications: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface PreferencesUpdateData {
  dashboard_density?: 'compact' | 'comfortable';
  default_landing_tab?: string;
  email_notifications?: boolean;
  inapp_notifications?: boolean;
  theme?: 'light' | 'dark' | 'system';
}

/**
 * Fetch user profile data
 * GET /api/profile
 */
export const getProfile = async (): Promise<ProfileData> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/api/profile`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch profile' } }));
    throw new Error(error.error?.message || 'Failed to fetch profile');
  }
  
  const data = await response.json();
  return data.data;
};

/**
 * Update user profile data
 * PUT /api/profile
 */
export const updateProfile = async (updates: ProfileUpdateData): Promise<ProfileData> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/api/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to update profile' } }));
    throw new Error(error.error?.message || 'Failed to update profile');
  }
  
  const data = await response.json();
  return data.data;
};

/**
 * Fetch user preferences
 * GET /api/preferences
 */
export const getPreferences = async (): Promise<PreferencesData> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/api/preferences`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch preferences' } }));
    throw new Error(error.error?.message || 'Failed to fetch preferences');
  }
  
  const data = await response.json();
  return data.data;
};

/**
 * Update user preferences
 * PUT /api/preferences
 */
export const updatePreferences = async (updates: PreferencesUpdateData): Promise<PreferencesData> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/api/preferences`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to update preferences' } }));
    throw new Error(error.error?.message || 'Failed to update preferences');
  }
  
  const data = await response.json();
  return data.data;
};
