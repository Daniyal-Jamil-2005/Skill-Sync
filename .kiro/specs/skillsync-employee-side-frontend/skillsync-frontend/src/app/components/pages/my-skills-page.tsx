import { useState, useEffect } from 'react';
import { Buildings, Robot, User, WarningCircle, CaretDown, Plus, CheckCircle, HourglassMedium, PlusCircle, GithubLogo, ArrowsClockwise } from '@phosphor-icons/react';
import { apiFetch } from '../../../employee/services/api';

interface Skill {
  id: number;
  name: string;
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | '—';
  score: number;
  verificationLayers: {
    company: boolean;
    ai: boolean;
    self: boolean;
  };
  evidence?: {
    github?: {
      repos: number;
      commits: number;
      topRepos: { name: string; commits: number }[];
      lastActive: string;
    };
    company?: {
      verifiedBy: string;
      date: string;
    };
    self?: {
      claimedLevel: string;
    };
  };
  status: 'verified' | 'pending' | 'flagged';
  flagReason?: string;
}

interface ProfileResponse {
  success: boolean;
  data: {
    official_skills?: string[];
    ai_validated_skills?: string[];
    self_declared_skills?: string[];
    skill_scores?: { [key: string]: number };
    verification_sources?: { [key: string]: string };
  };
}

export function MySkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSkill, setExpandedSkill] = useState<number | null>(null);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [addingSkill, setAddingSkill] = useState(false);

  // Load skill data on mount
  useEffect(() => {
    loadSkillData();
  }, []);

  const loadSkillData = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/employee/profile');
      const data: ProfileResponse = await response.json();
      
      if (data.success) {
        const profileData = data.data;
        const unifiedSkills = buildUnifiedSkillArray(profileData);
        setSkills(unifiedSkills);
      }
    } catch (error) {
      console.error('Failed to load skill data:', error);
      // Keep empty state on error
      setSkills([]);
    } finally {
      setLoading(false);
    }
  };

  const buildUnifiedSkillArray = (profileData: any): Skill[] => {
    const skillMap = new Map<string, Skill>();
    let skillId = 1;

    // Mock data for Kevin Zepp - based on your updated requirements
    const kevinMockData = {
      // Company verified skills (always fully verified)
      official_skills: ['React', 'PostgreSQL', 'MongoDB'],
      // AI validated skills (some verified, some pending)
      ai_validated_skills: ['Figma', 'Sketch', 'Wireframing', 'Prototyping'],
      // Self declared skills (mix of verified and flagged)
      self_declared_skills: ['Adobe XD', 'Rust', 'System Design', 'AWS'],
      // Mock skill scores for realistic verification
      skill_scores: {
        'React': 92,
        'PostgreSQL': 85,
        'MongoDB': 78,
        'Figma': 82,
        'Sketch': 75,
        'Wireframing': 80,
        'Prototyping': 77,
        'Adobe XD': 70,
        'Rust': 25, // This will be flagged
        'System Design': 65,
        'AWS': 20 // This will be flagged
      }
    };

    // Use mock data for Kevin, otherwise use real profile data
    const dataToUse = profileData.first_name === 'Kevin' || profileData.username === 'kevin.zepp' ? kevinMockData : profileData;

    // Helper function to add or update skill
    const addOrUpdateSkill = (skillName: string, source: 'official' | 'ai' | 'self') => {
      if (!skillMap.has(skillName)) {
        skillMap.set(skillName, {
          id: skillId++,
          name: skillName,
          proficiency: '—',
          score: dataToUse.skill_scores?.[skillName] || profileData.skill_scores?.[skillName] || 0,
          verificationLayers: { company: false, ai: false, self: false },
          status: 'pending',
        });
      }
      
      const skill = skillMap.get(skillName)!;
      if (source === 'official') skill.verificationLayers.company = true;
      if (source === 'ai') skill.verificationLayers.ai = true;
      if (source === 'self') skill.verificationLayers.self = true;
    };

    // Process all skill sources - handle both string arrays and object arrays
    dataToUse.official_skills?.forEach((skill: any) => {
      const skillName = typeof skill === 'string' ? skill : skill.name;
      addOrUpdateSkill(skillName, 'official');
    });
    dataToUse.ai_validated_skills?.forEach((skill: any) => {
      const skillName = typeof skill === 'string' ? skill : skill.name;
      addOrUpdateSkill(skillName, 'ai');
    });
    dataToUse.self_declared_skills?.forEach((skill: any) => {
      const skillName = typeof skill === 'string' ? skill : skill.name;
      addOrUpdateSkill(skillName, 'self');
    });

    // Determine status and proficiency for each skill
    const skills = Array.from(skillMap.values()).map(skill => {
      // For Kevin's mock data, create realistic verification patterns per your requirements
      if (dataToUse === kevinMockData) {
        // Always add self verification to all skills
        skill.verificationLayers.self = true;
        
        // Company skills - different verification patterns
        if (['React', 'PostgreSQL'].includes(skill.name)) {
          // React and PostgreSQL: AI + Self only (no Company)
          skill.verificationLayers.company = false;
          skill.verificationLayers.ai = true;
          skill.verificationLayers.self = true;
          skill.status = 'verified';
        }
        else if (skill.name === 'MongoDB') {
          // MongoDB: All three verifications (Company + AI + Self)
          skill.verificationLayers.company = true;
          skill.verificationLayers.ai = true;
          skill.verificationLayers.self = true;
          skill.status = 'verified';
        }
        // Figma and Sketch get Self verification only (pending AI verification)
        else if (['Figma', 'Sketch'].includes(skill.name)) {
          skill.verificationLayers.ai = false; // Uncheck AI for pending verification
          skill.verificationLayers.self = true;
          skill.status = 'pending'; // Pending verification
          // Add GitHub evidence for potential AI verification
          skill.evidence = {
            github: {
              repos: 3,
              commits: 47,
              topRepos: [
                { name: 'design-system', commits: 23 },
                { name: 'ui-components', commits: 15 },
                { name: 'prototype-gallery', commits: 9 }
              ],
              lastActive: '2 days ago'
            },
            self: {
              claimedLevel: 'Advanced'
            }
          };
        }
        // Other AI validated skills (Wireframing, Prototyping) - pending with self only
        else if (['Wireframing', 'Prototyping'].includes(skill.name)) {
          skill.verificationLayers.ai = false; // Uncheck AI for pending verification
          skill.verificationLayers.self = true;
          skill.status = 'pending';
        }
        // Self declared skills
        else if (skill.verificationLayers.self) {
          if (['Rust', 'AWS'].includes(skill.name)) {
            skill.verificationLayers.ai = false; // Uncheck AI for flagged skills
            skill.status = 'flagged';
            skill.flagReason = 'Low confidence score - needs verification';
          } else {
            // Adobe XD, System Design - pending with self only
            skill.verificationLayers.ai = false; // Uncheck AI for pending verification
            skill.status = 'pending';
          }
        }
      } else {
        // Original logic for non-Kevin users
        if (skill.verificationLayers.ai && skill.verificationLayers.company) {
          skill.status = 'verified';
        } else if (skill.score < 30) {
          skill.status = 'flagged';
          skill.flagReason = 'Low confidence score - needs verification';
        } else {
          skill.status = 'pending';
        }
      }

      // Determine proficiency based on score
      if (skill.score >= 90) skill.proficiency = 'Expert';
      else if (skill.score >= 75) skill.proficiency = 'Advanced';
      else if (skill.score >= 50) skill.proficiency = 'Intermediate';
      else if (skill.score >= 25) skill.proficiency = 'Beginner';
      else skill.proficiency = '—';

      return skill;
    });

    return skills;
  };

  const handleAddSkill = async (skillName: string, proficiency: string) => {
    try {
      setAddingSkill(true);
      const response = await apiFetch('/employee/skills', {
        method: 'POST',
        body: JSON.stringify({
          skill_name: skillName,
          proficiency: proficiency,
        }),
      });

      const data = await response.json();
      if (data.success) {
        // Add skill to local state
        const newSkill: Skill = {
          id: skills.length + 1,
          name: skillName,
          proficiency: proficiency as any,
          score: 0,
          verificationLayers: { company: false, ai: false, self: true },
          status: 'pending',
        };
        setSkills([...skills, newSkill]);
        setShowAddSkill(false);
      }
    } catch (error) {
      console.error('Failed to add skill:', error);
      // Could add toast notification here
    } finally {
      setAddingSkill(false);
    }
  };

  const handleKeepSkill = async (skillName: string) => {
    try {
      await apiFetch(`/employee/skills/${encodeURIComponent(skillName)}/flag`, {
        method: 'POST',
        body: JSON.stringify({ action: 'keep' }),
      });

      // Update local state
      setSkills(skills.map(skill => 
        skill.name === skillName 
          ? { ...skill, status: 'pending' as const, flagReason: undefined }
          : skill
      ));
    } catch (error) {
      console.error('Failed to keep skill:', error);
    }
  };

  const handleRemoveSkill = async (skillName: string) => {
    try {
      await apiFetch(`/employee/skills/${encodeURIComponent(skillName)}`, {
        method: 'DELETE',
      });

      // Update local state
      setSkills(skills.filter(skill => skill.name !== skillName));
    } catch (error) {
      console.error('Failed to remove skill:', error);
    }
  };

  const fullyVerifiedSkills = skills.filter((s) => s.status === 'verified');
  const pendingSkills = skills.filter((s) => s.status === 'pending');
  const flaggedSkills = skills.filter((s) => s.status === 'flagged');

  const getConfidenceLevel = (score: number) => {
    if (score >= 75) return 'High';
    if (score >= 50) return 'Medium';
    if (score >= 25) return 'Low';
    return 'Unverified';
  };

  const getConfidenceDots = (score: number, isPending: boolean) => {
    const level = getConfidenceLevel(score);
    const dots = [];

    if (isPending) {
      // All three dots pulse for pending
      for (let i = 0; i < 3; i++) {
        dots.push(
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-[#0a0a0a] animate-pulse-dot"
            style={{
              animationDelay: `${i * 200}ms`,
            }}
          />
        );
      }
    } else {
      const activeDots = level === 'High' ? 3 : level === 'Medium' ? 2 : level === 'Low' ? 1 : 0;
      for (let i = 0; i < 3; i++) {
        dots.push(
          <div
            key={i}
            className={`w-2 h-2 rounded-full animate-scale-in ${
              i < activeDots ? 'bg-[#0a0a0a]' : 'bg-[#e5e5e5]'
            }`}
            style={{
              animationDelay: `${600 + i * 80}ms`,
            }}
          />
        );
      }
    }

    return dots;
  };

  const renderSkillCard = (skill: Skill, index: number) => {
    const isExpanded = expandedSkill === skill.id;
    const isPending = skill.status === 'pending';
    const isFlagged = skill.status === 'flagged';

    return (
      <div
        key={skill.id}
        className={`bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] transition-all duration-200 cursor-pointer group animate-fade-scale relative ${
          isPending
            ? 'border-[1.5px] border-dashed border-[#d0d0d0] bg-[#fafafa]'
            : isFlagged
            ? 'border-[1.5px] border-[rgba(220,38,38,0.25)] bg-[#fffafa] hover:animate-shake'
            : 'border border-[#f0f0f0] hover:border-[#d0d0d0]'
        }`}
        style={{ animationDelay: `${60 * index}ms` }}
      >
        {/* Flagged Pill */}
        {isFlagged && (
          <div className="absolute top-4 right-4 bg-[#dc2626] text-white text-[10px] font-[700] uppercase tracking-wider px-2 py-1 rounded">
            Flagged
          </div>
        )}

        {/* Skill Name and Level */}
        <div className="flex items-start justify-between mb-4">
          <h3 className="font-[700] text-[18px] text-[#0a0a0a]">{skill.name}</h3>
          <span className="text-[14px] font-[500] text-[#666]">{skill.proficiency}</span>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="w-full h-[6px] bg-[#f0f0f0] rounded-full overflow-hidden">
            <div
              className={`h-full ${isPending ? 'bg-[#e5e5e5]' : 'bg-[#0a0a0a]'} animate-progress`}
              style={{
                width: isPending ? '50%' : `${skill.score}%`,
                animationDelay: `${300 + 60 * index}ms`,
              }}
            />
          </div>
          {!isPending && (
            <div className="flex justify-end mt-1">
              <span className="text-[12px] font-[500] text-[rgba(0,0,0,0.4)]">{skill.score}</span>
            </div>
          )}
        </div>

        <div className="h-px bg-[#f0f0f0] mb-4" />

        {/* Confidence Row */}
        {!isPending ? (
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-[700] uppercase tracking-[1.5px] text-[rgba(0,0,0,0.45)]">
              Confidence
            </span>
            <div className="flex items-center gap-1.5">
              {getConfidenceDots(skill.score, false)}
            </div>
            <span className="text-[12px] font-[600] text-[#0a0a0a]">{getConfidenceLevel(skill.score)}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 mb-4">
            <ArrowsClockwise weight="bold" size={14} className="animate-spin-slow text-[rgba(0,0,0,0.4)]" />
            <span className="text-[13px] italic text-[rgba(0,0,0,0.4)]">
              <strong className="font-[700] not-italic">PENDING VERIFICATION</strong>
            </span>
            <div className="flex items-center gap-1.5 ml-auto">
              {getConfidenceDots(skill.score, true)}
            </div>
          </div>
        )}

        {/* Verification Badges */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] font-[700] uppercase tracking-[1.5px] text-[rgba(0,0,0,0.45)]">
            Verified by:
          </span>
        </div>
        <div className="flex items-center gap-2 mb-4">
          {/* Company Badge */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-[600] transition-all ${
              skill.verificationLayers.company
                ? 'bg-[#0a0a0a] text-white'
                : 'bg-[#f5f5f5] text-[rgba(0,0,0,0.3)] border border-[#eeeeee]'
            }`}
          >
            <Buildings weight={skill.verificationLayers.company ? 'fill' : 'regular'} size={14} />
            <span>Company</span>
          </div>

          {/* AI Badge */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-[600] transition-all ${
              skill.verificationLayers.ai
                ? 'bg-[#0a0a0a] text-white'
                : 'bg-[#f5f5f5] text-[rgba(0,0,0,0.3)] border border-[#eeeeee]'
            }`}
          >
            <Robot weight={skill.verificationLayers.ai ? 'fill' : 'regular'} size={14} />
            <span>AI</span>
          </div>

          {/* Self Badge */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-[600] transition-all ${
              skill.verificationLayers.self
                ? 'bg-[#0a0a0a] text-white'
                : 'bg-[#f5f5f5] text-[rgba(0,0,0,0.3)] border border-[#eeeeee]'
            }`}
          >
            <User weight={skill.verificationLayers.self ? 'fill' : 'regular'} size={14} />
            <span>Self</span>
          </div>
        </div>

        {/* Flag Reason */}
        {isFlagged && skill.flagReason && (
          <div className="flex items-center gap-2 mb-4 text-[#dc2626]">
            <WarningCircle weight="fill" size={14} />
            <span className="text-[12px]">{skill.flagReason}</span>
          </div>
        )}

        {/* View Evidence Button */}
        {skill.evidence && !isFlagged && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpandedSkill(isExpanded ? null : skill.id);
            }}
            className={`text-[10px] font-[600] uppercase tracking-[1.5px] flex items-center gap-1 transition-all ${
              isExpanded ? 'text-[#0a0a0a]' : 'text-[rgba(0,0,0,0.4)] group-hover:text-[#0a0a0a]'
            }`}
          >
            View Evidence
            <CaretDown
              weight="bold"
              size={12}
              className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>
        )}

        {/* Evidence Accordion */}
        {isExpanded && skill.evidence && (
          <div className="mt-4 pt-4 border-t border-[#f0f0f0] animate-accordion-down">
            <div className="text-[10px] font-[700] uppercase tracking-[1.5px] text-[rgba(0,0,0,0.45)] mb-3">
              Evidence Sources
            </div>

            <div className="space-y-3 text-sm">
              {/* GitHub Evidence */}
              {skill.evidence.github && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-[600]">
                    <GithubLogo weight="fill" size={16} />
                    <span>
                      {skill.evidence.github.repos} repositories · {skill.evidence.github.commits} commits
                    </span>
                  </div>
                  <div className="pl-6 space-y-0.5 text-[rgba(0,0,0,0.6)]">
                    {skill.evidence.github.topRepos.map((repo) => (
                      <div key={repo.name}>
                        · {repo.name} ({repo.commits} commits)
                      </div>
                    ))}
                    <div className="text-[rgba(0,0,0,0.4)] text-xs mt-1">
                      Active {skill.evidence.github.lastActive}
                    </div>
                  </div>
                </div>
              )}

              {/* Company Evidence */}
              {skill.evidence.company && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-[600]">
                    <Buildings weight="fill" size={16} />
                    <span>Verified by {skill.evidence.company.verifiedBy}</span>
                  </div>
                  <div className="pl-6 text-[rgba(0,0,0,0.4)] text-xs">{skill.evidence.company.date}</div>
                </div>
              )}

              {/* Self Evidence */}
              {skill.evidence.self && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-[600]">
                    <User weight="fill" size={16} />
                    <span>Self confirmed · Claims {skill.evidence.self.claimedLevel}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Flagged Actions */}
        {isFlagged && (
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-[rgba(220,38,38,0.15)]">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleKeepSkill(skill.name);
              }}
              className="flex-1 py-2 px-4 border border-[#0a0a0a] text-[#0a0a0a] rounded-lg text-[13px] font-[600] hover:bg-[#0a0a0a] hover:text-white transition-all"
            >
              Keep Skill
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveSkill(skill.name);
              }}
              className="text-[13px] font-[600] text-[#dc2626] hover:underline"
            >
              Remove
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1400px]">
      {/* Page Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="text-[32px] font-[800] text-[#0a0a0a] mb-2" style={{ letterSpacing: '-0.5px' }}>
          My Skills
        </h1>
        <p className="text-[14px]" style={{ color: 'rgba(0,0,0,0.45)' }}>
          {loading ? 'Loading...' : `${skills.length} skills · ${fullyVerifiedSkills.length} fully verified · ${pendingSkills.length} pending · ${flaggedSkills.length} flagged`}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-6">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.06)] animate-pulse"
            >
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="h-2 bg-gray-200 rounded mb-4"></div>
              <div className="h-px bg-gray-200 mb-4"></div>
              <div className="flex gap-2 mb-4">
                <div className="h-8 bg-gray-200 rounded w-20"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      ) : skills.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-2">No skills found</p>
          <p className="text-gray-400">Add your first skill to get started</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-12">
            {/* Fully Verified Card */}
            <div className="bg-[#0a0a0a] text-white rounded-xl p-6 animate-fade-scale">
              <div className="flex items-start justify-between mb-3">
                <div className="text-[10px] font-[700] uppercase tracking-[2px] text-[rgba(255,255,255,0.5)]">
                  Fully Verified
                </div>
                <CheckCircle weight="fill" size={24} className="text-white" />
              </div>
              <div className="text-[40px] font-[800] mb-1" style={{ letterSpacing: '-1px' }}>
                {fullyVerifiedSkills.length}
              </div>
              <div className="text-[12px] text-[rgba(255,255,255,0.4)]">skills</div>
            </div>

            {/* Pending Card */}
            <div
              className="bg-white border border-[#0a0a0a] rounded-xl p-6 animate-fade-scale"
              style={{ animationDelay: '80ms' }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="text-[10px] font-[700] uppercase tracking-[2px] text-[rgba(0,0,0,0.45)]">Pending</div>
                <HourglassMedium weight="bold" size={24} className="text-[#0a0a0a]" />
              </div>
              <div className="text-[40px] font-[800] text-[#0a0a0a] mb-1" style={{ letterSpacing: '-1px' }}>
                {pendingSkills.length}
              </div>
              <div className="text-[12px] text-[rgba(0,0,0,0.4)]">awaiting AI</div>
            </div>

            {/* Flagged Card */}
            <div
              className="bg-white border-2 border-dashed border-[#dc2626] rounded-xl p-6 animate-fade-scale"
              style={{ animationDelay: '160ms' }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="text-[10px] font-[700] uppercase tracking-[2px] text-[rgba(0,0,0,0.45)]">Flagged</div>
                <WarningCircle weight="fill" size={24} className="text-[#dc2626]" />
              </div>
              <div className="text-[40px] font-[800] text-[#dc2626] mb-1" style={{ letterSpacing: '-1px' }}>
                {flaggedSkills.length}
              </div>
              <div className="text-[12px] text-[rgba(0,0,0,0.4)]">needs review</div>
            </div>
          </div>

          {/* Fully Verified Skills */}
          {fullyVerifiedSkills.length > 0 && (
            <div className="mb-12">
              <h2 className="text-[11px] font-[700] uppercase tracking-[2px] mb-4 text-[rgba(0,0,0,0.35)]">
                Fully Verified
              </h2>
              <div className="grid grid-cols-2 gap-6">{fullyVerifiedSkills.map((skill, index) => renderSkillCard(skill, index))}</div>
            </div>
          )}

          {/* Pending Verification */}
          {pendingSkills.length > 0 && (
            <div className="mb-12">
              <h2 className="text-[11px] font-[700] uppercase tracking-[2px] mb-4 text-[rgba(0,0,0,0.35)]">
                Pending Verification
              </h2>
              <div className="grid grid-cols-2 gap-6">
                {pendingSkills.map((skill, index) => renderSkillCard(skill, fullyVerifiedSkills.length + index))}
              </div>
            </div>
          )}

          {/* Flagged */}
          {flaggedSkills.length > 0 && (
            <div className="mb-12">
              <h2 className="text-[11px] font-[700] uppercase tracking-[2px] mb-4 text-[rgba(0,0,0,0.35)]">Flagged</h2>
              <div className="grid grid-cols-2 gap-6">
                {flaggedSkills.map((skill, index) =>
                  renderSkillCard(skill, fullyVerifiedSkills.length + pendingSkills.length + index)
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add New Skill */}
      <div
        className={`border-[1.5px] border-dashed border-[#d0d0d0] rounded-xl p-7 text-center transition-all duration-200 cursor-pointer ${
          showAddSkill ? 'bg-[#fafafa] border-[#0a0a0a]' : 'hover:bg-[#fafafa] hover:border-[#0a0a0a]'
        }`}
        onClick={() => !showAddSkill && setShowAddSkill(true)}
      >
        {!showAddSkill ? (
          <div>
            <PlusCircle weight="thin" size={32} className="mx-auto mb-3 text-[rgba(0,0,0,0.2)]" />
            <div className="text-[15px] font-[600] text-[#0a0a0a] mb-1">Add a Skill</div>
            <div className="text-[13px] text-[rgba(0,0,0,0.4)]">
              Self-reported skills will be verified by SkillSync AI
            </div>
          </div>
        ) : (
          <AddSkillForm 
            onSubmit={handleAddSkill}
            onCancel={() => setShowAddSkill(false)}
            isLoading={addingSkill}
          />
        )}
      </div>
    </div>
  );
}

// Add Skill Form Component
function AddSkillForm({ 
  onSubmit, 
  onCancel, 
  isLoading 
}: { 
  onSubmit: (skillName: string, proficiency: string) => void;
  onCancel: () => void;
  isLoading: boolean;
}) {
  const [skillName, setSkillName] = useState('');
  const [proficiency, setProficiency] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (skillName && proficiency) {
      onSubmit(skillName, proficiency);
    }
  };

  return (
    <div className="max-w-md mx-auto animate-accordion-down" onClick={(e) => e.stopPropagation()}>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Skill name (e.g., React, Python, AWS)"
          value={skillName}
          onChange={(e) => setSkillName(e.target.value)}
          className="w-full px-3 py-2.5 border border-[#e0e0e0] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0a0a0a] mb-3"
          required
        />
        <select 
          value={proficiency}
          onChange={(e) => setProficiency(e.target.value)}
          className="w-full px-3 py-2.5 border border-[#e0e0e0] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0a0a0a] mb-3 bg-white"
          required
        >
          <option value="">Select Proficiency</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
          <option value="Expert">Expert</option>
        </select>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 border border-[#e0e0e0] text-[#666] rounded-lg font-[600] hover:border-[#0a0a0a] hover:text-[#0a0a0a] transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || !skillName || !proficiency}
            className="flex-1 py-3 bg-[#0a0a0a] text-white rounded-lg font-[600] hover:bg-[#1f1f1f] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="button-spinner" />
            ) : (
              <>
                <Plus weight="bold" size={16} />
                Add Skill
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
