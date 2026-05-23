// Task management API service

import { fetchWithAuth } from './authService';

const API_BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

export type TaskStatus = 'open' | 'claimed' | 'in-progress' | 'ai-assigned' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  company_id: string;
  title: string;
  description: string;
  status: TaskStatus;
  market_status: string;
  assignment_type: string | null;
  priority: TaskPriority;
  required_skills: string[];
  assigned_to: string | null;
  assigned_by: string | null;
  mentor_id: string | null;
  feasibility_score: number | null;
  created_by: string;
  estimated_hours: number | null;
  actual_hours: number | null;
  due_date: string | null;
  market_duration_hours: number;
  market_posted_at: string;
  market_expires_at: string;
  claimed_at: string | null;
  completed_at: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  priority?: TaskPriority;
  required_skills?: string[];
  estimated_hours?: number;
  due_date?: string;
  market_duration_hours?: number;
  tags?: string[];
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  required_skills?: string[];
  estimated_hours?: number;
  due_date?: string;
  tags?: string[];
  status?: TaskStatus;
  assigned_to?: string;
  actual_hours?: number;
}

export interface ListTasksResponse {
  success: boolean;
  data?: {
    tasks: Task[];
    count: number;
  };
  error?: {
    code: string;
    message: string;
  };
}

export interface TaskResponse {
  success: boolean;
  data?: Task;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Create a new task
 */
export const createTask = async (taskData: CreateTaskRequest): Promise<TaskResponse> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(taskData)
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to create task');
  }

  return data;
};

/**
 * Get all tasks for the company
 * Optional filters: status, market_status
 */
export const listTasks = async (filters?: { status?: TaskStatus; market_status?: string }): Promise<ListTasksResponse> => {
  let url = `${API_BASE_URL}/admin/tasks`;
  
  if (filters) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.market_status) params.append('market_status', filters.market_status);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
  }

  const response = await fetchWithAuth(url, {
    method: 'GET',
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to fetch tasks');
  }

  return data;
};

/**
 * Get a single task by ID
 */
export const getTask = async (taskId: string): Promise<TaskResponse> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/tasks/${taskId}`, {
    method: 'GET',
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to fetch task');
  }

  return data;
};

/**
 * Update a task
 */
export const updateTask = async (taskId: string, updates: UpdateTaskRequest): Promise<TaskResponse> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/tasks/${taskId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates)
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to update task');
  }

  return data;
};

/**
 * Delete a task
 */
export const deleteTask = async (taskId: string): Promise<void> => {
  const response = await fetchWithAuth(`${API_BASE_URL}/admin/tasks/${taskId}`, {
    method: 'DELETE',
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to delete task');
  }
};

/**
 * Helper: Calculate time remaining until AI auto-assignment
 */
export const getTimeUntilAIAssignment = (task: Task): number | null => {
  if (!task.market_expires_at || task.status !== 'open') {
    return null;
  }
  
  const now = new Date().getTime();
  const endTime = new Date(task.market_expires_at).getTime();
  const minutesRemaining = Math.floor((endTime - now) / 1000 / 60);
  
  return minutesRemaining > 0 ? minutesRemaining : 0;
};

/**
 * Helper: Check if task is in market phase
 */
export const isInMarketPhase = (task: Task): boolean => {
  return task.status === 'open' && task.market_status === 'in-market';
};
