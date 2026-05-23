// Onboarding service for fetching industry templates and completing onboarding

import { fetchWithAuth } from './authService';

const API_BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

// Industry template structure with grouped departments and skills
export interface DepartmentGroup {
  category: string;
  departments: string[];
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface IndustryTemplate {
  industry_id: string;
  industry_name: string;
  department_groups: DepartmentGroup[];
  skill_categories: SkillCategory[];
  default_task_types: string[];
}

export interface ConfiguredSkill {
  name: string;
  category: string;
}

export interface OnboardingCompleteRequest {
  departments: string[];
  skills: ConfiguredSkill[];
  task_types: string[];
}

/**
 * Fetch industry template by industry ID
 * GET /onboarding/template?industry={industry_id}
 */
export const getIndustryTemplate = async (industryId: string): Promise<IndustryTemplate> => {
  const response = await fetch(`${API_BASE_URL}/onboarding/template?industry=${industryId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch industry template' } }));
    throw new Error(error.error?.message || 'Failed to fetch industry template');
  }
  
  const data = await response.json();
  return data.data;
};

/**
 * Complete onboarding with configured departments, skills, and task types
 * POST /onboarding/complete
 */
export const completeOnboarding = async (request: OnboardingCompleteRequest): Promise<void> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/onboarding/complete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(request)
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to complete onboarding' } }));
    throw new Error(error.error?.message || 'Failed to complete onboarding');
  }
};
