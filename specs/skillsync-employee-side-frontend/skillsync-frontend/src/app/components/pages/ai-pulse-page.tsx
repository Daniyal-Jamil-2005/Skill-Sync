import { useState, useEffect } from 'react';
import {
  Heartbeat,
  CheckCircle,
  WarningCircle,
  TrendUp,
  Clock,
  Target,
  X,
  Certificate,
  Lightning,
  ChartBar,
  Bell,
} from '@phosphor-icons/react';
import { apiFetch } from '../../../employee/services/api';

interface PulseCard {
  id: number;
  type: string;
  priority: string;
  icon: any;
  timestamp: string;
  message: string;
  actionLabel: string;
  secondaryLabel?: string;
  data?: {
    type: string;
    value: number;
    label: string;
    skill?: string;
  };
}

interface ProfileData {
  capacity_percentage?: number;
  on_time_rate?: number;
  reward_points?: number;
}

interface SkillGap {
  skill: string;
  tasks: number;
  percentage: number;
  checked: boolean;
}

interface CareerMilestone {
  title: string;
  completed: boolean;
  current?: boolean;
}

export function AIPulsePage() {
  const [pulseCards, setPulseCards] = useState<PulseCard[]>([]);
  const [profileData, setProfileData] = useState<ProfileData>({});
  const [skillGaps, setSkillGaps] = useState<SkillGap[]>([]);
  const [careerMilestones, setCareerMilestones] = useState<CareerMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [dismissedCards, setDismissedCards] = useState<number[]>([]);

  useEffect(() => {
    loadAIPulseData();
  }, []);

  const loadAIPulseData = async () => {
    try {
      setLoading(true);

      // Kevin Zepp's mock pulse cards
      const kevinPulseCards = [
        {
          id: 1,
          type: 'POSITIVE',
          priority: 'positive',
          icon: TrendUp,
          timestamp: '2 hours ago',
          message: 'Your Figma skills are in high demand! 8 new design tasks available that match your expertise.',
          actionLabel: 'View Tasks',
          data: {
            type: 'skill_demand',
            value: 85,
            label: 'Figma Demand',
            skill: 'Figma',
          },
        },
        {
          id: 2,
          type: 'WARNING',
          priority: 'warning',
          icon: Clock,
          timestamp: '4 hours ago',
          message: 'Consider learning GraphQL to unlock 12 additional high-value backend tasks this quarter.',
          actionLabel: 'Start Learning',
          data: {
            type: 'skill_opportunity',
            value: 75,
            label: 'GraphQL Opportunity',
            skill: 'GraphQL',
          },
        },
        {
          id: 3,
          type: 'INFO',
          priority: 'info',
          icon: Target,
          timestamp: '1 day ago',
          message: 'Your MongoDB proficiency has improved! You\'re now eligible for senior database tasks.',
          actionLabel: 'View Details',
        },
        {
          id: 4,
          type: 'URGENT',
          priority: 'urgent',
          icon: WarningCircle,
          timestamp: '2 days ago',
          message: 'Rust skills verification needed - complete the coding challenge to unlock premium projects.',
          actionLabel: 'Take Challenge',
          secondaryLabel: 'Skip for Now',
        },
      ];

      setPulseCards(kevinPulseCards);

      // Kevin's mock profile data
      const kevinProfileData = {
        capacity_percentage: 70,
        on_time_rate: 87,
        reward_points: 3450,
      };

      setProfileData(kevinProfileData);

      // Kevin's mock skill gaps - skills he should learn for career advancement
      const kevinSkillGaps = [
        { skill: 'GraphQL', tasks: 12, percentage: 85, checked: false },
        { skill: 'Docker', tasks: 8, percentage: 72, checked: false },
        { skill: 'AWS Lambda', tasks: 15, percentage: 90, checked: true }, // Kevin already knows some AWS
      ];

      setSkillGaps(kevinSkillGaps);

      // Kevin's mock career milestones - UX Designer to Senior Full-Stack Developer path
      const kevinCareerMilestones = [
        { title: 'Master Design Tools', completed: true },
        { title: 'Learn Backend Development', completed: true },
        { title: 'Database Proficiency', current: true, completed: false },
        { title: 'Senior Full-Stack Developer', completed: false },
      ];

      setCareerMilestones(kevinCareerMilestones);

    } catch (error) {
      console.error('Failed to load AI pulse data:', error);
      // Kevin's fallback mock data
      setPulseCards([
        {
          id: 1,
          type: 'POSITIVE',
          priority: 'positive',
          icon: TrendUp,
          timestamp: '2 hours ago',
          message: 'Your Figma skills are in high demand! 8 new design tasks available.',
          actionLabel: 'View Tasks',
        },
      ]);
      setProfileData({ capacity_percentage: 70, on_time_rate: 87, reward_points: 3450 });
      setSkillGaps([{ skill: 'GraphQL', tasks: 12, percentage: 85, checked: false }]);
      setCareerMilestones([{ title: 'Database Proficiency', current: true, completed: false }]);
    } finally {
      setLoading(false);
    }
  };

  const mapPriority = (type: string): string => {
    switch (type?.toUpperCase()) {
      case 'URGENT': return 'urgent';
      case 'WARNING': return 'warning';
      case 'POSITIVE': return 'positive';
      default: return 'info';
    }
  };

  const getIconForType = (type: string) => {
    switch (type?.toUpperCase()) {
      case 'URGENT': return WarningCircle;
      case 'WARNING': return Clock;
      case 'POSITIVE': return TrendUp;
      default: return Target;
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    if (!timestamp) return 'Just now';
    
    const now = new Date();
    const cardTime = new Date(timestamp);
    const diffMs = now.getTime() - cardTime.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const filteredCards = pulseCards.filter((card) => {
    if (dismissedCards.includes(card.id)) return false;
    if (activeFilter === 'ALL') return true;
    return card.type === activeFilter;
  });

  const getStatusColor = () => {
    const urgentCount = pulseCards.filter((c) => c.type === 'URGENT' && !dismissedCards.includes(c.id)).length;
    const warningCount = pulseCards.filter((c) => c.type === 'WARNING' && !dismissedCards.includes(c.id)).length;

    if (urgentCount > 0) return '#dc2626'; // red
    if (warningCount > 0) return '#d97706'; // amber
    return '#16a34a'; // green
  };

  const getStatusDot = () => {
    const color = getStatusColor();
    return (
      <div className="flex items-center justify-center">
        <div
          className="w-3 h-3 rounded-full animate-pulse-slow"
          style={{ backgroundColor: color }}
        />
      </div>
    );
  };

  const getPriorityStyles = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return {
          borderColor: '#dc2626',
          shadow: 'box-shadow: -3px 0 12px rgba(220, 38, 38, 0.2);',
        };
      case 'warning':
        return {
          borderColor: '#d97706',
          shadow: '',
        };
      case 'positive':
        return {
          borderColor: '#0a0a0a',
          shadow: '',
        };
      case 'info':
        return {
          borderColor: '#e5e5e5',
          shadow: '',
        };
      default:
        return {
          borderColor: '#e5e5e5',
          shadow: '',
        };
    }
  };

  const handleDismiss = async (id: number) => {
    try {
      // Call API to dismiss the card (fire-and-forget)
      apiFetch(`/employee/pulse-cards/${id}/dismiss`, {
        method: 'PUT',
      }).catch(error => console.error('Failed to dismiss card:', error));
      
      // Update local state immediately
      setDismissedCards([...dismissedCards, id]);
    } catch (error) {
      console.error('Failed to dismiss card:', error);
    }
  };

  const filters = ['ALL', 'URGENT', 'WARNING', 'POSITIVE', 'INFO'];

  // Get AI summary for Kevin
  const getAISummary = (): string => {
    return 'Kevin, your design skills are exceptional! Consider expanding into GraphQL and Docker to become a full-stack powerhouse. Your MongoDB progress shows great potential for senior-level database work.';
  };

  return (
    <div className="max-w-[1400px]">
      {/* Page Header */}
      <div className="mb-8 animate-fade-up">
        <div className="flex items-center gap-3 mb-2">
          <Heartbeat weight="bold" size={32} className="text-[#0a0a0a]" />
          <h1 className="text-[32px] font-[800] text-[#0a0a0a]" style={{ letterSpacing: '-1px' }}>
            AI Pulse
          </h1>
        </div>
        <p style={{ color: 'rgba(0,0,0,0.45)' }}>Real-time intelligence and recommendations</p>
      </div>

      {/* Zone 1 - Status Card */}
      <div
        className="bg-[#0a0a0a] text-white rounded-xl p-6 mb-8 shadow-[0_2px_8px_rgba(0,0,0,0.12)] animate-fade-scale relative"
      >
        {/* Status Dot */}
        <div className="absolute top-6 right-6">{getStatusDot()}</div>

        <div className="grid grid-cols-3 gap-8 mb-6">
          {/* Capacity */}
          <div>
            <div className="text-[11px] font-[700] uppercase tracking-[1.5px] text-white/60 mb-2">
              Current Capacity
            </div>
            <div className="text-[28px] font-[800] mb-3" style={{ letterSpacing: '-1px' }}>
              {loading ? '—' : `${profileData.capacity_percentage || 0}%`}
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white/90 animate-grow-bar" 
                style={{ width: `${profileData.capacity_percentage || 0}%` }} 
              />
            </div>
          </div>

          {/* On-Time Rate */}
          <div>
            <div className="text-[11px] font-[700] uppercase tracking-[1.5px] text-white/60 mb-2">
              On-Time Rate
            </div>
            <div className="text-[28px] font-[800]" style={{ letterSpacing: '-1px' }}>
              {loading ? '—' : `${profileData.on_time_rate || 0}%`}
            </div>
            <div className="text-[12px] text-white/60 mt-1">
              {loading ? 'Loading...' : 'Performance tracking'}
            </div>
          </div>

          {/* Points */}
          <div>
            <div className="text-[11px] font-[700] uppercase tracking-[1.5px] text-white/60 mb-2">
              Reward Points
            </div>
            <div className="text-[28px] font-[800]" style={{ letterSpacing: '-1px' }}>
              {loading ? '—' : (profileData.reward_points || 0).toLocaleString()}
            </div>
            <div className="text-[12px] text-white/60 mt-1">Total earned</div>
          </div>
        </div>

        {/* AI Assessment */}
        <div className="pt-4 border-t border-white/10">
          <div className="flex items-start gap-3">
            <Lightning weight="fill" size={20} className="text-white/80 mt-0.5 flex-shrink-0" />
            <p className="text-[14px] font-[500] text-white/90 leading-relaxed">
              {loading ? 'Loading AI insights...' : getAISummary()}
            </p>
          </div>
        </div>
      </div>

      {/* Zone 2 - Filter Pills + Pulse Cards */}
      <div className="mb-8">
        {/* Filter Pills */}
        <div className="flex items-center gap-2 mb-6 animate-fade-scale" style={{ animationDelay: '80ms' }}>
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-full text-[11px] font-[700] uppercase tracking-[1.5px] transition-all ${
                activeFilter === filter
                  ? 'bg-[#0a0a0a] text-white'
                  : 'bg-white border border-[#e0e0e0] text-[rgba(0,0,0,0.45)] hover:border-[#0a0a0a]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Pulse Cards Feed */}
        <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] animate-pulse"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-6 bg-gray-200 rounded w-8"></div>
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded w-24"></div>
                </div>
              ))}
            </div>
          ) : filteredCards.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg mb-2">No pulse cards available</p>
              <p className="text-gray-400">Check back later for AI insights and recommendations</p>
            </div>
          ) : (
            filteredCards.map((card, index) => {
            const Icon = card.icon;
            const styles = getPriorityStyles(card.priority);

            return (
              <div
                key={card.id}
                className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] transition-all animate-slide-in-right relative group"
                style={{
                  borderLeft: `3px solid ${styles.borderColor}`,
                  animationDelay: `${index * 80}ms`,
                  ...(card.priority === 'urgent' && { boxShadow: '-3px 0 12px rgba(220, 38, 38, 0.2)' }),
                }}
              >
                {/* Dismiss Button */}
                <button
                  onClick={() => handleDismiss(card.id)}
                  className="absolute top-3 right-3 p-1 rounded-full hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <X weight="bold" size={16} className="text-[rgba(0,0,0,0.45)]" />
                </button>

                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Icon weight="bold" size={24} style={{ color: styles.borderColor }} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-[700] uppercase tracking-[1.5px] px-2 py-1 rounded"
                      style={{
                        color: styles.borderColor,
                        backgroundColor: `${styles.borderColor}15`,
                      }}
                    >
                      {card.type}
                    </span>
                    <span className="text-[11px] font-[600] text-[rgba(0,0,0,0.45)]">{card.timestamp}</span>
                  </div>
                </div>

                {/* Message */}
                <p className="text-[14px] font-[500] text-[#0a0a0a] mb-4 leading-relaxed">{card.message}</p>

                {/* Optional Data Visualization */}
                {card.data && (
                  <div className="bg-[#f8f8f8] rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-[700] uppercase tracking-[1.5px] text-[rgba(0,0,0,0.45)]">
                        {card.data.label}
                      </span>
                      <span className="text-[14px] font-[800]">{card.data.value}%</span>
                    </div>
                    <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0a0a0a] transition-all"
                        style={{ width: `${card.data.value}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                  <button className="px-4 py-2 bg-[#0a0a0a] text-white rounded-lg text-[12px] font-[700] hover:bg-[#1f1f1f] transition-button">
                    {card.actionLabel}
                  </button>
                  {card.secondaryLabel && (
                    <button className="px-4 py-2 border border-[#e0e0e0] rounded-lg text-[12px] font-[700] hover:border-[#0a0a0a] hover:bg-[#f5f5f5] transition-button">
                      {card.secondaryLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })
          )}
        </div>
      </div>

      {/* Zone 3 - Career Path Card */}
      <div
        className="bg-white border border-[#0a0a0a] rounded-xl p-8 shadow-[0_2px_8px_rgba(0,0,0,0.06)] animate-fade-scale"
        style={{ animationDelay: '160ms' }}
      >
        <div className="flex items-center gap-2 mb-6">
          <Target weight="bold" size={24} className="text-[#0a0a0a]" />
          <h2 className="text-[18px] font-[800] text-[#0a0a0a]" style={{ letterSpacing: '-0.5px' }}>
            Career Path Progress
          </h2>
        </div>

        {/* Progress Line with Milestones */}
        <div className="mb-8 relative">
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-[#e5e5e5]" />
          <div
            className="absolute top-5 left-0 h-0.5 bg-[#0a0a0a] transition-all duration-500"
            style={{ width: '50%' }}
          />

          <div className="relative flex items-center justify-between">
            {careerMilestones.map((milestone, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center mb-3 transition-all ${
                    milestone.completed
                      ? 'bg-[#0a0a0a] border-[#0a0a0a]'
                      : milestone.current
                      ? 'bg-[#0a0a0a] border-[#0a0a0a]'
                      : 'bg-white border-[#e5e5e5]'
                  }`}
                >
                  {milestone.completed || milestone.current ? (
                    <CheckCircle weight="fill" size={20} className="text-white" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-[#e5e5e5]" />
                  )}
                </div>
                <span
                  className={`text-[12px] font-[700] text-center max-w-[100px] ${
                    milestone.completed || milestone.current ? 'text-[#0a0a0a]' : 'text-[rgba(0,0,0,0.45)]'
                  }`}
                >
                  {milestone.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Checklist */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Certificate weight="bold" size={20} className="text-[#0a0a0a]" />
            <h3 className="text-[14px] font-[800] text-[#0a0a0a]">Skills to Reach Senior Developer</h3>
          </div>

          <div className="space-y-3">
            {skillGaps.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                {loading ? 'Loading skill gaps...' : 'No skill gaps identified'}
              </div>
            ) : (
              skillGaps.map((gap) => (
              <div key={gap.skill} className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 ${
                    gap.checked
                      ? 'bg-[#16a34a]'
                      : 'border-2 border-[#dc2626]'
                  }`}
                >
                  {gap.checked ? (
                    <CheckCircle weight="fill" size={14} className="text-white" />
                  ) : (
                    <X weight="bold" size={14} className="text-[#dc2626]" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-[700] text-[14px] ${gap.checked ? 'text-[#16a34a]' : 'text-[#0a0a0a]'}`}>
                      {gap.skill}
                    </span>
                    <span className="text-[12px] font-[600] text-[rgba(0,0,0,0.45)]">
                      +{gap.tasks} tasks
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#f0f0f0] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${gap.checked ? 'bg-[#16a34a]' : 'bg-[#0a0a0a]'}`}
                      style={{ width: `${gap.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
              ))
            )}
          </div>
        </div>

        {/* CTA Button */}
        <button className="w-full py-3 bg-[#0a0a0a] text-white rounded-lg font-[700] hover:bg-[#1f1f1f] transition-button flex items-center justify-center gap-2">
          <ChartBar weight="bold" size={18} />
          View Recommended Learning Path
        </button>
      </div>
    </div>
  );
}