import { useState, useEffect } from 'react';
import { MagnifyingGlass, Funnel, CaretDown, X } from '@phosphor-icons/react';
import { getJobBoard, claimTask } from '../../../employee/services/employeeTasksService';
import type { Task } from '../../../employee/services/employeeTasksService';
import { TaskDetailModal } from '../ui/task-detail-modal';

export function JobBoardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState(['My Department']);
  
  // Per-task claiming state — tracks which task is mid-claim and any per-task error
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [claimErrors, setClaimErrors] = useState<Record<string, string>>({});
  const [justClaimed, setJustClaimed] = useState<Record<string, boolean>>({});
  
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);

  // Load job data on mount
  useEffect(() => {
    console.log('🔄 JobBoardPage: Loading tasks on mount...');
    loadTasks();
  }, []);

  const loadTasks = async () => {
    console.log('📋 LOAD TASKS START:', {
      timestamp: new Date().toISOString()
    });
    
    try {
      setLoading(true);
      setError(null);
      console.log('📞 Calling getJobBoard API...');
      const data = await getJobBoard();
      console.log('✅ Job board data loaded:', {
        taskCount: data.length,
        taskIds: data.map(t => t.id),
        firstTask: data[0] ? {
          id: data[0].id,
          title: data[0].title,
          status: data[0].status,
          market_status: data[0].market_status
        } : null
      });
      setTasks(data);
    } catch (err: any) {
      console.error('❌ Failed to load job board tasks:', {
        error: err,
        message: err.message,
        stack: err.stack
      });
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
      console.log('🏁 Load tasks completed');
    }
  };

  // Compute how many days until market_expires_at
  const deadlineDays = (market_expires_at: string): number => {
    return Math.max(0, Math.ceil((new Date(market_expires_at).getTime() - Date.now()) / 86_400_000));
  };

  const getMatchLabel = (percentage: number): string => {
    if (percentage >= 70) return 'Strong Match';
    if (percentage >= 40) return 'Possible';
    return 'Possible';
  };

  const getMatchColor = (match: number) => {
    if (match >= 70) return '#16a34a';
    if (match >= 40) return '#d97706';
    return '#dc2626';
  };

  // ─── Claim handler ──────────────────────────────────────────────────────────
  // What happens when claim is pressed:
  //
  // 1. POST /employee/tasks/{taskId}/claim
  //    Lambda writes:
  //    • skillsync-tasks: status→assigned, market_status→claimed, assigned_to, assigned_at
  //    • skillsync-employee-tasks: new record (employee_id, task_id, status:in-progress, progress_pct:0)
  //    • skillsync-task-history: action:claimed audit record
  //    • skillsync-employees: tasks_active_count+1, current_workload_hours+estimated_hours
  //
  // 2. On success:
  //    • Remove the task from the job board (it is no longer open/in-market)
  //    • Navigate to My Tasks OR show "Claimed!" inline
  //
  // 3. On 409 (race condition — someone else just claimed it):
  //    • Remove from list anyway (task is gone) + show brief message
  //
  // 4. On any other error:
  //    • Show inline error under that specific task card
  const handleClaim = async (taskId: string) => {
    console.log('🎯 CLAIM BUTTON CLICKED:', {
      taskId,
      timestamp: new Date().toISOString(),
      currentClaimingId: claimingId,
      isAlreadyClaiming: !!claimingId
    });
    
    if (claimingId) {
      console.warn('⚠️ Claim blocked - already claiming another task:', claimingId);
      return; // Prevent double-tap
    }
    
    console.log('🔄 Setting claiming state and clearing errors...');
    setClaimingId(taskId);
    setClaimErrors(prev => ({ ...prev, [taskId]: '' }));
    
    try {
      console.log('📞 Calling claimTask API...');
      const result = await claimTask(taskId);
      console.log('✅ Claim API call successful:', result);
      
      // ✅ Success — mark as claimed then remove from job board after brief delay
      console.log('🎉 Marking task as claimed in UI...');
      setJustClaimed(prev => ({ ...prev, [taskId]: true }));
      
      console.log('⏰ Setting timeout to remove task from job board in 1.2s...');
      setTimeout(() => {
        console.log('🗑️ Removing claimed task from job board:', taskId);
        setTasks(prev => {
          const newTasks = prev.filter(t => t.id !== taskId);
          console.log('📊 Tasks after removal:', {
            originalCount: prev.length,
            newCount: newTasks.length,
            removedTaskId: taskId
          });
          return newTasks;
        });
        setJustClaimed(prev => {
          const next = { ...prev };
          delete next[taskId];
          console.log('🧹 Cleaned up justClaimed state for task:', taskId);
          return next;
        });
      }, 1200); // Show "Claimed!" for 1.2s then remove card
      
    } catch (err: any) {
      console.error('❌ CLAIM FAILED:', {
        taskId,
        error: err,
        errorMessage: err.message,
        errorStack: err.stack,
        timestamp: new Date().toISOString()
      });
      
      const message = err.message || 'Failed to claim task';
      console.log('🔍 Processing error message:', message);
      
      if (message.includes('just claimed by someone else')) {
        console.log('🏃‍♂️ Race condition detected - removing task from list');
        // Race condition — task gone, remove from list
        setTimeout(() => {
          console.log('🗑️ Removing race condition task from list:', taskId);
          setTasks(prev => prev.filter(t => t.id !== taskId));
        }, 800);
        setClaimErrors(prev => ({ ...prev, [taskId]: 'Just claimed by someone else' }));
      } else {
        console.log('💥 Setting error message for task:', taskId, message);
        setClaimErrors(prev => ({ ...prev, [taskId]: message }));
      }
    } finally {
      console.log('🏁 Clearing claiming state for task:', taskId);
      setClaimingId(null);
    }
  };

  const handleViewTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    setShowTaskModal(true);
  };

  const handleCloseModal = () => {
    setShowTaskModal(false);
    setSelectedTaskId(null);
  };

  const handleClaimFromModal = async (taskId: string) => {
    await handleClaim(taskId);
    handleCloseModal();
  };

  const removeFilter = (filter: string) => {
    setActiveFilters(activeFilters.filter(f => f !== filter));
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading tasks...</div>;
  
  if (error) return (
    <div className="p-8 text-center">
      <p className="text-red-500 mb-4">{error}</p>
      <button onClick={loadTasks} className="px-4 py-2 bg-black text-white rounded-lg text-sm">
        Retry
      </button>
    </div>
  );

  return (
    <div className="max-w-[1400px]">
      {/* Page Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="text-[32px] font-[800] text-[#0a0a0a] mb-2" style={{ letterSpacing: '-1px' }}>
          Job Board
        </h1>
        <p style={{ color: 'rgba(0,0,0,0.45)' }}>
          {loading ? 'Loading...' : `${tasks.length} open tasks across your company`}
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="mb-6 animate-fade-scale">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 relative">
            <MagnifyingGlass
              weight="bold"
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'rgba(0,0,0,0.45)' }}
            />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-[#e0e0e0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a0a0a] focus:border-[#0a0a0a]"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-3 border border-[#e0e0e0] rounded-lg hover:border-[#0a0a0a] hover:bg-[#f5f5f5] transition-button font-[700]"
          >
            <Funnel weight="bold" size={20} />
            Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-3 border border-[#e0e0e0] rounded-lg hover:border-[#0a0a0a] hover:bg-[#f5f5f5] transition-button font-[700]">
            Sort: Best Match <CaretDown weight="bold" size={16} />
          </button>
        </div>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {activeFilters.map((filter) => (
              <div
                key={filter}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#0a0a0a] text-white rounded-full text-sm font-[700]"
              >
                {filter}
                <button
                  onClick={() => removeFilter(filter)}
                  className="hover:opacity-70"
                >
                  <X weight="bold" size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Job Cards Grid */}
      {tasks.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No open tasks right now</p>
          <p className="text-sm mt-1">Check back later or ask your manager to post tasks</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {tasks.map((task, index) => {
            const isClaiming = claimingId === task.id;
            const justClaimedTask = !!justClaimed[task.id];
            const claimError = claimErrors[task.id] || '';
            const matchPct = task.skill_match_pct ?? 0;
            const matchColor = getMatchColor(matchPct);
            const matchLabel = getMatchLabel(matchPct);
            const days = deadlineDays(task.market_expires_at);

            return (
              <div
                key={task.id}
                className={`bg-white border rounded-xl p-5 shadow-sm transition-all duration-300 ${
                  justClaimedTask ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                }`}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{task.title}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority
                      {task.estimated_hours ? ` · ${task.estimated_hours}h` : ''}
                      {days > 0 ? ` · Due in ${days}d` : ' · Expiring soon'}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                    task.status === 'open' ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {task.status.toUpperCase()}
                  </span>
                </div>

                {/* Required Skills */}
                {task.required_skills.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-1.5">Required Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {task.required_skills.map(skill => (
                        <span
                          key={skill}
                          className={`text-xs px-2.5 py-0.5 rounded-full border ${
                            task.matched_skills?.includes(skill)
                              ? 'bg-green-50 border-green-300 text-green-700'
                              : 'bg-gray-50 border-gray-200 text-gray-600'
                          }`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skill Match */}
                <div className="mt-3 bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-gray-500">Your Match</span>
                    <span className={`text-sm font-bold`} style={{ color: matchColor }}>
                      {matchPct}% <span className="font-normal">{matchLabel}</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500`}
                      style={{ 
                        width: `${matchPct}%`,
                        backgroundColor: matchColor
                      }}
                    />
                  </div>
                </div>

                {/* Claim Error */}
                {claimError && (
                  <p className="mt-2 text-xs text-red-500 font-medium">{claimError}</p>
                )}

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <button 
                    onClick={() => handleViewTask(task.id)}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleClaim(task.id)}
                    disabled={isClaiming || justClaimedTask}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      justClaimedTask
                        ? 'bg-green-500 text-white cursor-default'
                        : isClaiming
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-black text-white hover:bg-gray-800 active:scale-95'
                    }`}
                  >
                    {justClaimedTask ? '✓ Claimed!' : isClaiming ? 'Claiming...' : 'Claim →'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {/* Task Detail Modal */}
      <TaskDetailModal
        taskId={selectedTaskId || ''}
        isOpen={showTaskModal}
        onClose={handleCloseModal}
        onClaim={handleClaimFromModal}
        showClaimButton={true}
      />
    </div>
  );
}