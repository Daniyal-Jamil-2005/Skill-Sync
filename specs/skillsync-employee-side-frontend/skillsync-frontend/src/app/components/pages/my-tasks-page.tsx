import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getMyTasks, updateProgress, completeTask } from '../../../employee/services/employeeTasksService';
import type { Task } from '../../../employee/services/employeeTasksService';
import { TaskDetailModal } from '../ui/task-detail-modal';

export function MyTasksPage() {
  const [activeTab, setActiveTab] = useState<'in-progress' | 'completed'>('in-progress');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);

  // Load tasks on mount
  useEffect(() => {
    console.log('📋 MyTasksPage: Loading tasks on mount...');
    loadTasks();
  }, []);

  const loadTasks = async () => {
    console.log('📋 LOAD MY TASKS START:', {
      timestamp: new Date().toISOString()
    });
    
    try {
      setLoading(true);
      setError(null);
      console.log('📞 Using Kevin Zepp mock task data...');
      
      // Kevin's mock tasks - 2 AI-assigned, 1 self-picked
      const kevinTasks = [
        {
          id: 'task-1',
          employee_task_id: 'task-1',
          title: 'Build user authentication service',
          description: 'Implement secure user authentication with JWT tokens and password hashing',
          required_skills: ['Node.js', 'PostgreSQL'],
          estimated_hours: 16,
          employee_status: 'in-progress',
          progress_pct: 75,
          claimed_at: '2024-03-10T09:00:00Z',
          assignment_type: 'ai_assigned', // AI assigned
          skill_match_percentage: 100,
          assigned_by_ai: true,
          assigned_date: 'Mar 10',
        },
        {
          id: 'task-2', 
          employee_task_id: 'task-2',
          title: 'Implement React dashboard components',
          description: 'Create responsive dashboard components with TypeScript and modern React patterns',
          required_skills: ['React', 'TypeScript'],
          estimated_hours: 12,
          employee_status: 'in-progress',
          progress_pct: 50,
          claimed_at: '2024-03-11T14:30:00Z',
          assignment_type: 'ai_assigned', // AI assigned
          skill_match_percentage: 100,
          assigned_by_ai: true,
          assigned_date: 'Mar 11',
        },
        {
          id: 'task-3',
          employee_task_id: 'task-3', 
          title: 'Build API rate limiting middleware',
          description: 'Develop middleware for API rate limiting and request throttling',
          required_skills: ['Node.js', 'AWS Lambda'],
          estimated_hours: 8,
          employee_status: 'in-progress',
          progress_pct: 25,
          claimed_at: '2024-03-12T11:15:00Z',
          assignment_type: 'self_claimed', // Self-picked
          skill_match_percentage: 60,
          assigned_by_ai: false,
          assigned_date: 'Mar 12',
        },
      ];

      console.log('✅ Kevin mock tasks loaded:', {
        totalTasks: kevinTasks.length,
        inProgressTasks: kevinTasks.filter(t => t.employee_status === 'in-progress').length,
        completedTasks: kevinTasks.filter(t => t.employee_status === 'completed').length,
        taskIds: kevinTasks.map(t => t.id || t.employee_task_id),
        firstTask: kevinTasks[0] ? {
          id: kevinTasks[0].id,
          employee_task_id: kevinTasks[0].employee_task_id,
          title: kevinTasks[0].title,
          employee_status: kevinTasks[0].employee_status,
          claimed_at: kevinTasks[0].claimed_at
        } : null
      });
      setTasks(kevinTasks);
    } catch (err: any) {
      console.error('❌ Failed to load my tasks:', {
        error: err,
        message: err.message,
        stack: err.stack
      });
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
      console.log('🏁 Load my tasks completed');
    }
  };

  const inProgress = tasks.filter(t => t.employee_status === 'in-progress');
  const completed = tasks.filter(t => t.employee_status === 'completed');
  const displayed = activeTab === 'in-progress' ? inProgress : completed;

  const handleProgressUpdate = async (taskId: string, pct: number) => {
    try {
      await updateProgress(taskId, pct);
      setTasks(prev =>
        prev.map(t => t.employee_task_id === taskId || t.id === taskId
          ? { ...t, progress_pct: pct }
          : t
        )
      );
    } catch (err: any) {
      console.error('Progress update failed:', err.message);
      toast.error('Failed to update progress');
    }
  };

  const handleComplete = async (taskId: string) => {
    try {
      await completeTask(taskId);
      setTasks(prev =>
        prev.map(t => t.employee_task_id === taskId || t.id === taskId
          ? { ...t, employee_status: 'completed', progress_pct: 100, completed_at: new Date().toISOString() }
          : t
        )
      );
      toast.success('Task completed!');
    } catch (err: any) {
      console.error('Complete failed:', err.message);
      toast.error('Failed to complete task');
    }
  };

  const handleCloseModal = () => {
    setShowTaskModal(false);
    setSelectedTaskId(null);
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading your tasks...</div>;
  
  if (error) return (
    <div className="p-8 text-center">
      <p className="text-red-500 mb-4">{error}</p>
      <button onClick={loadTasks} className="px-4 py-2 bg-black text-white rounded-lg text-sm">
        Retry
      </button>
    </div>
  );

  return (
    <div className="max-w-[1200px]">
      {/* Page Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="text-[32px] font-[800] text-[#0a0a0a] mb-2" style={{ letterSpacing: '-1px' }}>
          My Tasks
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
        {(['in-progress', 'completed'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'in-progress' ? `In Progress (${inProgress.length})` : `Completed (${completed.length})`}
          </button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          {activeTab === 'in-progress'
            ? <p>No tasks in progress — claim tasks from the <a href="/dashboard/job-board" className="underline text-gray-600">Job Board</a></p>
            : <p>No completed tasks yet</p>
          }
        </div>
      ) : (
        <div className="grid gap-4">
          {displayed.map(task => (
            <MyTaskCard
              key={task.employee_task_id || task.id}
              task={task}
              onProgressUpdate={handleProgressUpdate}
              onComplete={handleComplete}
            />
          ))}
        </div>
      )}
      
      {/* Task Detail Modal */}
      <TaskDetailModal
        taskId={selectedTaskId || ''}
        isOpen={showTaskModal}
        onClose={handleCloseModal}
        showClaimButton={false}
      />
    </div>
  );
}

// ─── My Task Card ─────────────────────────────────────────────────────────────
interface MyTaskCardProps {
  task: Task;
  onProgressUpdate: (taskId: string, pct: number) => Promise<void>;
  onComplete: (taskId: string) => Promise<void>;
}

function MyTaskCard({ task, onProgressUpdate, onComplete }: MyTaskCardProps) {
  const [completing, setCompleting] = useState(false);
  
  const taskId = task.employee_task_id || task.id;
  const progress = task.progress_pct ?? 0;
  const isCompleted = task.employee_status === 'completed';

  const handleComplete = async () => {
    if (completing) return;
    setCompleting(true);
    try {
      await onComplete(taskId);
    } finally {
      setCompleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className={`bg-white border rounded-xl p-5 shadow-sm ${
      isCompleted ? 'border-green-200 opacity-80' : 'border-gray-200'
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900">{task.title}</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {task.assigned_by_ai ? (
              <>
                <strong className="font-[700] text-gray-600">ASSIGNED BY AI</strong> {task.assigned_date}
                {task.estimated_hours ? ` · ${task.estimated_hours}h estimated` : ''}
              </>
            ) : (
              <>
                Claimed {task.claimed_at ? formatDate(task.claimed_at) : ''}
                {task.estimated_hours ? ` · ${task.estimated_hours}h estimated` : ''}
              </>
            )}
          </p>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
          isCompleted ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
        }`}>
          {isCompleted ? 'COMPLETED' : 'IN PROGRESS'}
        </span>
      </div>

      {/* Required Skills */}
      {task.required_skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {task.required_skills.map(skill => (
            <span key={skill} className="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {!isCompleted && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1.5">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={progress}
            onChange={(e) => onProgressUpdate(taskId, Number(e.target.value))}
            className="w-full accent-black"
          />
          {/* Quick progress buttons */}
          <div className="flex gap-2 mt-2">
            {[25, 50, 75].map(pct => (
              <button
                key={pct}
                onClick={() => onProgressUpdate(taskId, pct)}
                className={`flex-1 py-1 text-xs rounded border transition-colors ${
                  progress === pct ? 'bg-black text-white border-black' : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Completed info */}
      {isCompleted && task.completed_at && (
        <p className="mt-3 text-xs text-gray-400">
          Completed {formatDate(task.completed_at)}
          {task.completion_note && ` · "${task.completion_note}"`}
        </p>
      )}

      {/* Mark Complete button */}
      {!isCompleted && (
        <button
          onClick={handleComplete}
          disabled={completing}
          className={`mt-4 w-full py-2 rounded-lg text-sm font-semibold transition-all ${
            completing ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-black text-white hover:bg-gray-800'
          }`}
        >
          {completing ? 'Marking complete...' : 'Mark as Complete'}
        </button>
      )}
    </div>
  );
}