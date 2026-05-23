// src/services/employeeTasksService.ts
// Handles all employee task API calls — Job Board, My Tasks, Claim, Progress, Complete

const BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

// ─── Auth helper ──────────────────────────────────────────────────────────────
function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('skillsync_id_token');
  if (!token) throw new Error('No auth token — user must be logged in');
  
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// ─── Types ────────────────────────────────────────────────────────────────────
export interface Task {
  id: string;
  company_id: string;
  title: string;
  description: string;
  status: 'open' | 'assigned' | 'completed' | 'needs_manager_review';
  market_status: 'in-market' | 'claimed';
  priority: 'low' | 'medium' | 'high';
  required_skills: string[];
  preferred_skills?: string[];
  complexity?: 'low' | 'medium' | 'high';
  estimated_hours?: number;
  due_date?: string;
  market_expires_at: string;
  market_posted_at: string;
  tags?: string[];
  assigned_to?: string;
  assigned_at?: string;
  created_at: string;
  updated_at: string;
  
  // Computed by job board lambda
  skill_match_pct?: number;
  skill_match_count?: number;
  skill_match_total?: number;
  matched_skills?: string[];
  
  // Employee-specific fields (from my-tasks endpoint)
  employee_task_id?: string;
  claimed_at?: string;
  progress_pct?: number;
  employee_status?: 'in-progress' | 'completed';
  completed_at?: string;
  completion_note?: string;
  claimed_by_me?: boolean;
  my_progress_pct?: number;
  my_status?: string;
  my_claimed_at?: string;
}

export interface ClaimResult {
  success: boolean;
  task_id: string;
  claimed_at: string;
}

// ─── GET /employee/tasks — Job Board ─────────────────────────────────────────
// Returns open/in-market tasks for the employee's company, sorted by skill match
export async function getJobBoard(): Promise<Task[]> {
  console.log('📋 GET JOB BOARD START:', {
    timestamp: new Date().toISOString(),
    url: `${BASE_URL}/employee/tasks`
  });
  
  let headers: Record<string, string>;
  try {
    headers = getAuthHeaders() as Record<string, string>;
    console.log('✅ Auth headers prepared for job board request');
  } catch (authError) {
    console.error('❌ Failed to get auth headers for job board:', authError);
    throw new Error('Authentication failed - no valid token found');
  }
  
  console.log('📡 Making GET request to job board endpoint...');
  const startTime = Date.now();
  
  const res = await fetch(`${BASE_URL}/employee/tasks`, {
    method: 'GET',
    headers,
  });
  
  const requestDuration = Date.now() - startTime;
  console.log('📡 Job board request completed:', {
    status: res.status,
    statusText: res.statusText,
    ok: res.ok,
    duration: `${requestDuration}ms`
  });
  
  if (!res.ok) {
    console.error('❌ Job board API request failed:', {
      status: res.status,
      statusText: res.statusText
    });
    
    let errorData;
    try {
      errorData = await res.json();
      console.error('❌ Job board error response:', errorData);
    } catch (e) {
      console.error('❌ Could not parse job board error response');
    }
    
    const err = errorData || {};
    throw new Error(err?.error?.message || `Failed to fetch job board (${res.status})`);
  }
  
  console.log('📄 Parsing job board response...');
  const data = await res.json();
  const tasks = data.tasks || [];
  
  console.log('✅ JOB BOARD SUCCESS:', {
    taskCount: tasks.length,
    hasData: !!data,
    dataKeys: Object.keys(data),
    firstTaskPreview: tasks[0] ? {
      id: tasks[0].id,
      title: tasks[0].title,
      status: tasks[0].status,
      market_status: tasks[0].market_status
    } : null,
    timestamp: new Date().toISOString()
  });
  
  return tasks;
}

// ─── GET /employee/tasks/my — My Tasks ───────────────────────────────────────
// Returns all tasks this employee has claimed, enriched with task details
export async function getMyTasks(statusFilter?: 'in-progress' | 'completed'): Promise<Task[]> {
  console.log('📋 GET MY TASKS START:', {
    timestamp: new Date().toISOString(),
    statusFilter,
    baseUrl: BASE_URL
  });
  
  const url = new URL(`${BASE_URL}/employee/tasks/my`);
  if (statusFilter) {
    url.searchParams.set('status', statusFilter);
    console.log('🔍 Added status filter:', statusFilter);
  }
  
  let headers: Record<string, string>;
  try {
    headers = getAuthHeaders() as Record<string, string>;
    console.log('✅ Auth headers prepared for my tasks request');
  } catch (authError) {
    console.error('❌ Failed to get auth headers for my tasks:', authError);
    throw new Error('Authentication failed - no valid token found');
  }
  
  console.log('📡 Making GET request to my tasks endpoint:', url.toString());
  const startTime = Date.now();
  
  const res = await fetch(url.toString(), {
    method: 'GET',
    headers,
  });
  
  const requestDuration = Date.now() - startTime;
  console.log('📡 My tasks request completed:', {
    status: res.status,
    statusText: res.statusText,
    ok: res.ok,
    duration: `${requestDuration}ms`
  });
  
  if (!res.ok) {
    console.error('❌ My tasks API request failed:', {
      status: res.status,
      statusText: res.statusText
    });
    
    let errorData;
    try {
      errorData = await res.json();
      console.error('❌ My tasks error response:', errorData);
    } catch (e) {
      console.error('❌ Could not parse my tasks error response');
    }
    
    const err = errorData || {};
    throw new Error(err?.error?.message || `Failed to fetch my tasks (${res.status})`);
  }
  
  console.log('📄 Parsing my tasks response...');
  const data = await res.json();
  const tasks = data.tasks || [];
  
  console.log('✅ MY TASKS SUCCESS:', {
    taskCount: tasks.length,
    hasData: !!data,
    dataKeys: Object.keys(data),
    taskBreakdown: {
      inProgress: tasks.filter((t: Task) => t.employee_status === 'in-progress').length,
      completed: tasks.filter((t: Task) => t.employee_status === 'completed').length,
      other: tasks.filter((t: Task) => !['in-progress', 'completed'].includes(t.employee_status || '')).length
    },
    firstTaskPreview: tasks[0] ? {
      id: tasks[0].id,
      employee_task_id: tasks[0].employee_task_id,
      title: tasks[0].title,
      employee_status: tasks[0].employee_status,
      claimed_at: tasks[0].claimed_at
    } : null,
    timestamp: new Date().toISOString()
  });
  
  return tasks;
}

// ─── GET /employee/tasks/{taskId} — Task Detail ───────────────────────────────
export async function getTaskDetail(taskId: string): Promise<Task> {
  const res = await fetch(`${BASE_URL}/employee/tasks/${taskId}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Failed to fetch task (${res.status})`);
  }
  
  const data = await res.json();
  return data.task;
}

// ─── POST /employee/tasks/{taskId}/claim ──────────────────────────────────────
// NO body needed — employee_id and company_id come from the JWT token
// On success: task status → assigned, market_status → claimed
//             skillsync-employee-tasks record created
//             employee's current_workload_hours and tasks_active_count updated
export async function claimTask(taskId: string): Promise<ClaimResult> {
  console.log('🚀 CLAIM TASK START:', {
    taskId,
    timestamp: new Date().toISOString(),
    url: `${BASE_URL}/employee/tasks/${taskId}/claim`
  });
  
  // Check auth headers before making request
  let headers: Record<string, string>;
  try {
    headers = getAuthHeaders() as Record<string, string>;
    console.log('✅ Auth headers prepared:', {
      hasContentType: !!headers['Content-Type'],
      hasAuthorization: !!headers['Authorization'],
      authPreview: headers['Authorization'] ? `${headers['Authorization'].substring(0, 20)}...` : 'MISSING'
    });
  } catch (authError) {
    console.error('❌ Failed to get auth headers:', authError);
    throw new Error('Authentication failed - no valid token found');
  }
  
  console.log('📡 Making POST request to claim endpoint...');
  const startTime = Date.now();
  
  let res;
  try {
    res = await fetch(`${BASE_URL}/employee/tasks/${taskId}/claim`, {
      method: 'POST',
      headers,
      // No body — all auth comes from JWT
    });
    
    const requestDuration = Date.now() - startTime;
    console.log('📡 Request completed:', {
      status: res.status,
      statusText: res.statusText,
      ok: res.ok,
      duration: `${requestDuration}ms`,
      headers: Object.fromEntries(res.headers.entries())
    });
  } catch (fetchError) {
    console.error('❌ Network request failed:', fetchError);
    throw new Error(`Network error: ${fetchError instanceof Error ? fetchError.message : 'Unknown error'}`);
  }
  
  console.log('📄 Parsing response body...');
  let data;
  try {
    data = await res.json();
    console.log('📄 Response body parsed:', {
      success: data.success,
      hasTaskId: !!data.task_id,
      hasClaimedAt: !!data.claimed_at,
      hasError: !!data.error,
      fullResponse: data
    });
  } catch (parseError) {
    console.error('❌ Failed to parse response JSON:', parseError);
    throw new Error(`Invalid response format: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
  }
  
  if (!res.ok) {
    console.error('❌ API request failed:', {
      status: res.status,
      statusText: res.statusText,
      errorData: data
    });
    
    // Surface the specific error code to the UI can handle it
    const code = data?.error?.code;
    const message = data?.error?.message || `Claim failed (${res.status})`;
    
    console.error('❌ Error details:', { code, message });
    
    if (code === 'ALREADY_CLAIMED') throw new Error('You have already claimed this task');
    if (res.status === 409) throw new Error('This task was just claimed by someone else');
    if (res.status === 400) throw new Error(message);
    throw new Error(message);
  }
  
  const result = {
    success: data.success,
    task_id: data.task_id,
    claimed_at: data.claimed_at,
  };
  
  console.log('✅ CLAIM TASK SUCCESS:', {
    taskId,
    result,
    timestamp: new Date().toISOString()
  });
  
  return result;
}

// ─── PUT /employee/tasks/{taskId}/progress ────────────────────────────────────
export async function updateProgress(taskId: string, progressPct: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/employee/tasks/${taskId}/progress`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ progress_pct: progressPct }),
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Failed to update progress (${res.status})`);
  }
}

// ─── POST /employee/tasks/{taskId}/complete ───────────────────────────────────
export async function completeTask(taskId: string, completionNote?: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/employee/tasks/${taskId}/complete`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ completion_note: completionNote || null }),
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Failed to complete task (${res.status})`);
  }
}