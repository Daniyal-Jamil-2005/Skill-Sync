import { fetchWithAuth } from './authService';

const API_BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

// Analytics response types
export interface OverviewAnalytics {
  // Core metrics
  totalEmployees: number;
  activeEmployees: number;
  totalTasks: number;
  openTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  tasksCompletedThisMonth: number;
  
  // Market metrics
  tasksInMarket: number;
  tasksClaimed: number;
  tasksAIAssigned: number;
  tasksManuallyAssigned: number;
  
  // Health metrics
  atRiskTasks: number;
  avgCompletionTime: number;
  workforceUtilization: number;
  skillCoverage: number;
  
  // AI metrics
  tasksWithFeasibilityScore: number;
  avgFeasibilityScore: number;
  
  // Distributions
  priorityDistribution: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  departmentDistribution: Record<string, number>;
  
  // Activity
  recentActivity: ActivityEvent[];
  
  generatedAt: string;
}

export interface ActivityEvent {
  type: 'task_created' | 'employee_added' | 'task_completed' | 'task_assigned';
  timestamp: string;
  description: string;
  priority?: string;
  taskId?: string;
  employeeId?: string;
}

export interface TaskAnalytics {
  totalTasks: number;
  statusBreakdown: {
    open: number;
    claimed: number;
    'in-progress': number;
    completed: number;
    cancelled: number;
  };
  completionTrend: Array<{ date: string; completed: number }>;
  creationTrend: Array<{ date: string; created: number }>;
  avgTimeInMarket: number;
  topSkills: Array<{ skill: string; count: number }>;
  generatedAt: string;
}

export interface EmployeeAnalytics {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  departmentBreakdown: Record<string, number>;
  skillLayerCoverage: {
    officialSkills: number;
    selfDeclared: number;
    aiValidated: number;
  };
  avgSkillsPerEmployee: number;
  generatedAt: string;
}

export interface SkillAnalytics {
  totalUniqueSkills: number;
  topSkills: Array<{
    skill: string;
    employeeCount: number;
    proficiencies: string[];
  }>;
  skillGaps: Array<{
    skill: string;
    demandCount: number;
  }>;
  topDemandSkills: Array<{
    skill: string;
    taskCount: number;
    availableEmployees: number;
  }>;
  generatedAt: string;
}

export interface AIAnalytics {
  assignmentBreakdown: {
    aiAssigned: number;
    selfClaimed: number;
    manuallyAssigned: number;
  };
  aiSuccessRate: number;
  avgFeasibilityScore: number;
  scoreDistribution: {
    high: number;
    medium: number;
    low: number;
  };
  tasksWithMentors: number;
  totalTasksAnalyzed: number;
  generatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

// GET /admin/analytics/overview - Dashboard overview statistics
export async function getOverviewAnalytics(): Promise<ApiResponse<OverviewAnalytics>> {
  try {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/analytics/overview`);
    
    if (!response.ok) {
      const errorData = await response.json();
      return errorData;
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch overview analytics:', error);
    throw new Error('Failed to fetch overview analytics');
  }
}

// GET /admin/analytics/tasks - Detailed task analytics
export async function getTaskAnalytics(): Promise<ApiResponse<TaskAnalytics>> {
  try {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/analytics/tasks`);
    
    if (!response.ok) {
      const errorData = await response.json();
      return errorData;
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch task analytics:', error);
    throw new Error('Failed to fetch task analytics');
  }
}

// GET /admin/analytics/employees - Employee analytics
export async function getEmployeeAnalytics(): Promise<ApiResponse<EmployeeAnalytics>> {
  try {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/analytics/employees`);
    
    if (!response.ok) {
      const errorData = await response.json();
      return errorData;
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch employee analytics:', error);
    throw new Error('Failed to fetch employee analytics');
  }
}

// GET /admin/analytics/skills - Skill distribution and gaps
export async function getSkillAnalytics(): Promise<ApiResponse<SkillAnalytics>> {
  try {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/analytics/skills`);
    
    if (!response.ok) {
      const errorData = await response.json();
      return errorData;
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch skill analytics:', error);
    throw new Error('Failed to fetch skill analytics');
  }
}

// GET /admin/analytics/ai - AI system performance
export async function getAIAnalytics(): Promise<ApiResponse<AIAnalytics>> {
  try {
    const response = await fetchWithAuth(`${API_BASE_URL}/admin/analytics/ai`);
    
    if (!response.ok) {
      const errorData = await response.json();
      return errorData;
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch AI analytics:', error);
    throw new Error('Failed to fetch AI analytics');
  }
}
