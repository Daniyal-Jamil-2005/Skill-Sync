// Employee management API service

import { fetchWithAuth } from './authService';

const API_BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

// Skill proficiency levels
export type SkillProficiency = 'novice' | 'beginner' | 'intermediate' | 'advanced' | 'expert';

// Skill categories
export type SkillCategory = 'technical' | 'tools' | 'soft_skills' | 'domain' | 'certifications';

// Layer 1: Company Official Skills
export interface OfficialSkill {
  skill_id: string;
  name: string;
  category: SkillCategory;
  proficiency: SkillProficiency;
  required_for_role: boolean;
  verified_by: string;
  verified_at: string;
  source: string;
  evidence: string[];
}

// Layer 2: Employee Self-Declared Skills
export interface CoreSkill {
  skill_id: string;
  name: string;
  category: SkillCategory;
  proficiency: SkillProficiency;
  years_experience: number;
  confidence: number;
  want_to_use: boolean;
  last_used_at: string | null;
  projects_used_in: string[];
}

export interface GrowthSkill {
  skill_id: string;
  name: string;
  category: SkillCategory;
  target_proficiency: SkillProficiency;
  motivation: string;
  timeline_months: number;
  learning_priority: number;
  preferred_learning_method: string;
}

export interface SelfDeclaredSkills {
  core_skills: CoreSkill[];
  growth_skills: GrowthSkill[];
}

// Layer 3: AI Validated Skills
export interface AIValidatedSkill {
  skill_id: string;
  name: string;
  category: SkillCategory;
  proficiency: SkillProficiency;
  confidence: number;
  last_validated_at: string;
  validation_status: 'confirmed' | 'disputed' | 'discovered';
  evidence: {
    github_repos?: number;
    internal_commits?: number;
    code_quality_score?: number;
    peer_reviews?: number;
    sources?: string[];
  };
  employee_visibility: 'public' | 'private' | 'anonymous';
}

// Composite Skill Score
export interface SkillScore {
  skill_name: string;
  official_score: number;
  self_declared_score: number;
  ai_validated_score: number;
  composite_score: number;
  decay_factor: number;
  last_calculated_at: string;
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  username: string;
  role: string;
  department: string;
  
  // Three-layer skill system
  officialSkills: OfficialSkill[];
  selfDeclaredSkills: SelfDeclaredSkills;
  aiValidatedSkills: AIValidatedSkill[];
  skillScores: SkillScore[];
  
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin: string | null;
}

export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
  officialSkills: Partial<OfficialSkill>[];
}

export interface CreateEmployeeResponse {
  success: boolean;
  employee_id?: string;
  credentials?: {
    username: string;
    org_code: string;
    temp_password: string;
  };
  error?: string;
  details?: string;
}

export interface ListEmployeesResponse {
  success: boolean;
  employees?: any[];
  count?: number;
  error?: string;
  details?: string;
}

/**
 * Create a new employee
 */
export const createEmployee = async (employeeData: CreateEmployeeRequest): Promise<CreateEmployeeResponse> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/employees`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(employeeData)
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to create employee');
  }

  return data;
};

/**
 * Get all employees for the company
 */
export const listEmployees = async (): Promise<ListEmployeesResponse> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/employees`, {
    method: 'GET',
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to fetch employees');
  }

  return data;
};

/**
 * Get a single employee by ID
 */
export const getEmployee = async (employeeId: string): Promise<Employee> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/employees/${employeeId}`, {
    method: 'GET',
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch employee');
  }

  const e = data.employee;
  
  return {
    id: e.id,
    firstName: e.first_name || '',
    lastName: e.last_name || '',
    name: `${e.first_name || ''} ${e.last_name || ''}`.trim(),
    email: e.email || '',
    username: e.username || '',
    role: e.role || '',
    department: e.department_name || e.department?.name || '',
    status: e.status || 'inactive',
    createdAt: e.created_at || '',
    lastLogin: e.last_login || null,
    officialSkills: Array.isArray(e.official_skills) ? e.official_skills : [],
    selfDeclaredSkills: {
      core_skills: Array.isArray(e.self_declared_skills?.core_skills)
        ? e.self_declared_skills.core_skills : [],
      growth_skills: Array.isArray(e.self_declared_skills?.growth_skills)
        ? e.self_declared_skills.growth_skills : []
    },
    aiValidatedSkills: Array.isArray(e.ai_validated_skills) ? e.ai_validated_skills : [],
    skillScores: e.skill_scores && typeof e.skill_scores === 'object'
      ? Object.values(e.skill_scores) : []
  };
};

/**
 * Update an employee
 */
export const updateEmployee = async (
  employeeId: string, 
  updates: Partial<Omit<CreateEmployeeRequest, 'role'>>
): Promise<Employee> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/employees/${employeeId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates)
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to update employee');
  }

  return data;
};

/**
 * Deactivate an employee
 */
export const deleteEmployee = async (employeeId: string): Promise<void> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/employees/${employeeId}`, {
    method: 'DELETE',
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to delete employee');
  }
};

/**
 * Helper: Get all unique skills across all layers for an employee
 */
export const getAllEmployeeSkills = (employee: Employee): string[] => {
  const skills = new Set<string>();
  
  // Add official skills
  if (employee.officialSkills && Array.isArray(employee.officialSkills)) {
    employee.officialSkills.forEach(skill => skills.add(skill.name));
  }
  
  // Add self-declared core skills
  if (employee.selfDeclaredSkills?.core_skills && Array.isArray(employee.selfDeclaredSkills.core_skills)) {
    employee.selfDeclaredSkills.core_skills.forEach(skill => skills.add(skill.name));
  }
  
  // Add self-declared growth skills
  if (employee.selfDeclaredSkills?.growth_skills && Array.isArray(employee.selfDeclaredSkills.growth_skills)) {
    employee.selfDeclaredSkills.growth_skills.forEach(skill => skills.add(skill.name));
  }
  
  // Add AI validated skills
  if (employee.aiValidatedSkills && Array.isArray(employee.aiValidatedSkills)) {
    employee.aiValidatedSkills.forEach(skill => skills.add(skill.name));
  }
  
  return Array.from(skills);
};

/**
 * Helper: Get composite skill score for a specific skill
 */
export const getSkillScore = (employee: Employee, skillName: string): number | null => {
  const score = employee.skillScores.find(s => s.skill_name === skillName);
  return score ? score.composite_score : null;
};
