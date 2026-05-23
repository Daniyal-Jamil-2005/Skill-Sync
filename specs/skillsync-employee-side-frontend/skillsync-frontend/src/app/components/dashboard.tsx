import { Outlet, useNavigate, useLocation } from 'react-router';
import { House, ClipboardText, Briefcase, Certificate, ChartBar, Brain, Gear, Bell, Heartbeat, CaretDown, SignOut, User } from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { apiFetch } from '../../employee/services/api';

interface User {
  employee_id: string;
  username: string;
  first_name: string;
  last_name: string;
  department_name: string;
  company_id: string;
}

interface ProfileData {
  company_name?: string;
  capacity_percentage?: number;
  reward_points?: number;
  ai_verification_progress?: number;
}

interface BadgeCounts {
  myTasks: number;
  jobBoard: number;
  aiPulse: number;
}

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Home', icon: House, badge: 0 },
  { path: '/dashboard/my-tasks', label: 'My Tasks', icon: ClipboardText, badgeKey: 'myTasks' as keyof BadgeCounts },
  { path: '/dashboard/job-board', label: 'Job Board', icon: Briefcase, badgeKey: 'jobBoard' as keyof BadgeCounts },
  { path: '/dashboard/my-skills', label: 'My Skills', icon: Certificate, badge: 0 },
  { path: '/dashboard/performance', label: 'Performance', icon: ChartBar, badge: 0 },
];

const INTELLIGENCE_ITEMS = [
  { path: '/dashboard/ai-pulse', label: 'AI Pulse', icon: Heartbeat, badgeKey: 'aiPulse' as keyof BadgeCounts },
  { path: '/dashboard/ai-insights', label: 'AI Insights', icon: Brain, badge: 0 },
];

// Profile Dropdown Component
function ProfileDropdown({ user, profileData }: { user: User | null, profileData: ProfileData }) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = () => {
    // Clear all tokens and user data
    localStorage.removeItem('skillsync_id_token');
    localStorage.removeItem('skillsync_token');
    localStorage.removeItem('skillsync_user');
    
    // Redirect to landing page
    window.location.href = 'http://localhost:5173';
  };

  const handleProfile = () => {
    navigate('/dashboard/settings');
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg transition-all"
      >
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-semibold text-sm">
          KZ
        </div>
        <CaretDown weight="bold" size={16} className="text-[#0a0a0a]" />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown Menu */}
          <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#e0e0e0] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] z-20 overflow-hidden">
            {/* User Info */}
            <div className="p-4 border-b border-[#f0f0f0]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-semibold">
                  KZ
                </div>
                <div>
                  <div className="font-[700] text-[14px] text-[#0a0a0a]">
                    {user ? `${user.first_name} ${user.last_name}` : 'Loading...'}
                  </div>
                  <div className="text-[12px] text-gray-500">
                    {user?.department_name || 'Loading...'}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    {profileData.company_name || 'Loading...'}
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-2">
              <button
                onClick={handleProfile}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-all text-left"
              >
                <User weight="bold" size={18} className="text-gray-600" />
                <span className="font-[600] text-[14px] text-[#0a0a0a]">Profile & Settings</span>
              </button>
              
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-all text-left"
              >
                <SignOut weight="bold" size={18} className="text-red-600" />
                <span className="font-[600] text-[14px] text-red-600">Sign Out</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [notificationCount] = useState(2);
  const [sidebarAnimated, setSidebarAnimated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profileData, setProfileData] = useState<ProfileData>({});
  const [badgeCounts, setBadgeCounts] = useState<BadgeCounts>({
    myTasks: 0,
    jobBoard: 0,
    aiPulse: 0
  });

  // Load user data from localStorage and fetch profile data
  useEffect(() => {
    const initializeDashboard = async () => {
      console.log('=== DASHBOARD INITIALIZATION START ===');
      console.log('Current URL:', window.location.href);
      console.log('Search params string:', window.location.search);
      console.log('Hash:', window.location.hash);
      
      // STEP 1: Check for tokens in URL query parameters (from employee login)
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      const user = params.get('user');
      
      console.log('URL Parameters extracted:', { 
        token: token ? `${token.substring(0, 20)}...` : 'MISSING', 
        user: user ? 'PRESENT' : 'MISSING',
        tokenLength: token ? token.length : 0,
        userLength: user ? user.length : 0
      });
      
      // Debug: Log all URL parameters
      console.log('All URL parameters:');
      for (const [key, value] of params.entries()) {
        console.log(`  ${key}: ${key === 'token' ? value.substring(0, 20) + '...' : value}`);
      }
      
      // Debug: Check existing localStorage before processing
      console.log('Existing localStorage before processing:');
      console.log('  skillsync_id_token:', localStorage.getItem('skillsync_id_token') ? 'EXISTS' : 'MISSING');
      console.log('  skillsync_token:', localStorage.getItem('skillsync_token') ? 'EXISTS' : 'MISSING');
      console.log('  skillsync_user:', localStorage.getItem('skillsync_user') ? 'EXISTS' : 'MISSING');
      
      // Store tokens from URL if present
      if (token && user) {
        console.log('📦 Tokens found in URL, processing from employee login...');
        
        try {
          // Parse and validate user data
          let urlUserData;
          try {
            urlUserData = JSON.parse(decodeURIComponent(user));
            console.log('User data from URL:', {
              id: urlUserData.id,
              username: urlUserData.username,
              first_name: urlUserData.first_name,
              last_name: urlUserData.last_name,
              department_name: urlUserData.department_name,
              company_id: urlUserData.company_id
            });
          } catch (e) {
            console.error('❌ Failed to parse user data:', e);
            throw new Error('Invalid user data in URL');
          }
          
          // Check if we already have complete user data from login response
          const existingUserData = localStorage.getItem('skillsync_user');
          let completeUserData = urlUserData;
          
          if (existingUserData) {
            try {
              const parsedExistingData = JSON.parse(existingUserData);
              console.log('Found existing user data with fields:', Object.keys(parsedExistingData));
              
              // If existing data has companyName, preserve it by merging
              if (parsedExistingData.companyName) {
                completeUserData = {
                  ...parsedExistingData,
                  ...urlUserData, // URL data takes precedence for basic fields
                  companyName: parsedExistingData.companyName // But preserve companyName
                };
                console.log('Preserved companyName from existing data:', parsedExistingData.companyName);
              }
            } catch (e) {
              console.warn('Failed to parse existing user data, using URL data only');
            }
          }
          
          // CRITICAL: Clear ALL old tokens BEFORE storing new ones
          console.log('🧹 Clearing ALL old tokens from localStorage...');
          localStorage.removeItem('skillsync_id_token');
          localStorage.removeItem('skillsync_access_token');
          localStorage.removeItem('skillsync_user');
          localStorage.removeItem('skillsync_token');
          localStorage.removeItem('skillsync_token_expires_at');
          localStorage.removeItem('skillsync_login_time');
          
          // Clean up any potential URL encoding issues
          let cleanToken = token;
          try {
            if (token.includes('%')) {
              cleanToken = decodeURIComponent(token);
              console.log('Token was URL encoded, decoded successfully');
            }
          } catch (error) {
            console.warn('Token decoding failed, using original:', error);
            cleanToken = token;
          }
          
          // Store new tokens SYNCHRONOUSLY
          console.log('💾 Storing new tokens in localStorage...');
          localStorage.setItem('skillsync_id_token', cleanToken);
          localStorage.setItem('skillsync_token', cleanToken); // Legacy compatibility
          localStorage.setItem('skillsync_access_token', cleanToken); // Additional compatibility
          localStorage.setItem('skillsync_user', JSON.stringify(completeUserData)); // Store complete user data
          
          // Calculate expiration (assume 1 hour if not specified)
          const expiresAt = Date.now() + (60 * 60 * 1000); // 1 hour
          localStorage.setItem('skillsync_token_expires_at', expiresAt.toString());
          localStorage.setItem('skillsync_login_time', Date.now().toString());
          
          // CRITICAL: Verify tokens were stored successfully
          console.log('✅ Verifying tokens were stored in localStorage...');
          const storedToken = localStorage.getItem('skillsync_id_token');
          const storedUser = localStorage.getItem('skillsync_user');
          
          console.log('Verification after storage:', {
            hasStoredToken: !!storedToken,
            hasStoredUser: !!storedUser,
            storedTokenPreview: storedToken ? storedToken.substring(0, 20) + '...' : 'null',
            storedUserData: storedUser ? 'PRESENT' : 'MISSING',
            completeUserDataFields: completeUserData ? Object.keys(completeUserData) : 'NONE'
          });
          
          if (!storedToken || !storedUser) {
            console.error('❌ CRITICAL: Tokens not found in localStorage after storage!');
            throw new Error('Failed to store authentication tokens');
          }
          
          console.log('✅ Tokens verified in localStorage - storage successful');
          
          // Clear URL parameters (no page reload)
          console.log('🧹 Clearing URL parameters...');
          window.history.replaceState(null, '', window.location.pathname);
          console.log('✅ URL parameters cleared');
          
        } catch (error) {
          console.error('❌ Error processing tokens from URL:', error);
          
          // Clear any partial state
          localStorage.removeItem('skillsync_id_token');
          localStorage.removeItem('skillsync_access_token');
          localStorage.removeItem('skillsync_user');
          localStorage.removeItem('skillsync_token');
          localStorage.removeItem('skillsync_token_expires_at');
          localStorage.removeItem('skillsync_login_time');
          
          // Clear URL parameters
          window.history.replaceState(null, '', window.location.pathname);
          
          // Redirect to login with error
          console.log('Redirecting to login due to URL processing error');
          window.location.href = 'http://localhost:5173/employee-login';
          return;
        }
      }
      
      // STEP 2: Check for existing tokens in localStorage
      console.log('Checking localStorage for existing tokens...');
      
      const finalToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
      console.log('Final token check:', finalToken ? 'FOUND' : 'NOT FOUND');
      
      if (!finalToken) {
        console.error('CRITICAL: No authentication tokens found');
        console.log('Redirecting to employee login');
        window.location.href = 'http://localhost:5173/employee-login';
        return;
      }
      
      console.log('✅ Valid token found, proceeding with initialization');

      const loadUserData = () => {
        try {
          const userData = localStorage.getItem('skillsync_user');
          console.log('Loading user data:', userData ? 'FOUND' : 'NOT FOUND');
          if (userData) {
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
            console.log('User loaded:', parsedUser);
            console.log('Available user fields:', Object.keys(parsedUser));
            console.log('Company-related fields:', {
              companyName: parsedUser.companyName,
              company_name: parsedUser.company_name,
              companyId: parsedUser.companyId,
              company_id: parsedUser.company_id
            });
            
            // Try to extract company name from any available field
            const companyName = parsedUser.companyName || parsedUser.company_name;
            if (companyName) {
              console.log('Setting company name from user data:', companyName);
              setProfileData(prev => ({
                ...prev,
                company_name: companyName
              }));
            } else {
              console.warn('No company name found in user data, will fetch using company ID');
              // We'll fetch company name using company ID in loadProfileData
            }
          }
        } catch (error) {
          console.error('Failed to load user data:', error);
        }
      };

      const loadProfileData = async () => {
        try {
          console.log('Making API call to /employee/profile...');
          const currentToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
          console.log('Token being used for API call:', {
            hasToken: !!currentToken,
            tokenPreview: currentToken ? `${currentToken.substring(0, 50)}...` : 'NONE',
            tokenLength: currentToken ? currentToken.length : 0
          });
          
          // First try a known working endpoint to test token validity
          console.log('Testing token with /employee/pulse-cards endpoint first...');
          try {
            const testResponse = await apiFetch('/employee/pulse-cards');
            const testData = await testResponse.json();
            console.log('Token test with pulse-cards:', testData.success ? 'SUCCESS' : 'FAILED');
          } catch (testError) {
            console.error('Token test failed:', testError);
            return; // Don't proceed if token test fails
          }
          
          // Try to get company name using company profile endpoint
          const userData = localStorage.getItem('skillsync_user');
          let companyName = 'SkillSync Company'; // Default fallback
          
          if (userData) {
            try {
              const parsedUser = JSON.parse(userData);
              const companyId = parsedUser.company_id || parsedUser.companyId;
              
              console.log('User data for company name fetch:', {
                hasUserData: !!userData,
                companyId: companyId,
                allUserFields: Object.keys(parsedUser)
              });
              
              if (companyId) {
                console.log('Fetching company name using company ID:', companyId);
                try {
                  // Use the company profile endpoint to get company name
                  const companyResponse = await apiFetch('/api/company/profile');
                  const companyData = await companyResponse.json();
                  
                  console.log('Company profile API response:', companyData);
                  
                  // Handle different possible response structures
                  if (companyData.success) {
                    // Try different possible paths for company name
                    const name = companyData.data?.name || 
                                companyData.data?.company_name || 
                                companyData.company?.name ||
                                companyData.name;
                    
                    if (name) {
                      companyName = name;
                      console.log('✅ Successfully fetched company name:', companyName);
                    } else {
                      console.warn('Company profile API response structure:', JSON.stringify(companyData, null, 2));
                      console.warn('Company name not found in expected fields, using fallback');
                    }
                  } else {
                    console.warn('Company profile API returned success: false, using fallback');
                  }
                } catch (companyError) {
                  console.error('Failed to fetch company profile:', companyError);
                  console.log('Using fallback company name due to API error');
                }
              } else {
                console.warn('No company ID found in user data, cannot fetch company name');
                console.log('Available user fields:', Object.keys(parsedUser));
              }
            } catch (e) {
              console.error('Failed to parse user data for company ID:', e);
            }
          } else {
            console.warn('No user data found in localStorage');
          }
          
          // Set company name first
          setProfileData(prev => ({
            ...prev,
            company_name: companyName
          }));
          
          // Try to load employee profile data
          try {
            const response = await apiFetch('/employee/profile');
            const data = await response.json();
            
            console.log('Profile API response success:', data.success);
            if (data.success && data.data) {
              setProfileData(prev => ({
                ...prev,
                ...data.data,
                company_name: companyName // Ensure company name is preserved
              }));
              console.log('Profile data loaded:', data.data);
            }
          } catch (profileError) {
            console.error('Failed to load employee profile data:', profileError);
            console.log('Using fallback profile data');
            
            setProfileData(prev => ({
              ...prev,
              company_name: companyName,
              capacity_percentage: 75,
              reward_points: 1250,
              ai_verification_progress: 85
            }));
          }
        } catch (error) {
          console.error('Failed to load profile data:', error);
          // Don't let API service redirect - we'll handle it here
          console.log('Profile endpoint failed, using fallback data');
          
          setProfileData(prev => ({
            ...prev,
            company_name: 'SkillSync Company',
            capacity_percentage: 75,
            reward_points: 1250,
            ai_verification_progress: 85
          }));
        }
      };

      const loadBadgeCounts = async () => {
        try {
          console.log('Loading badge counts...');
          let myTasksCount = 0;
          let jobBoardCount = 0;
          let aiPulseCount = 0;

          // Load My Tasks count - handle API failure gracefully
          try {
            const tasksResponse = await apiFetch('/employee/tasks/my');
            const tasksData = await tasksResponse.json();
            myTasksCount = tasksData.success && tasksData.data ? tasksData.data.length : 0;
          } catch (error) {
            console.warn('Failed to load My Tasks count, using default:', error instanceof Error ? error.message : String(error));
            myTasksCount = 0;
          }

          // Load Job Board count - handle API failure gracefully
          try {
            const jobBoardResponse = await apiFetch('/employee/tasks');
            const jobBoardData = await jobBoardResponse.json();
            jobBoardCount = jobBoardData.success && jobBoardData.count ? jobBoardData.count : 0;
          } catch (error) {
            console.warn('Failed to load Job Board count, using default:', error instanceof Error ? error.message : String(error));
            jobBoardCount = 0;
          }

          // Load AI Pulse count - this one works
          try {
            const pulseResponse = await apiFetch('/employee/pulse-cards');
            const pulseData = await pulseResponse.json();
            aiPulseCount = pulseData.success && pulseData.data ? 
              pulseData.data.filter((card: any) => !card.dismissed).length : 0;
          } catch (error) {
            console.warn('Failed to load AI Pulse count, using default:', error instanceof Error ? error.message : String(error));
            aiPulseCount = 0;
          }

          setBadgeCounts({
            myTasks: myTasksCount,
            jobBoard: jobBoardCount,
            aiPulse: aiPulseCount
          });
          console.log('Badge counts loaded:', { myTasksCount, jobBoardCount, aiPulseCount });
        } catch (error) {
          console.error('Failed to load badge counts:', error);
          // Set default values instead of letting API service redirect
          setBadgeCounts({
            myTasks: 0,
            jobBoard: 0,
            aiPulse: 0
          });
        }
      };

      // Load data sequentially with proper error handling
      loadUserData();
      
      // Wait for token storage to complete before making API calls
      setTimeout(async () => {
        // Double-check tokens are available before making API calls
        const verifyToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
        console.log('Pre-API token verification:', {
          hasToken: !!verifyToken,
          tokenPreview: verifyToken ? `${verifyToken.substring(0, 20)}...` : 'NONE',
          localStorage: {
            id_token: !!localStorage.getItem('skillsync_id_token'),
            legacy_token: !!localStorage.getItem('skillsync_token'),
            access_token: !!localStorage.getItem('skillsync_access_token'),
            user: !!localStorage.getItem('skillsync_user')
          }
        });
        
        if (verifyToken) {
          console.log('✅ Token verified, proceeding with API calls');
          await loadProfileData();
          await loadBadgeCounts();
        } else {
          console.error('❌ No token available for API calls - this should not happen');
          // Redirect to login if no token found
          window.location.href = 'http://localhost:5173/employee-login';
          return;
        }
        
        setSidebarAnimated(true);
        console.log('=== DASHBOARD INITIALIZATION COMPLETE ===');
      }, 1000); // Increased delay to ensure token processing completes
    };
    
    initializeDashboard();
  }, []);

  // Calculate AI progress - hide indicator if progress is 100 or absent
  const aiProgress = profileData.ai_verification_progress ?? 100;

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Sidebar */}
      <aside
        className={`w-[220px] bg-[#0a0a0a] fixed h-screen flex flex-col transition-all ${
          sidebarAnimated ? 'animate-slide-in-left' : 'opacity-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/[0.07] flex items-center justify-center">
          <img 
            src="/skillsync_White.png" 
            alt="SkillSync" 
            className="h-[168px] w-auto object-contain"
          />
        </div>
        
        {/* Profile Card */}
        <div className="p-4 border-b border-white/[0.07]">
          <div className="flex flex-col items-start gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-gray-400 to-gray-600" />
            <div>
              <div className="text-white text-[15px] font-[700]">
                {user ? `${user.first_name} ${user.last_name.charAt(0)}.` : 'Loading...'}
              </div>
              <div className="text-[12px] font-[500]" style={{ color: 'rgba(255,255,255,0.4)' }}>
                {user?.department_name || 'Loading...'}
              </div>
              <div className="text-[11px] font-[500]" style={{ color: 'rgba(255,255,255,0.3)' }}>
                {profileData.company_name || 'Loading...'}
              </div>
            </div>
            {/* Capacity Bar */}
            <div className="w-full">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-white/40">
                  {profileData.capacity_percentage ? `${profileData.capacity_percentage}% capacity` : 'Loading...'}
                </span>
                <span className="text-white/60 font-[700]">
                  {profileData.reward_points ? `${profileData.reward_points.toLocaleString()} pts` : 'Loading...'}
                </span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white/90 capacity-bar-fill" 
                  style={{ width: `${profileData.capacity_percentage || 0}%` }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 overflow-y-auto custom-scrollbar">
          <div className="space-y-1">
            {NAV_ITEMS.map((item, index) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-nav text-left animate-fade-up ${
                    active
                      ? 'bg-white/12'
                      : 'text-white/40 hover:bg-white/[0.06] hover:text-white/90'
                  }`}
                  style={{ animationDelay: `${50 * (index + 1)}ms` }}
                >
                  <Icon weight="bold" size={20} className={active ? 'text-white' : ''} />
                  <span className={`text-sm font-[500] ${active ? 'text-white' : ''}`}>
                    {item.label}
                  </span>
                  {(item.badgeKey ? badgeCounts[item.badgeKey] : item.badge) > 0 && (
                    <span className="ml-auto bg-white text-[#0a0a0a] text-[10px] font-[700] px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                      {item.badgeKey ? badgeCounts[item.badgeKey] : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* INTELLIGENCE Section */}
          <div className="mt-6">
            <div className="px-3 mb-2">
              <span className="text-[10px] font-[700] uppercase tracking-[2px] text-white/30">
                Intelligence
              </span>
            </div>
            <div className="space-y-1">
              {INTELLIGENCE_ITEMS.map((item, index) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-nav text-left animate-fade-up ${
                      active
                        ? 'bg-white/12'
                        : 'text-white/40 hover:bg-white/[0.06] hover:text-white/90'
                    }`}
                    style={{ animationDelay: `${50 * (NAV_ITEMS.length + index + 1)}ms` }}
                  >
                    <Icon weight="bold" size={20} className={active ? 'text-white' : ''} />
                    <span className={`text-sm font-[500] ${active ? 'text-white' : ''}`}>
                      {item.label}
                    </span>
                    {(item.badgeKey ? badgeCounts[item.badgeKey] : item.badge) > 0 && (
                      <span className="ml-auto bg-white text-[#0a0a0a] text-[10px] font-[700] px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                        {item.badgeKey ? badgeCounts[item.badgeKey] : item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/[0.07] my-3" />

          <button
            onClick={() => navigate('/dashboard/settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-nav text-left ${
              isActive('/dashboard/settings')
                ? 'bg-white/12 text-white'
                : 'text-white/40 hover:bg-white/[0.06] hover:text-white/90'
            }`}
          >
            <Gear weight="bold" size={20} />
            <span className="text-sm font-[500]">Settings</span>
          </button>
        </nav>

        {/* AI Progress Notification */}
        {aiProgress < 100 && (
          <div className="m-3 p-3 bg-white/[0.06] rounded-lg border border-white/10 animate-pulse-slow">
            <div className="flex items-start gap-2 mb-2">
              <Brain weight="bold" size={16} className="text-white/60 mt-0.5" />
              <div>
                <div className="text-white text-xs font-[500]">AI analyzing your</div>
                <div className="text-white text-xs font-[500]">skills...</div>
              </div>
            </div>
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/60 transition-all duration-300"
                style={{ width: `${aiProgress}%` }}
              />
            </div>
            <div className="text-white/40 text-[10px] mt-1">{aiProgress}%</div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <main className="ml-[220px] flex-1 p-8 custom-scrollbar overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-8">
          {/* Company Name */}
          <div className="flex-1 text-center">
            <h2 className="text-[24px] font-[800] text-[#0a0a0a]" style={{ letterSpacing: '-0.5px' }}>
              {profileData.company_name || 'Loading...'}
            </h2>
          </div>
          
          {/* Right Side Actions */}
          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-gray-50 rounded-lg transition-all">
              <Bell weight="bold" size={24} className="text-[#0a0a0a]" />
              {notificationCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#dc2626] text-white text-[10px] font-[700] w-5 h-5 rounded-full flex items-center justify-center animate-badge-bounce">
                  {notificationCount}
                </span>
              )}
            </button>
            
            {/* Profile Dropdown */}
            <ProfileDropdown user={user} profileData={profileData} />
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}