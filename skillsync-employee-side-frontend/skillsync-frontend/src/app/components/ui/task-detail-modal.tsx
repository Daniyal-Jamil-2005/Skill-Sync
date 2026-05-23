import { useState, useEffect } from 'react';
import { X, Clock, ArrowRight, Calendar, User, Target } from '@phosphor-icons/react';
import { apiFetch } from '../../../employee/services/api';

interface TaskDetailModalProps {
  taskId: string;
  isOpen: boolean;
  onClose: () => void;
  onClaim?: (taskId: string) => void;
  showClaimButton?: boolean;
}

interface TaskDetail {
  task_id: string;
  title: string;
  description?: string;
  department_name: string;
  required_skills: string[];
  estimated_hours: number;
  reward_points: number;
  due_date: string;
  priority: string;
  status: string;
  created_at: string;
  assigned_to?: string;
  progress_percentage?: number;
  match_percentage?: number;
  auto_assign_at?: string;
}

export function TaskDetailModal({ taskId, isOpen, onClose, onClaim, showClaimButton = false }: TaskDetailModalProps) {
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (isOpen && taskId) {
      loadTaskDetail();
    }
  }, [isOpen, taskId]);

  const loadTaskDetail = async () => {
    try {
      setLoading(true);
      const response = await apiFetch(`/employee/tasks/${taskId}`);
      const data = await response.json();
      
      if (data.success && data.data) {
        setTask(data.data);
      }
    } catch (error) {
      console.error('Failed to load task detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!task || !onClaim) return;
    
    setClaiming(true);
    try {
      await onClaim(task.task_id);
      onClose();
    } catch (error) {
      console.error('Failed to claim task:', error);
    } finally {
      setClaiming(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'urgent': return '#dc2626';
      case 'high': return '#d97706';
      case 'medium': return '#0a0a0a';
      default: return '#6b7280';
    }
  };

  const getMatchColor = (match: number) => {
    if (match >= 85) return '#16a34a';
    if (match >= 60) return '#d97706';
    return '#dc2626';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-[#0a0a0a] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-all"
          >
            <X weight="bold" size={20} />
          </button>
          
          {loading ? (
            <div className="animate-pulse">
              <div className="h-6 bg-white/20 rounded mb-2 w-3/4"></div>
              <div className="h-4 bg-white/10 rounded w-1/2"></div>
            </div>
          ) : task ? (
            <>
              <h2 className="text-[24px] font-[800] mb-2 pr-12" style={{ letterSpacing: '-0.5px' }}>
                {task.title}
              </h2>
              <div className="flex items-center gap-4 text-white/70">
                <span className="text-[14px] font-[600]">{task.department_name}</span>
                <span
                  className="px-3 py-1 rounded-full text-[11px] font-[700] uppercase tracking-wider"
                  style={{ 
                    backgroundColor: getPriorityColor(task.priority),
                    color: 'white'
                  }}
                >
                  {task.priority}
                </span>
              </div>
            </>
          ) : (
            <div className="text-white/70">Failed to load task</div>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ) : task ? (
            <div className="space-y-6">
              {/* Description */}
              {task.description && (
                <div>
                  <h3 className="text-[16px] font-[800] text-[#0a0a0a] mb-3">Description</h3>
                  <p className="text-[14px] text-gray-700 leading-relaxed">{task.description}</p>
                </div>
              )}

              {/* Task Details Grid */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Clock weight="bold" size={16} className="text-gray-500" />
                    <span className="text-[12px] font-[700] uppercase tracking-wider text-gray-500">
                      Estimated Time
                    </span>
                  </div>
                  <div className="text-[18px] font-[800] text-[#0a0a0a]">{task.estimated_hours} hours</div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Target weight="bold" size={16} className="text-gray-500" />
                    <span className="text-[12px] font-[700] uppercase tracking-wider text-gray-500">
                      Reward Points
                    </span>
                  </div>
                  <div className="text-[18px] font-[800] text-[#0a0a0a]">{task.reward_points} pts</div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar weight="bold" size={16} className="text-gray-500" />
                    <span className="text-[12px] font-[700] uppercase tracking-wider text-gray-500">
                      Due Date
                    </span>
                  </div>
                  <div className="text-[14px] font-[700] text-[#0a0a0a]">{formatDate(task.due_date)}</div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <User weight="bold" size={16} className="text-gray-500" />
                    <span className="text-[12px] font-[700] uppercase tracking-wider text-gray-500">
                      Status
                    </span>
                  </div>
                  <div className="text-[14px] font-[700] text-[#0a0a0a] capitalize">{task.status}</div>
                </div>
              </div>

              {/* Skills Required */}
              <div>
                <h3 className="text-[16px] font-[800] text-[#0a0a0a] mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {task.required_skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 bg-[#f5f5f5] text-[12px] font-[600] rounded-lg text-[#0a0a0a]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Match Percentage (if available) */}
              {task.match_percentage !== undefined && (
                <div>
                  <h3 className="text-[16px] font-[800] text-[#0a0a0a] mb-3">Your Match</h3>
                  <div className="bg-[#f8f8f8] rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[12px] font-[700] uppercase tracking-wider text-gray-500">
                        Skill Match
                      </span>
                      <span 
                        className="text-[18px] font-[800]"
                        style={{ color: getMatchColor(task.match_percentage) }}
                      >
                        {task.match_percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{ 
                          width: `${task.match_percentage}%`,
                          backgroundColor: getMatchColor(task.match_percentage)
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Progress (if task is claimed) */}
              {task.progress_percentage !== undefined && (
                <div>
                  <h3 className="text-[16px] font-[800] text-[#0a0a0a] mb-3">Progress</h3>
                  <div className="bg-[#f8f8f8] rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[12px] font-[700] uppercase tracking-wider text-gray-500">
                        Completion
                      </span>
                      <span className="text-[18px] font-[800] text-[#0a0a0a]">
                        {task.progress_percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0a0a0a] transition-all"
                        style={{ width: `${task.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Failed to load task details
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {task && (
          <div className="border-t border-[#f0f0f0] p-6">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-[#e0e0e0] rounded-lg text-[14px] font-[700] hover:border-[#0a0a0a] hover:bg-[#f5f5f5] transition-all"
              >
                Close
              </button>
              
              {showClaimButton && task.status === 'open' && (
                <button
                  onClick={handleClaim}
                  disabled={claiming}
                  className="flex-1 px-4 py-3 bg-[#0a0a0a] text-white rounded-lg text-[14px] font-[700] hover:bg-[#1f1f1f] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {claiming ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Claim Task <ArrowRight weight="bold" size={16} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}