import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { 
  X, CaretDown, CaretRight, MagnifyingGlass, 
  User, Buildings, Camera, GithubLogo, LinkedinLogo, Globe, 
  ArrowLeft, ArrowRight, CheckCircle, Spinner, Warning, 
  Lightning, ShieldCheck 
} from '@phosphor-icons/react';
import { apiFetch } from '../../employee/services/api';

// ─── Industry Template Types ──────────────────────────────────────────────────
interface SkillCategory {
  category_name: string;
  skills: string[];
}

interface Department {
  name: string;
  skill_categories: string[]; // category names relevant to this dept
}

interface DepartmentGroup {
  group_name: string;
  departments: Department[];
}

interface CompanyDepartment {
  name: string;
  skills: string[];
}

interface IndustryTemplate {
  industry_id: string;
  industry_name: string;
  skill_categories: SkillCategory[];
  department_groups: DepartmentGroup[];
  company_departments?: CompanyDepartment[]; // Company selected departments
}

interface OfficialSkill {
  name: string;
  category?: string;
  department?: string;
  is_custom?: boolean;
}

interface SelfDeclaredSkill {
  name: string;
  category: string;
  proficiency_claimed: string;
  is_custom: boolean;
}

// ─── General Departments ──────────────────────────────────────────────────────
const GENERAL_DEPARTMENTS = [
  'Engineering',
  'Marketing',
  'Sales',
  'Operations',
  'Finance',
  'Human Resources',
  'Customer Support',
  'Product Management',
  'Design',
  'Legal',
  'IT',
  'Quality Assurance'
];

// ─── Skill Picker Component ───────────────────────────────────────────────────
function SkillPicker({
  officialSkills,
  industryTemplate,
  employeeDepartment,
  selectedSkills,
  onChange,
}: {
  officialSkills: OfficialSkill[];
  industryTemplate: IndustryTemplate | null;
  employeeDepartment: string;
  selectedSkills: SelfDeclaredSkill[];
  onChange: (skills: SelfDeclaredSkill[]) => void;
}) {
  const [search, setSearch] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const isSelected = (name: string) => selectedSkills.some(s => s.name.toLowerCase() === name.toLowerCase());

  const toggle = (name: string, categoryName: string) => {
    if (isSelected(name)) {
      onChange(selectedSkills.filter(s => s.name.toLowerCase() !== name.toLowerCase()));
    } else {
      onChange([...selectedSkills, {
        name,
        category: categoryName,
        proficiency_claimed: 'intermediate',
        is_custom: false,
      }]);
    }
  };

  const removeSkill = (name: string) => {
    onChange(selectedSkills.filter(s => s.name !== name));
  };

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  };
  // Get skills for employee's department from industry template
  const getEmployeeDepartmentSkills = (): string[] => {
    if (!industryTemplate) return [];
    
    for (const group of industryTemplate.department_groups) {
      for (const dept of group.departments) {
        if (dept.name === employeeDepartment) {
          const skills: string[] = [];
          dept.skill_categories.forEach(catName => {
            const category = industryTemplate.skill_categories.find(c => c.category_name === catName);
            if (category) {
              skills.push(...category.skills);
            }
          });
          return skills;
        }
      }
    }
    return [];
  };

  // Get skills for company departments
  const getCompanyDepartmentSkills = (): CompanyDepartment[] => {
    return industryTemplate?.company_departments || [];
  };

  // Get skills for general departments (hardcoded for now)
  const getGeneralDepartmentSkills = (): CompanyDepartment[] => {
    // For now, return empty skills for general departments
    // TODO: Fetch actual skills for general departments
    return GENERAL_DEPARTMENTS.map(dept => ({
      name: dept,
      skills: [] // Will be populated later
    }));
  };

  const filterSkills = (skills: string[]) => {
    // Ensure all skills are strings, not objects
    const stringSkills = skills.map(s => typeof s === 'string' ? s : (s as any)?.name || String(s));
    return search ? stringSkills.filter(s => s.toLowerCase().includes(search.toLowerCase())) : stringSkills;
  };

  const renderSkillSection = (title: string, skills: string[], categoryName: string, badge?: string) => {
    // Ensure all skills are strings, not objects
    const safeSkills = skills.map(s => typeof s === 'string' ? s : (s as any)?.name || String(s));
    const filtered = filterSkills(safeSkills);
    if (search && filtered.length === 0) return null;
    if (!search && safeSkills.length === 0) return null;

    const sectionKey = `${title}-${categoryName}`;
    const expanded = expandedCategories.has(sectionKey) || !!search;

    return (
      <div key={sectionKey} className="border border-[#f0f0f0] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggleCategory(sectionKey)}
          className="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-[#fafafa] transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="font-[700] text-sm text-[#0a0a0a]">{title}</span>
            {badge && (
              <span className="text-xs px-2 py-0.5 bg-[#0a0a0a] text-white rounded-full font-[600]">
                {badge}
              </span>
            )}
            <span className="text-xs text-[rgba(0,0,0,0.4)]">
              {safeSkills.length} skills
            </span>
          </div>
          {expanded
            ? <CaretDown weight="bold" size={14} className="text-[rgba(0,0,0,0.4)]" />
            : <CaretRight weight="bold" size={14} className="text-[rgba(0,0,0,0.4)]" />
          }
        </button>

        {expanded && (
          <div className="px-4 pb-4 pt-2 bg-[#fafafa] flex flex-wrap gap-2">
            {filtered.map(skill => (
              <button
                key={skill}
                type="button"
                onClick={() => toggle(skill, categoryName)}
                className={`px-3 py-1.5 rounded-lg text-sm font-[600] border transition-all
                  ${isSelected(skill)
                    ? 'bg-[#0a0a0a] text-white border-[#0a0a0a]'
                    : 'bg-white text-[#0a0a0a] border-[#e0e0e0] hover:border-[#0a0a0a]'
                  }`}
              >
                {skill}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };
  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <MagnifyingGlass size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-[rgba(0,0,0,0.4)]" />
        <input
          type="text"
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-[#e0e0e0] rounded-lg focus:outline-none focus:border-[#0a0a0a] transition-colors text-sm"
        />
      </div>

      {/* Selected Skills */}
      {selectedSkills.length > 0 && (
        <div className="bg-[#f8f9fa] border border-[#e0e0e0] rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-[700] text-sm text-[#0a0a0a]">Selected Skills</span>
            <span className="text-xs text-[rgba(0,0,0,0.4)]">{selectedSkills.length} selected</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedSkills.map(skill => (
              <div
                key={skill.name}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#0a0a0a] text-white rounded-lg text-sm font-[600]"
              >
                <span>{skill.name}</span>
                <button
                  type="button"
                  onClick={() => removeSkill(skill.name)}
                  className="hover:bg-white/20 rounded p-0.5 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skill Categories */}
      <div className="space-y-3">
        {/* Official Company Skills */}
        {officialSkills.length > 0 && renderSkillSection(
          "Official Company Skills",
          officialSkills.map(s => s.name),
          "Official",
          "VERIFIED"
        )}

        {/* Employee Department Skills */}
        {employeeDepartment && renderSkillSection(
          `${employeeDepartment} Skills`,
          getEmployeeDepartmentSkills(),
          employeeDepartment,
          "DEPT"
        )}

        {/* Company Departments */}
        {getCompanyDepartmentSkills().map(dept =>
          renderSkillSection(dept.name, dept.skills.map((s: any) => typeof s === 'string' ? s : s.name), dept.name)
        )}

        {/* General Departments */}
        {getGeneralDepartmentSkills().map(dept =>
          renderSkillSection(dept.name, dept.skills.map((s: any) => typeof s === 'string' ? s : s.name), dept.name)
        )}
      </div>
    </div>
  );
}

// ─── Main Setup Wizard Component ──────────────────────────────────────────────
export function SetupWizard({ initialStep = 1 }: { initialStep?: number }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(initialStep);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [industryTemplate, setIndustryTemplate] = useState<IndustryTemplate | null>(null);

  const [profileData, setProfileData] = useState({
    fullName: '',
    department: '',
    avatarUrl: '',
    selfDeclaredSkills: [] as SelfDeclaredSkill[],
    officialSkills: [] as OfficialSkill[],
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
    stackoverflowUrl: '',
    credlyUrl: '',
    weeklyHours: 40,
  });
  // Load profile + industry template on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const user = params.get('user');
    if (token) {
      localStorage.setItem('skillsync_id_token', token);
      localStorage.setItem('skillsync_token', token);
    }
    if (user) localStorage.setItem('skillsync_user', decodeURIComponent(user));

    const load = async () => {
      try {
        const res = await apiFetch('/employee/profile');
        const data = await res.json();
        if (data.success && data.data) {
          const p = data.data;
          setProfileData(prev => ({
            ...prev,
            fullName: `${p.first_name || ''} ${p.last_name || ''}`.trim(),
            department: p.department_name || '',
            officialSkills: p.official_skills || [],
          }));

          // Fetch company profile to get industry, then fetch industry template
          try {
            const companyRes = await apiFetch('/api/company/profile');
            const companyData = await companyRes.json();
            if (companyData.success && companyData.data?.industry) {
              const tRes = await apiFetch(`/api/onboarding/template?industry=${companyData.data.industry}`);
              const tData = await tRes.json();
              if (tData.success && tData.data) {
                // Add company departments to the template
                const templateWithCompanyDepts = {
                  ...tData.data,
                  company_departments: companyData.data.configured_departments || []
                };
                setIndustryTemplate(templateWithCompanyDepts);
              }
            }
          } catch {
            // Template fetch failed — skill picker will still work with custom input only
            console.warn('Industry template not loaded, falling back to custom input only');
          }
        }
      } catch (e) {
        console.error('Failed to load profile:', e);
      }
    };
    load();
  }, []);

  // ── Step handlers ────────────────────────────────────────────────────────────
  const handleNext = async () => {
    setError('');
    setLoading(true);

    try {
      if (step === 1) {
        const parts = profileData.fullName.trim().split(' ');
        const res = await apiFetch('/employee/onboarding/step/1', {
          method: 'PUT',
          body: JSON.stringify({
            first_name: parts[0] || '',
            last_name: parts.slice(1).join(' ') || '',
            avatar_url: profileData.avatarUrl || '',
          }),
        });
        const data = await res.json();
        if (data.success) setStep(2);
        else setError(data.message || 'Failed to save profile. Please try again.');

      } else if (step === 2) {
        const sources: Record<string, string> = {};
        if (profileData.githubUrl.trim()) sources.github_url = profileData.githubUrl.trim();
        if (profileData.linkedinUrl.trim()) sources.linkedin_url = profileData.linkedinUrl.trim();
        if (profileData.portfolioUrl.trim()) sources.portfolio_url = profileData.portfolioUrl.trim();
        if (profileData.stackoverflowUrl.trim()) sources.stackoverflow_url = profileData.stackoverflowUrl.trim();
        if (profileData.credlyUrl.trim()) sources.credly_url = profileData.credlyUrl.trim();

        const res = await apiFetch('/employee/onboarding/step/2', {
          method: 'PUT',
          body: JSON.stringify({
            self_declared_skills: profileData.selfDeclaredSkills,
            flagged_skills: [],
            verification_sources: sources,
          }),
        });
        const data = await res.json();
        if (data.success) setStep(3);
        else setError(data.message || 'Failed to save skills. Please try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const handleComplete = async () => {
    setError('');
    setLoading(true);
    try {
      const stepRes = await apiFetch('/employee/onboarding/step/3', {
        method: 'PUT',
        body: JSON.stringify({
          weekly_hours: profileData.weeklyHours,
        }),
      });
      const stepData = await stepRes.json();
      if (!stepData.success) {
        setError(stepData.message || 'Failed to save availability.');
        return;
      }

      const completeRes = await apiFetch('/employee/onboarding/complete', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const completeData = await completeRes.json();
      if (completeData.success) {
        navigate('/dashboard');
      } else {
        setError(completeData.message || 'Failed to complete setup.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { 
            opacity: 0; 
            transform: translateY(20px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        .form-fade {
          animation: fadeIn 0.3s ease;
        }
        .diag-pattern {
          background-image: repeating-linear-gradient(
            45deg,
            rgba(255,255,255,0.03) 0px,
            rgba(255,255,255,0.03) 1px,
            transparent 1px,
            transparent 12px
          );
        }
      `}</style>
      
      <div className="min-h-screen bg-black flex items-center justify-center p-0">
        <div className="flex w-full max-w-[1800px] h-[calc(100vh-40px)] my-5 rounded-2xl overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.8)]">
          
          {/* LEFT BLACK PANEL - Logo & Progress */}
          <div className="flex-1 bg-black flex flex-col items-center justify-start pt-6 px-6 relative">
            {/* Large Logo */}
            <div className="flex items-center justify-center mb-8">
              <img 
                src="/skillsync_White.png" 
                alt="SkillSync Logo" 
                className="w-[270px] h-[210px] object-contain"
              />
            </div>
            
            {/* Setup Progress */}
            <div className="w-full max-w-[280px] mb-8">
              <div className="text-center mb-6">
                <h3 className="text-white text-xl font-bold mb-2">Setup Progress</h3>
                <p className="text-gray-400 text-sm">Complete your profile to get started</p>
              </div>
              
              <div className="space-y-4">
                {[
                  { step: 1, title: "Profile Info", desc: "Name & avatar" },
                  { step: 2, title: "Skills & Links", desc: "Showcase your expertise" },
                  { step: 3, title: "Availability", desc: "Set your capacity" }
                ].map((item) => (
                  <div key={item.step} className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-300 ${
                    step === item.step 
                      ? 'bg-white/10 border border-white/20' 
                      : step > item.step 
                        ? 'bg-green-500/10 border border-green-500/20' 
                        : 'bg-gray-800/30 border border-gray-700/30'
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      step === item.step 
                        ? 'bg-white text-black' 
                        : step > item.step 
                          ? 'bg-green-500 text-white' 
                          : 'bg-gray-600 text-gray-300'
                    }`}>
                      {step > item.step ? '✓' : item.step}
                    </div>
                    <div>
                      <div className={`font-semibold text-sm ${
                        step >= item.step ? 'text-white' : 'text-gray-400'
                      }`}>
                        {item.title}
                      </div>
                      <div className="text-xs text-gray-500">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Back Button - At Bottom */}
            <div className="mt-auto mb-6 w-full max-w-[280px]">
              <button
                onClick={() => navigate('/dashboard')}
                className="group w-full px-6 py-4 bg-white text-black rounded-xl font-bold text-base flex items-center justify-center gap-3 transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_30px_rgba(255,255,255,0.3)] active:scale-95"
                style={{
                  animation: 'fadeInUp 0.6s ease-out 0.3s both'
                }}
              >
                <ArrowLeft className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-1" />
                <span className="tracking-wide">BACK TO DASHBOARD</span>
              </button>
            </div>
          </div>
          
          {/* CENTER PANEL - White Form Panel */}
          <div className="flex-[0_0_520px] bg-white flex flex-col p-11 overflow-y-auto max-h-full">
            <div className="form-fade flex-1">
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-[32px] font-bold text-gray-900 mb-2 tracking-tight">
                  {step === 1 && "Complete Your Profile"}
                  {step === 2 && "Skills & Verification"}
                  {step === 3 && "Set Your Availability"}
                </h1>
                <p className="text-[15px] text-gray-600 font-medium">
                  {step === 1 && "Let's start with your basic information"}
                  {step === 2 && "Add your skills and verification sources"}
                  {step === 3 && "Set your weekly capacity and preferences"}
                </p>
              </div>

              {/* Error Display */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <Warning className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-700 text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Step Content */}
              <div className="flex-1">
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[14px] font-bold text-gray-800 mb-2">Full Name</label>
                      <div className="relative">
                        <User 
                          size={20} 
                          weight="duotone"
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          required
                          value={profileData.fullName}
                          onChange={(e) => setProfileData(prev => ({ ...prev, fullName: e.target.value }))}
                          className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[14px] font-bold text-gray-800 mb-2">Department</label>
                      <div className="relative">
                        <Buildings 
                          size={20} 
                          weight="duotone"
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          value={profileData.department}
                          readOnly
                          className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-gray-50 text-gray-700 font-medium"
                          placeholder="Your department"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Your department is set by your administrator
                      </p>
                    </div>

                    <div>
                      <label className="block text-[14px] font-bold text-gray-800 mb-2">
                        Avatar URL <span className="text-gray-400 font-normal">(optional)</span>
                      </label>
                      <div className="relative">
                        <Camera 
                          size={20} 
                          weight="duotone"
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="url"
                          value={profileData.avatarUrl}
                          onChange={(e) => setProfileData(prev => ({ ...prev, avatarUrl: e.target.value }))}
                          className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                          placeholder="https://example.com/avatar.jpg"
                        />
                      </div>
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="space-y-6">
                    {/* Skills Section */}
                    <div>
                      <label className="block text-[14px] font-bold text-gray-800 mb-4">Your Skills</label>
                      <SkillPicker
                        officialSkills={profileData.officialSkills}
                        industryTemplate={industryTemplate}
                        employeeDepartment={profileData.department}
                        selectedSkills={profileData.selfDeclaredSkills}
                        onChange={(skills) => setProfileData(prev => ({ ...prev, selfDeclaredSkills: skills }))}
                      />
                    </div>

                    {/* Verification Sources */}
                    <div>
                      <label className="block text-[14px] font-bold text-gray-800 mb-4">
                        Verification Sources <span className="text-gray-400 font-normal">(optional)</span>
                      </label>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-[13px] font-semibold text-gray-700 mb-2">GitHub Profile</label>
                          <div className="relative">
                            <GithubLogo 
                              size={18} 
                              weight="duotone"
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                              type="url"
                              value={profileData.githubUrl}
                              onChange={(e) => setProfileData(prev => ({ ...prev, githubUrl: e.target.value }))}
                              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg text-[14px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 font-medium placeholder:text-gray-400"
                              placeholder="https://github.com/username"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[13px] font-semibold text-gray-700 mb-2">LinkedIn Profile</label>
                          <div className="relative">
                            <LinkedinLogo 
                              size={18} 
                              weight="duotone"
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                              type="url"
                              value={profileData.linkedinUrl}
                              onChange={(e) => setProfileData(prev => ({ ...prev, linkedinUrl: e.target.value }))}
                              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg text-[14px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 font-medium placeholder:text-gray-400"
                              placeholder="https://linkedin.com/in/username"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[13px] font-semibold text-gray-700 mb-2">Portfolio Website</label>
                          <div className="relative">
                            <Globe 
                              size={18} 
                              weight="duotone"
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                              type="url"
                              value={profileData.portfolioUrl}
                              onChange={(e) => setProfileData(prev => ({ ...prev, portfolioUrl: e.target.value }))}
                              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg text-[14px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 font-medium placeholder:text-gray-400"
                              placeholder="https://yourportfolio.com"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[14px] font-bold text-gray-800 mb-4">Weekly Hours</label>
                      <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-[15px] font-semibold text-gray-900">Available Hours per Week</span>
                          <span className="text-[24px] font-bold text-gray-900">{profileData.weeklyHours}</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="60"
                          step="5"
                          value={profileData.weeklyHours}
                          onChange={(e) => setProfileData(prev => ({ ...prev, weeklyHours: parseInt(e.target.value) }))}
                          className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer slider"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-2">
                          <span>10 hrs</span>
                          <span>35 hrs</span>
                          <span>60 hrs</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-3">
                        This helps us match you with appropriate workloads and prevents burnout.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-8 mt-8 border-t border-gray-200">
                {step > 1 && (
                  <button
                    onClick={() => setStep(step - 1)}
                    disabled={loading}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-gray-400 hover:bg-gray-50 transition-all disabled:opacity-50"
                  >
                    Previous
                  </button>
                )}
                
                {step < 3 ? (
                  <button
                    onClick={handleNext}
                    disabled={loading}
                    className="flex-1 py-4 bg-gray-900 text-white border-none rounded-xl text-[16px] font-bold cursor-pointer tracking-wide flex items-center justify-center gap-2.5 transition-all duration-200 hover:bg-gray-800 hover:shadow-lg disabled:opacity-80 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Spinner className="w-5 h-5 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleComplete}
                    disabled={loading}
                    className="flex-1 py-4 bg-gray-900 text-white border-none rounded-xl text-[16px] font-bold cursor-pointer tracking-wide flex items-center justify-center gap-2.5 transition-all duration-200 hover:bg-gray-800 hover:shadow-lg disabled:opacity-80 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Spinner className="w-5 h-5 animate-spin" />
                        Completing Setup...
                      </>
                    ) : (
                      <>
                        Complete Setup
                        <CheckCircle className="w-5 h-5" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT PANEL - Dark Branded Panel */}
          <div className="diag-pattern flex-1 bg-[#0a0a0a] flex flex-col p-11 justify-center relative overflow-hidden">
            {/* Center Content */}
            <div className="flex flex-col justify-center gap-12">
              <div>
                <h2 className="text-[38px] font-bold text-white leading-tight mb-3.5">
                  Build Your<br />
                  Professional<br />
                  <span className="text-gray-400">Profile.</span>
                </h2>
                <p className="text-[21px] text-gray-500 leading-relaxed max-w-[480px]">
                  Complete your setup to unlock AI-powered task matching, skill verification, and workload optimization.
                </p>
              </div>
              {/* Profile Preview Mockup */}
              <div className="bg-gray-900 border-2 border-white/10 rounded-2xl p-6 rotate-[-1.5deg] shadow-[0_32px_80px_rgba(0,0,0,0.6)] w-full max-w-[570px]">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-white text-[16px] font-bold tracking-[1.5px]">YOUR PROFILE</span>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                </div>

                {/* Profile Header */}
                <div className="bg-[#1a1a1a] rounded-xl p-4 mb-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#2a2a2a] flex items-center justify-center text-[18px] font-bold text-white">
                    {profileData.fullName ? profileData.fullName.split(' ').map(n => n[0]).join('') : 'JD'}
                  </div>
                  <div className="flex-1">
                    <div className="text-[18px] font-semibold text-white mb-1">
                      {profileData.fullName || 'John Doe'}
                    </div>
                    <div className="text-[14px] text-gray-400">
                      {profileData.department || 'Engineering'}
                    </div>
                    <div className="text-[12px] text-green-400 mt-1">
                      ✓ {profileData.selfDeclaredSkills.length || 8} Skills Verified
                    </div>
                  </div>
                </div>

                {/* Skills Preview */}
                <div className="bg-white rounded-xl p-4 mb-4">
                  <div className="text-[15px] font-bold text-gray-900 mb-3">Top Skills</div>
                  <div className="flex flex-wrap gap-2">
                    {(profileData.selfDeclaredSkills.slice(0, 4).length > 0 
                      ? profileData.selfDeclaredSkills.slice(0, 4) 
                      : [
                          { name: 'React', category: 'Frontend' },
                          { name: 'Node.js', category: 'Backend' },
                          { name: 'TypeScript', category: 'Language' },
                          { name: 'AWS', category: 'Cloud' }
                        ]
                    ).map((skill, i) => (
                      <span key={i} className="text-[12px] bg-gray-100 text-gray-800 rounded px-2 py-1 font-semibold">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Capacity indicator */}
                <div className="bg-[#1a1a1a] rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[13px] text-gray-400">Weekly Capacity</span>
                    <span className="text-[15px] font-bold text-white">{profileData.weeklyHours} hrs</span>
                  </div>
                  <div className="h-[6px] bg-gray-700 rounded-sm">
                    <div 
                      className="h-full rounded-sm bg-blue-500 transition-all duration-1000"
                      style={{ width: `${Math.min((profileData.weeklyHours / 40) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Stat Pills with Phosphor Icons */}
              <div className="flex gap-4 flex-wrap">
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <Lightning size={28} weight="duotone" className="text-yellow-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">AI</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Skill Matching</div>
                  </div>
                </div>
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <CheckCircle size={28} weight="duotone" className="text-green-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">100%</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Burnout Prevention</div>
                  </div>
                </div>
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <ShieldCheck size={28} weight="duotone" className="text-blue-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">Verified</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Skills & Sources</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}