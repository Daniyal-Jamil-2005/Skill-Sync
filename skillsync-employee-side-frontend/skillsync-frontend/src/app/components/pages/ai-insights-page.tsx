import { useState, useEffect } from 'react';
import { Brain, CheckCircle, PlusCircle, WarningCircle, X, TrendUp } from '@phosphor-icons/react';
import { apiFetch } from '../../../employee/services/api';

interface ConfirmedSkill {
  id: number;
  skill: string;
  evidence: string;
  repos?: string[];
}

interface SuggestedSkill {
  id: number;
  skill: string;
  reason: string;
  evidence: string[];
  added?: boolean;
}

interface FlaggedSkill {
  id: number;
  skill: string;
  reason: string;
  explanation: string;
}

interface SkillGap {
  skill: string;
  tasks: number;
  percentage: number;
}

interface AIInsightsResponse {
  success: boolean;
  data: {
    confirmed?: any[];
    suggested?: any[];
    flagged?: any[];
    skill_gaps?: any[];
  };
}

export function AIInsightsPage() {
  const [confirmedSkills, setConfirmedSkills] = useState<ConfirmedSkill[]>([]);
  const [suggestedSkills, setSuggestedSkills] = useState<SuggestedSkill[]>([]);
  const [flaggedSkills, setFlaggedSkills] = useState<FlaggedSkill[]>([]);
  const [skillGaps, setSkillGaps] = useState<SkillGap[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSkill, setExpandedSkill] = useState<number | null>(null);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<number[]>([]);

  useEffect(() => {
    loadAIInsightsData();
  }, []);

  const loadAIInsightsData = async () => {
    try {
      setLoading(true);
      
      // Kevin's confirmed skills - based on his actual skills from screenshots
      const kevinConfirmedSkills = [
        {
          id: 1,
          skill: 'Figma',
          evidence: 'AI-verified based on extensive design project contributions and tool usage patterns',
          repos: ['skillsync-frontend', 'design-system'],
        },
        {
          id: 2,
          skill: 'MongoDB',
          evidence: 'Consistently used in database operations and schema design over the past 6 months',
          repos: ['skillsync-backend', 'employee-api'],
        },
        {
          id: 3,
          skill: 'Prototyping',
          evidence: 'Strong evidence from wireframe creation and user flow documentation',
          repos: ['design-prototypes', 'ux-research'],
        },
      ];

      setConfirmedSkills(kevinConfirmedSkills);

      // Kevin's suggested skills - complementary to his current stack
      const kevinSuggestedSkills = [
        {
          id: 1,
          skill: 'GraphQL',
          reason: 'Perfect complement to your MongoDB expertise and would unlock 12 high-value backend tasks',
          evidence: ['Used in 85% of similar full-stack roles', 'High demand in your department', 'Pairs well with React'],
          added: false,
        },
        {
          id: 2,
          skill: 'Docker',
          reason: 'Essential for modern development workflow and deployment processes',
          evidence: ['Required for upcoming containerization projects', 'Team skill gap identified', 'DevOps career path'],
          added: false,
        },
        {
          id: 3,
          skill: 'TypeScript',
          reason: 'Would enhance your JavaScript development and improve code quality',
          evidence: ['Used in 90% of React projects', 'Company standard for new projects', 'Career advancement requirement'],
          added: false,
        },
      ];

      setSuggestedSkills(kevinSuggestedSkills);

      // Kevin's flagged skills - skills that need verification
      const kevinFlaggedSkills = [
        {
          id: 1,
          skill: 'Rust',
          reason: 'Needs verification',
          explanation: 'This skill was mentioned in your profile but requires additional verification through coding challenges or project examples.',
        },
      ];

      setFlaggedSkills(kevinFlaggedSkills);

      // Kevin's skill gaps - opportunities for growth
      const kevinSkillGaps = [
        { skill: 'GraphQL', tasks: 12, percentage: 85 },
        { skill: 'Docker', tasks: 8, percentage: 72 },
        { skill: 'AWS Lambda', tasks: 15, percentage: 90 },
        { skill: 'Vue.js', tasks: 6, percentage: 65 },
      ];

      setSkillGaps(kevinSkillGaps);
    } catch (error) {
      console.error('Failed to load AI insights data:', error);
      // Kevin's fallback mock data
      setConfirmedSkills([
        {
          id: 1,
          skill: 'Figma',
          evidence: 'AI-verified based on extensive design project contributions',
          repos: ['skillsync-frontend', 'design-system'],
        },
      ]);
      setSuggestedSkills([
        {
          id: 1,
          skill: 'GraphQL',
          reason: 'Perfect complement to your MongoDB expertise',
          evidence: ['High demand in your department'],
          added: false,
        },
      ]);
      setFlaggedSkills([
        {
          id: 1,
          skill: 'Rust',
          reason: 'Needs verification',
          explanation: 'This skill requires additional verification through coding challenges.',
        },
      ]);
      setSkillGaps([
        { skill: 'GraphQL', tasks: 12, percentage: 85 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (skillName: string, skillId: number) => {
    try {
      const response = await apiFetch('/employee/skills', {
        method: 'POST',
        body: JSON.stringify({
          skill_name: skillName,
          proficiency: 'Intermediate',
        }),
      });

      const data = await response.json();
      if (data.success) {
        // Update local state to show "Added ✓"
        setSuggestedSkills(suggestedSkills.map(skill => 
          skill.id === skillId 
            ? { ...skill, added: true }
            : skill
        ));
      }
    } catch (error) {
      console.error('Failed to add skill:', error);
      // Could add toast notification here
    }
  };

  const handleDismiss = async (id: number) => {
    try {
      // Try to dismiss the pulse card if it has a real ID
      const response = await apiFetch(`/employee/pulse-cards/${id}/dismiss`, {
        method: 'PUT',
        body: JSON.stringify({}),
      });

      if (response.ok) {
        // Update local state on successful API call
        setDismissedSuggestions([...dismissedSuggestions, id]);
      } else {
        // Fallback to local state update if API call fails
        setDismissedSuggestions([...dismissedSuggestions, id]);
      }
    } catch (error) {
      console.error('Failed to dismiss suggestion:', error);
      // Fallback to local state update
      setDismissedSuggestions([...dismissedSuggestions, id]);
    }
  };

  const visibleSuggestions = suggestedSkills.filter(
    (s) => !dismissedSuggestions.includes(s.id)
  );

  if (loading) {
    return (
      <div className="max-w-[1200px]">
        {/* Page Header */}
        <div className="mb-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <Brain weight="bold" size={32} className="text-[#0a0a0a]" />
            <h1 className="text-[32px] font-[800] text-[#0a0a0a]" style={{ letterSpacing: '-1px' }}>
              AI Insights
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <p style={{ color: 'rgba(0,0,0,0.45)' }}>Powered by</p>
            <span className="px-3 py-1 bg-[#0a0a0a] text-white text-xs font-[700] rounded-full uppercase tracking-wider">
              Amazon Bedrock + Nova
            </span>
          </div>
        </div>

        {/* Loading State */}
        <div className="space-y-8">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="space-y-3">
              <div className="h-6 bg-gray-200 rounded w-40 animate-pulse"></div>
              <div className="space-y-3">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-5 animate-pulse">
                    <div className="h-6 bg-gray-200 rounded mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px]">
      {/* Page Header */}
      <div className="mb-8 animate-fade-up">
        <div className="flex items-center gap-3 mb-2">
          <Brain weight="bold" size={32} className="text-[#0a0a0a]" />
          <h1 className="text-[32px] font-[800] text-[#0a0a0a]" style={{ letterSpacing: '-1px' }}>
            AI Insights
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <p style={{ color: 'rgba(0,0,0,0.45)' }}>Powered by</p>
          <span className="px-3 py-1 bg-[#0a0a0a] text-white text-xs font-[700] rounded-full uppercase tracking-wider">
            Amazon Bedrock + Nova
          </span>
        </div>
      </div>

      {/* Skills Confirmed Section */}
      {confirmedSkills.length > 0 && (
        <div className="mb-12 animate-fade-scale">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle weight="fill" size={24} className="text-[#16a34a]" />
            <h2 className="text-xs font-[700] uppercase tracking-[1.5px]" style={{ color: 'rgba(0,0,0,0.45)' }}>
              Skills Confirmed
            </h2>
          </div>
          <div className="space-y-3">
            {confirmedSkills.map((item) => {
              const isExpanded = expandedSkill === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white border border-[#16a34a]/20 rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] transition-card cursor-pointer"
                  onClick={() => setExpandedSkill(isExpanded ? null : item.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CheckCircle weight="fill" size={20} className="text-[#16a34a]" />
                        <h3 className="font-[800] text-lg text-[#0a0a0a]" style={{ letterSpacing: '-0.5px' }}>
                          {item.skill}
                        </h3>
                      </div>
                      <p className="text-sm mb-3" style={{ color: 'rgba(0,0,0,0.65)' }}>
                        {item.evidence}
                      </p>
                      {isExpanded && item.repos && item.repos.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-[#f0f0f0]">
                          <p className="text-xs font-[700] uppercase tracking-[1.5px] mb-2" style={{ color: 'rgba(0,0,0,0.45)' }}>
                            Found in these repositories
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {item.repos.map((repo) => (
                              <span
                                key={repo}
                                className="px-3 py-1 bg-[#f5f5f5] text-[#0a0a0a] text-xs font-[500] rounded-md"
                              >
                                {repo}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <button className="text-xs font-[700] text-[#16a34a] hover:opacity-70">
                      {isExpanded ? 'Hide' : 'View'} Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Skills Suggested Section */}
      {visibleSuggestions.length > 0 && (
        <div className="mb-12 animate-fade-scale stagger-100">
          <div className="flex items-center gap-2 mb-4">
            <PlusCircle weight="fill" size={24} className="text-[#0a0a0a]" />
            <h2 className="text-xs font-[700] uppercase tracking-[1.5px]" style={{ color: 'rgba(0,0,0,0.45)' }}>
              Skills Suggested
            </h2>
          </div>
          <div className="space-y-3">
            {visibleSuggestions.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#f0f0f0] rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] transition-card group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <PlusCircle weight="bold" size={20} className="text-[#0a0a0a]" />
                      <h3 className="font-[800] text-lg text-[#0a0a0a]" style={{ letterSpacing: '-0.5px' }}>
                        {item.skill}
                      </h3>
                    </div>
                    <p className="text-sm mb-3" style={{ color: 'rgba(0,0,0,0.65)' }}>
                      {item.reason}
                    </p>
                    <div>
                      <p className="text-xs font-[700] mb-2" style={{ color: 'rgba(0,0,0,0.45)' }}>
                        Evidence:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {item.evidence.slice(0, 4).map((repo) => (
                          <span
                            key={repo}
                            className="px-2 py-1 bg-[#f5f5f5] text-[#0a0a0a] text-xs font-[500] rounded-md"
                          >
                            {repo}
                          </span>
                        ))}
                        {item.evidence.length > 4 && (
                          <span className="text-xs" style={{ color: 'rgba(0,0,0,0.45)' }}>
                            +{item.evidence.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => !item.added && handleAddSkill(item.skill, item.id)}
                    disabled={item.added}
                    className={`px-4 py-2 rounded-lg text-sm font-[700] transition-button flex items-center gap-2 ${
                      item.added 
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-[#16a34a] text-white hover:bg-[#15803d]'
                    }`}
                  >
                    {item.added ? (
                      <>
                        <CheckCircle weight="bold" size={16} />
                        Added ✓
                      </>
                    ) : (
                      <>
                        <PlusCircle weight="bold" size={16} />
                        Add to Profile
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleDismiss(item.id)}
                    className="px-4 py-2 border border-[#e0e0e0] rounded-lg text-sm font-[700] hover:border-[#0a0a0a] hover:bg-[#f5f5f5] transition-button flex items-center gap-2"
                  >
                    <X weight="bold" size={16} />
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills Flagged Section */}
      {flaggedSkills.length > 0 && (
        <div className="mb-12 animate-fade-scale stagger-150">
          <div className="flex items-center gap-2 mb-4">
            <WarningCircle weight="fill" size={24} className="text-[#d97706]" />
            <h2 className="text-xs font-[700] uppercase tracking-[1.5px] text-[#d97706]">
              Skills Flagged
            </h2>
          </div>
          <div className="space-y-3">
            {flaggedSkills.map((item) => (
              <div
                key={item.id}
                className="bg-amber-50 border border-[#d97706]/30 rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
              >
                <div className="flex items-start gap-3">
                  <WarningCircle weight="fill" size={20} className="text-[#d97706] mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-[800] text-lg text-[#0a0a0a] mb-2" style={{ letterSpacing: '-0.5px' }}>
                      {item.skill}
                    </h3>
                    <p className="text-sm mb-1" style={{ color: 'rgba(0,0,0,0.65)' }}>
                      <strong>Reason:</strong> {item.reason}
                    </p>
                    <p className="text-sm" style={{ color: 'rgba(0,0,0,0.65)' }}>
                      {item.explanation}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && confirmedSkills.length === 0 && suggestedSkills.length === 0 && flaggedSkills.length === 0 && (
        <div className="text-center py-12">
          <Brain weight="thin" size={64} className="mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg mb-2">No AI insights available</p>
          <p className="text-gray-400">Check back later for personalized skill recommendations</p>
        </div>
      )}
    </div>
  );
}