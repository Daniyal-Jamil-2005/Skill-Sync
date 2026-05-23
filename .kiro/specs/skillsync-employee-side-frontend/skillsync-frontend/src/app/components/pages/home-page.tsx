import { useNavigate } from 'react-router';
import { ArrowRight, Clock, CheckCircle, Target, BatteryCharging, Robot, Plus, X } from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { apiFetch } from '../../../employee/services/api';

interface User {
  employee_id: string;
  username: string;
  first_name: string;
  last_name: string;
  department_name: string;
  company_id: string;
}

interface ProfileData {
  active_tasks_count?: number;
  completed_this_week?: number;
  avg_skill_match?: number;
  capacity_percentage?: number;
}

interface Task {
  id: string;
  title: string;
  required_skills: string[];
  due_date: string;
  estimated_hours: number;
  progress_percentage: number;
  priority: string;
}

interface JobPreview {
  id: string;
  title: string;
  required_skills: string[];
  match_percentage: number;
  posted_at: string;
}

interface PulseCard {
  id: string;
  message: string;
  type: string;
}

export function HomePage() {
  const navigate = useNavigate();
  const [showAIInsight, setShowAIInsight] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profileData, setProfileData] = useState<ProfileData>({});
  const [activeTasks, setActiveTasks] = useState<Task[]>([]);
  const [jobPreviews, setJobPreviews] = useState<JobPreview[]>([]);
  const [aiInsightCard, setAiInsightCard] = useState<PulseCard | null>(null);
  const [loading, setLoading] = useState(true);

  // Load all data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load user from localStorage
        const userData = localStorage.getItem('skillsync_user');
        if (userData) {
          setUser(JSON.parse(userData));
        }

        // Kevin's mock profile data for dashboard metrics
        const kevinProfileData = {
          active_tasks_count: 3, // 3 active tasks from My Tasks page
          completed_this_week: 2, // Kevin completed 2 tasks this week
          avg_skill_match: 87, // Average skill match across his tasks
          capacity_percentage: 70, // Same as AI Pulse page
        };
        setProfileData(kevinProfileData);

        // Kevin's mock active tasks (matching My Tasks page)
        const kevinActiveTasks = [
          {
            id: 'task-1',
            title: 'Build user authentication service',
            required_skills: ['Node.js', 'PostgreSQL'],
            due_date: '2024-03-20T00:00:00Z',
            estimated_hours: 16,
            progress_percentage: 75,
            priority: 'high',
          },
          {
            id: 'task-2',
            title: 'Implement React dashboard components',
            required_skills: ['React', 'TypeScript'],
            due_date: '2024-03-22T00:00:00Z',
            estimated_hours: 12,
            progress_percentage: 50,
            priority: 'urgent',
          },
          {
            id: 'task-3',
            title: 'Build API rate limiting middleware',
            required_skills: ['Node.js', 'AWS Lambda'],
            due_date: '2024-03-25T00:00:00Z',
            estimated_hours: 8,
            progress_percentage: 25,
            priority: 'normal',
          },
        ];
        setActiveTasks(kevinActiveTasks);

        // Kevin's mock job board preview (matching his skills)
        const kevinJobPreviews = [
          {
            id: 'job-1',
            title: 'React dashboard performance optimization',
            required_skills: ['React', 'TypeScript'],
            match_percentage: 95,
            posted_at: '2024-03-12T08:00:00Z',
          },
          {
            id: 'job-2',
            title: 'MongoDB schema optimization',
            required_skills: ['MongoDB', 'Node.js'],
            match_percentage: 88,
            posted_at: '2024-03-11T16:30:00Z',
          },
          {
            id: 'job-3',
            title: 'Figma design system components',
            required_skills: ['Figma', 'Prototyping'],
            match_percentage: 92,
            posted_at: '2024-03-10T14:15:00Z',
          },
        ];
        setJobPreviews(kevinJobPreviews);

        // Kevin's AI insight card (matching AI Pulse data)
        const kevinAIInsight = {
          id: 'insight-1',
          message: 'Your Figma skills are in high demand! Consider learning GraphQL to unlock 12 additional high-value backend tasks this quarter.',
          type: 'POSITIVE',
        };
        setAiInsightCard(kevinAIInsight);
      } catch (error) {
        console.error('Failed to load home page data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // Format due date
  const formatDueDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Handle add skill from AI insight
  const handleAddSkill = async () => {
    try {
      // Extract skill from AI insight message (this is a simplified approach)
      // In a real implementation, the skill would be provided in the pulse card data
      const response = await apiFetch('/employee/skills', {
        method: 'POST',
        body: JSON.stringify({
          skill_name: 'GraphQL', // This would come from the pulse card data
          proficiency: 'Intermediate'
        })
      });

      if (response.ok) {
        setShowAIInsight(false);
        // Could show a success toast here
      }
    } catch (error) {
      console.error('Failed to add skill:', error);
    }
  };

  const statCards = [
    { 
      label: 'Active Tasks', 
      value: profileData.active_tasks_count?.toString() || '—', 
      icon: Clock 
    },
    { 
      label: 'Completed This Week', 
      value: profileData.completed_this_week?.toString() || '—', 
      icon: CheckCircle 
    },
    { 
      label: 'Skill Match Avg', 
      value: profileData.avg_skill_match ? `${profileData.avg_skill_match}%` : '—', 
      icon: Target 
    },
    { 
      label: 'Capacity', 
      value: profileData.capacity_percentage ? `${profileData.capacity_percentage}%` : '—', 
      icon: BatteryCharging 
    },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-[#dc2626]';
      case 'high':
        return 'bg-[#d97706]';
      default:
        return 'bg-gray-400';
    }
  };

  const getMatchColor = (match: number) => {
    if (match >= 85) return 'text-[#16a34a]';
    if (match >= 60) return 'text-[#d97706]';
    return 'text-[#dc2626]';
  };

  return (
    <div className="max-w-[1400px]">
      {/* Page Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="text-[32px] font-[800] text-[#0a0a0a] mb-2" style={{ letterSpacing: '-1px' }}>
          {getGreeting()}, {user?.first_name || 'there'}.
        </h1>
        <p style={{ color: 'rgba(0,0,0,0.45)' }}>Here's your workday overview.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white border border-[#f0f0f0] rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] hover:border-[#d0d0d0] transition-card cursor-pointer animate-fade-scale"
              style={{ animationDelay: `${80 * index}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="text-xs font-[700] uppercase tracking-[1.5px]" style={{ color: 'rgba(0,0,0,0.45)' }}>
                  {stat.label}
                </div>
                <Icon weight="bold" size={20} style={{ color: 'rgba(0,0,0,0.3)' }} />
              </div>
              <div className="text-[36px] font-[800]" style={{ letterSpacing: '-1px' }}>
                {loading ? '—' : stat.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-[1.5fr_1fr] gap-8 mb-8">
        {/* Active Tasks */}
        <div className="animate-fade-scale stagger-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-[700] uppercase tracking-[1.5px]" style={{ color: 'rgba(0,0,0,0.45)' }}>
              Currently Working On
            </h2>
          </div>
          <div className="space-y-3">
            {activeTasks.length > 0 ? (
              activeTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white border border-[#f0f0f0] rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] hover:border-[#d0d0d0] transition-card cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                      <h3 className="font-[700] text-[#0a0a0a]">{task.title}</h3>
                    </div>
                    <div className="text-sm" style={{ color: 'rgba(0,0,0,0.45)' }}>
                      Due {formatDueDate(task.due_date)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    {task.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs px-2 py-1 bg-[#f5f5f5] text-[#0a0a0a] rounded-md font-[500]"
                      >
                        {skill}
                      </span>
                    ))}
                    <span className="text-xs ml-auto" style={{ color: 'rgba(0,0,0,0.45)' }}>
                      {task.estimated_hours} hrs est
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-[700]" style={{ color: 'rgba(0,0,0,0.45)' }}>
                          Progress
                        </span>
                        <span className="text-xs font-[700]">{task.progress_percentage}%</span>
                      </div>
                      <div className="w-full h-2 bg-[#f0f0f0] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0a0a0a] animate-grow-bar"
                          style={{ width: `${task.progress_percentage}%` }}
                        />
                      </div>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 transition-all px-4 py-2 border border-[#e0e0e0] rounded-lg text-sm font-[700] hover:bg-[#f5f5f5] hover:border-[#0a0a0a]">
                      Update →
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-[#f0f0f0] rounded-xl p-8 text-center">
                <p style={{ color: 'rgba(0,0,0,0.45)' }}>
                  No active tasks. Check the Job Board for new opportunities.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Job Board Preview */}
        <div className="animate-fade-scale stagger-150">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-[700] uppercase tracking-[1.5px]" style={{ color: 'rgba(0,0,0,0.45)' }}>
              New Tasks Matching Your Skills
            </h2>
          </div>
          <div className="space-y-3">
            {jobPreviews.length > 0 ? (
              jobPreviews.map((job) => (
                <div
                  key={job.id}
                  className="bg-white border border-[#f0f0f0] rounded-xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] hover:border-[#d0d0d0] transition-card cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-[700] text-[#0a0a0a]">{job.title}</h3>
                    <span className={`text-xl font-[800] ${getMatchColor(job.match_percentage)}`}>
                      {job.match_percentage}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    {job.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs px-2 py-1 bg-[#f5f5f5] text-[#0a0a0a] rounded-md font-[500]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs" style={{ color: 'rgba(0,0,0,0.45)' }}>
                      Posted {formatRelativeTime(job.posted_at)}
                    </span>
                    <button className="px-3 py-1.5 border border-[#0a0a0a] rounded-lg text-sm font-[700] hover:bg-[#0a0a0a] hover:text-white transition-button flex items-center gap-1">
                      Claim <ArrowRight weight="bold" size={14} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-[#f0f0f0] rounded-xl p-6 text-center">
                <p style={{ color: 'rgba(0,0,0,0.45)' }}>
                  No new tasks available at the moment.
                </p>
              </div>
            )}
            <button
              onClick={() => navigate('/dashboard/job-board')}
              className="w-full py-3 text-sm font-[700] text-[#0a0a0a] hover:text-[#1f1f1f] flex items-center justify-center gap-1 transition-all"
            >
              View All in Job Board <ArrowRight weight="bold" size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* AI Insight Card */}
      {showAIInsight && aiInsightCard && (
        <div className="bg-[#0a0a0a] rounded-xl p-6 text-white animate-fade-scale stagger-200">
          <div className="flex items-start gap-4">
            <Robot weight="bold" size={32} className="mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-[700] mb-2">SkillSync AI found something</h3>
              <p className="text-white/80 mb-4">
                {aiInsightCard.message}
              </p>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleAddSkill}
                  className="px-4 py-2 bg-white text-[#0a0a0a] rounded-lg font-[700] hover:bg-white/90 transition-button flex items-center gap-2"
                >
                  <Plus weight="bold" size={16} />
                  Add to Skills
                </button>
                <button
                  onClick={() => setShowAIInsight(false)}
                  className="px-4 py-2 border border-white/20 rounded-lg font-[700] hover:bg-white/10 transition-button flex items-center gap-2"
                >
                  <X weight="bold" size={16} />
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}