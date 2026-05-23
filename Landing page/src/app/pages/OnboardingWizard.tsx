import { useState, useEffect } from "react";
import { Check, Loader2, AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";

interface DepartmentGroup {
  group_name: string;
  departments: {
    name: string;
    skill_categories: string[];
  }[];
}

interface SkillCategory {
  category_name: string;
  skills: string[];
}

interface IndustryTemplate {
  industry_id: string;
  industry_name: string;
  department_groups: DepartmentGroup[];
  skill_categories: SkillCategory[];
  default_task_types: string[];
}

interface ConfiguredDepartment {
  name: string;
  skill_categories?: string[]; // Categories this department can select skills from
}

export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Configuration state
  const [configuredDepartments, setConfiguredDepartments] = useState<ConfiguredDepartment[]>([]);
  const [taskTypes, setTaskTypes] = useState<string[]>([]);
  
  // Template and company data
  const [industryTemplate, setIndustryTemplate] = useState<IndustryTemplate | null>(null);
  const [orgCode, setOrgCode] = useState("");
  const [industry, setIndustry] = useState("");
  
  // Fetch industry template on mount
  useEffect(() => {
    fetchIndustryTemplate();
  }, []);
  
  const fetchIndustryTemplate = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get company industries from the company profile API instead of localStorage
      // This ensures we get the full industries array, not just the user's cached data
      try {
        const idToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
        if (!idToken) {
          setError('Authentication token not found. Please log in again.');
          return;
        }

        // Fetch company profile to get the full industries array
        const companyResponse = await fetch(
          'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/api/company/profile',
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`
            }
          }
        );

        if (!companyResponse.ok) {
          throw new Error('Failed to fetch company profile');
        }

        const companyData = await companyResponse.json();
        if (!companyData.success || !companyData.data) {
          throw new Error('Invalid company profile data');
        }

        const company = companyData.data;
        
        // Get industries from company record (this has the full array)
        let companyIndustries: string[] = [];
        if (company.industries && Array.isArray(company.industries) && company.industries.length > 0) {
          companyIndustries = company.industries;
        } else if (company.industry) {
          companyIndustries = [company.industry];
        } else {
          companyIndustries = ['other'];
        }
        
        const companyOrgCode = company.org_code || '';
        
        setIndustry(companyIndustries.join(', ')); // Display all industries
        setOrgCode(companyOrgCode);
        
        console.log('Fetching templates for industries:', companyIndustries);
        
        // Use new ?industries= param (comma-separated) — supports single and multi
        const industriesParam = companyIndustries.join(',');
        const response = await fetch(
          `https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/api/onboarding/template?industries=${industriesParam}`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch industry template');
        }
        
        const data = await response.json();
        console.log('Template data:', data);
        
        if (data.success && data.data) {
          setIndustryTemplate(data.data);
          setTaskTypes(data.data.default_task_types || []);
        } else {
          throw new Error('Invalid template data');
        }
      } catch (companyErr) {
        console.error('Failed to fetch company profile, falling back to localStorage:', companyErr);
        
        // Fallback to localStorage (old method)
        const userStr = localStorage.getItem('skillsync_user');
        if (!userStr) {
          setError('User data not found. Please log in again.');
          return;
        }
        
        const user = JSON.parse(userStr);
        // Support both new industries[] array and legacy single industry string
        let companyIndustries: string[] = [];
        if (user.industries && Array.isArray(user.industries) && user.industries.length > 0) {
          companyIndustries = user.industries;
        } else if (user.industry) {
          companyIndustries = [user.industry];
        } else {
          companyIndustries = ['other'];
        }
        
        const companyOrgCode = user.orgCode || '';
        
        setIndustry(companyIndustries.join(', ')); // Display all industries
        setOrgCode(companyOrgCode);
        
        console.log('Fetching templates for industries (fallback):', companyIndustries);
        
        // Use new ?industries= param (comma-separated) — supports single and multi
        const industriesParam = companyIndustries.join(',');
        const response = await fetch(
          `https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/api/onboarding/template?industries=${industriesParam}`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch industry template');
        }
        
        const data = await response.json();
        console.log('Template data:', data);
        
        if (data.success && data.data) {
          setIndustryTemplate(data.data);
          setTaskTypes(data.data.default_task_types || []);
        } else {
          throw new Error('Invalid template data');
        }
      }
    } catch (err: any) {
      console.error('Error fetching template:', err);
      setError(err.message || 'Failed to load industry template');
    } finally {
      setLoading(false);
    }
  };
  
  const completeOnboarding = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get auth token
      const idToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
      if (!idToken) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      // Debug: Check token claims
      try {
        const payload = JSON.parse(atob(idToken.split('.')[1]));
        console.log('Token payload:', {
          sub: payload.sub,
          email: payload.email,
          companyId: payload['custom:company_id'],
          exp: new Date(payload.exp * 1000).toISOString()
        });
        
        if (!payload['custom:company_id']) {
          console.error('❌ Token missing custom:company_id claim!');
          throw new Error('Invalid token: missing company ID. Please log in again.');
        }
      } catch (tokenErr) {
        console.error('Failed to decode token:', tokenErr);
        throw new Error('Invalid authentication token. Please log in again.');
      }
      
      // Prepare departments with ALL their skills from the industry template
      const departmentsWithAllSkills = configuredDepartments.map(dept => {
        // Find this department in the industry template
        const templateDept = industryTemplate?.department_groups
          .flatMap(g => g.departments)
          .find(d => d.name.toLowerCase() === dept.name.toLowerCase());
        
        if (templateDept && templateDept.skill_categories) {
          // Get ALL skills for this department from the template
          const allSkills = industryTemplate?.skill_categories
            .filter(cat => templateDept.skill_categories.includes(cat.category_name))
            .flatMap(cat => cat.skills.map(skill => ({
              name: skill,
              category: cat.category_name
            }))) || [];
          
          return {
            name: dept.name,
            skills: allSkills
          };
        }
        
        // Fallback for custom departments (no skills from template)
        return {
          name: dept.name,
          skills: []
        };
      });
      
      console.log('=== Completing Onboarding ===');
      console.log('Request data:', { 
        departments: departmentsWithAllSkills.length, 
        totalSkills: departmentsWithAllSkills.reduce((sum, dept) => sum + dept.skills.length, 0),
        taskTypes: taskTypes.length 
      });
      console.log('Departments with all skills:', departmentsWithAllSkills);
      console.log('Token preview:', idToken.substring(0, 30) + '...');
      
      // Call completion API with departments containing ALL skills
      const response = await fetch(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/api/onboarding/complete',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`
          },
          body: JSON.stringify({
            departments: departmentsWithAllSkills,
            task_types: taskTypes
          })
        }
      );
      
      console.log('API Response status:', response.status);
      
      if (!response.ok) {
        let errorMessage = `API returned ${response.status}`;
        try {
          const errorData = await response.json();
          console.error('API Error:', errorData);
          errorMessage = errorData.error?.message || errorData.message || errorMessage;
          
          // Specific handling for 401
          if (response.status === 401) {
            errorMessage = 'Authentication failed. Your session may have expired. Please log in again.';
          }
        } catch (parseErr) {
          console.error('Failed to parse error response:', parseErr);
        }
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      console.log('✅ Onboarding complete:', data);
      
      // ONLY redirect on success
      setLoading(false);
      showSuccessScreen();
    } catch (err: any) {
      console.error('❌ Error completing onboarding:', err);
      setError(err.message || 'Failed to complete onboarding. Please try again.');
      setLoading(false);
      // DO NOT call showSuccessScreen() on error
    }
  };
  
  const showSuccessScreen = () => {
    // Get tokens from localStorage
    const idToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
    const accessToken = localStorage.getItem('skillsync_access_token');
    const refreshToken = localStorage.getItem('skillsync_refresh_token');
    const expiresAt = localStorage.getItem('skillsync_token_expires_at');
    const userStr = localStorage.getItem('skillsync_user');
    
    console.log('Token check:', {
      hasIdToken: !!idToken,
      hasAccessToken: !!accessToken,
      hasRefreshToken: !!refreshToken,
      hasExpiresAt: !!expiresAt,
      hasUser: !!userStr
    });
    
    // Verify required tokens exist
    if (!idToken || !refreshToken || !userStr) {
      console.error('❌ CRITICAL: Tokens missing from localStorage!');
      setError('Authentication error. Please try logging in.');
      return;
    }
    
    console.log('✅ Tokens found, building redirect URL with hash');
    
    // Build URL with tokens in hash (for cross-origin transfer to port 5174)
    const params = new URLSearchParams({
      idToken,
      refreshToken,
      user: encodeURIComponent(userStr)
    });
    
    // Add optional tokens
    if (accessToken) params.append('accessToken', accessToken);
    if (expiresAt) params.append('expiresAt', expiresAt);
    
    // Redirect to dashboard with tokens in hash
    const dashboardUrl = `http://localhost:5174/#${params.toString()}`;
    console.log('Redirecting to dashboard with tokens in hash');
    
    window.location.href = dashboardUrl;
  };
  
  const goToStep = (step: number) => {
    setCurrentStep(step);
  };
  
  if (loading && !industryTemplate) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#000000" }}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-white mx-auto mb-4" />
          <p className="text-white text-lg">Loading your industry template...</p>
        </div>
      </div>
    );
  }
  
  if (error && !industryTemplate) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#000000" }}>
        <div className="bg-white rounded-2xl p-12 max-w-md w-full mx-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-4">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          
          <h2 className="text-3xl font-black text-gray-900 mb-4">
            Error Loading Template
          </h2>
          
          <p className="text-gray-600 mb-6">
            {error}
          </p>
          
          <button
            onClick={fetchIndustryTemplate}
            className="w-full px-6 py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#000000" }}>
      <div className="bg-white rounded-2xl p-12 max-w-3xl w-full mx-6">
        {/* Progress Bar */}
        <ProgressBar currentStep={currentStep} totalSteps={2} />
        
        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
        
        {/* Step Content */}
        {currentStep === 1 && (
          <Step1Departments
            configuredDepartments={configuredDepartments}
            setConfiguredDepartments={setConfiguredDepartments}
            industryTemplate={industryTemplate}
            industry={industry}
            onNext={() => goToStep(2)}
          />
        )}
        
        {currentStep === 2 && (
          <Step3Invite
            orgCode={orgCode}
            loading={loading}
            error={error}
            onBack={() => goToStep(1)}
            onComplete={completeOnboarding}
          />
        )}
      </div>
    </div>
  );
}

// Progress Bar Component
function ProgressBar({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) {
  return (
    <div className="mb-12">
      <p className="text-sm font-semibold text-gray-600 mb-4 text-center">
        Step {currentStep} of {totalSteps}
      </p>
      
      <div className="flex items-center justify-center gap-4">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                step < currentStep
                  ? 'bg-green-500 text-white'
                  : step === currentStep
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              {step < currentStep ? (
                <Check className="w-5 h-5" />
              ) : (
                step
              )}
            </div>
            
            {step < totalSteps && (
              <div
                className={`w-16 h-1 transition-all duration-300 ${
                  step < currentStep ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Step 1: Departments
function Step1Departments({
  configuredDepartments,
  setConfiguredDepartments,
  industryTemplate,
  industry,
  onNext
}: {
  configuredDepartments: ConfiguredDepartment[];
  setConfiguredDepartments: (deps: ConfiguredDepartment[]) => void;
  industryTemplate: IndustryTemplate | null;
  industry: string;
  onNext: () => void;
}) {
  const [newDepartment, setNewDepartment] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  
  const addDepartmentFromDropdown = (deptName: string, skillCategories: string[]) => {
    if (deptName && !configuredDepartments.find(d => d.name === deptName)) {
      setConfiguredDepartments([
        ...configuredDepartments, 
        { name: deptName, skill_categories: skillCategories }
      ]);
      setSelectedDepartment(""); // Reset dropdown
    }
  };
  
  const addCustomDepartment = () => {
    const trimmed = newDepartment.trim();
    if (trimmed && !configuredDepartments.find(d => d.name === trimmed)) {
      setConfiguredDepartments([
        ...configuredDepartments, 
        { name: trimmed }
      ]);
      setNewDepartment("");
    }
  };
  
  const removeDepartment = (deptName: string) => {
    setConfiguredDepartments(configuredDepartments.filter(d => d.name !== deptName));
  };
  
  const canProceed = configuredDepartments.length >= 1;
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">
          Select Your Departments
        </h2>
        <p className="text-gray-600">
          Choose departments from your industry or add custom ones.
        </p>
      </div>
      
      {/* Two-panel layout */}
      <div className="grid grid-cols-2 gap-4">
        {/* Left Panel: Dropdown Selector */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">
            Browse Departments
          </label>
          <select
            value={selectedDepartment}
            onChange={(e) => {
              const value = e.target.value;
              if (value) {
                // Find the department in the template to get its skill_categories
                const dept = industryTemplate?.department_groups
                  .flatMap(g => g.departments)
                  .find(d => d.name === value);
                if (dept) {
                  addDepartmentFromDropdown(dept.name, dept.skill_categories);
                }
              }
            }}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg outline-none focus:border-gray-900 transition-colors bg-white"
          >
            <option value="">Select a department...</option>
            {industryTemplate?.department_groups.map((group) => (
              <optgroup key={group.group_name} label={group.group_name}>
                {group.departments.map((dept) => (
                  <option 
                    key={dept.name} 
                    value={dept.name} 
                    disabled={configuredDepartments.some(d => d.name === dept.name)}
                  >
                    {dept.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          
          {/* Custom department input */}
          <div className="pt-2">
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Add Custom Department
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addCustomDepartment()}
                placeholder="Enter department name..."
                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg outline-none focus:border-gray-900 transition-colors"
              />
              <button
                onClick={addCustomDepartment}
                disabled={!newDepartment.trim()}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
          </div>
        </div>
        
        {/* Right Panel: Selected Departments */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">
            Selected Departments ({configuredDepartments.length})
          </label>
          <div className="min-h-[200px] p-4 border-2 border-gray-200 rounded-lg bg-gray-50">
            {configuredDepartments.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">
                No departments selected yet
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {configuredDepartments.map((dept) => (
                  <div
                    key={dept.name}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-900 text-white rounded-lg text-sm font-medium"
                  >
                    <span>{dept.name}</span>
                    <button
                      onClick={() => removeDepartment(dept.name)}
                      className="hover:bg-gray-800 rounded p-0.5 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {!canProceed && (
        <p className="text-sm text-red-600">
          You must select at least 1 department to continue.
        </p>
      )}
      
      <div className="flex justify-end pt-4">
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="px-8 py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          Next
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

// Step 3: Invite
function Step3Invite({
  orgCode,
  loading,
  error,
  onBack,
  onComplete
}: {
  orgCode: string;
  loading: boolean;
  error: string;
  onBack: () => void;
  onComplete: () => void;
}) {
  const [copied, setCopied] = useState(false);
  
  const copyOrgCode = () => {
    navigator.clipboard.writeText(orgCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  return (
    <div className="space-y-6 text-center">
      <div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">
          Invite Your Team
        </h2>
        <p className="text-gray-600">
          Share your Organization Code with employees so they can join SkillSync.
        </p>
      </div>
      
      <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-8 space-y-4">
        <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Your Organization Code
        </p>
        <div className="flex items-center justify-center gap-4">
          <code className="text-4xl font-bold text-gray-900 tracking-wider">
            {orgCode}
          </code>
          <button
            onClick={copyOrgCode}
            className="p-3 rounded-lg bg-gray-900 hover:bg-gray-800 transition-colors"
          >
            {copied ? (
              <Check className="w-5 h-5 text-white" />
            ) : (
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600">
        You can also invite employees later from your dashboard.
      </p>
      
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-left">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-red-700 text-sm font-semibold mb-1">Setup Failed</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}
      
      <div className="flex justify-between pt-6">
        <button
          onClick={onBack}
          className="px-8 py-3 bg-gray-200 text-gray-900 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>
        
        <button
          onClick={onComplete}
          disabled={loading}
          className="px-8 py-4 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Completing Setup...
            </>
          ) : (
            <>
              Complete Setup
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
