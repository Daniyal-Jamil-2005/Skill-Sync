import { useState, useEffect } from "react";
import { Check, Copy, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { 
  EnvelopeSimple, 
  LockKey, 
  Buildings, 
  Phone as PhosphorPhone,
  CaretDown,
  House,
  ShieldCheck,
  MagnifyingGlass,
  Lightning,
  CheckCircle,
  Users
} from "phosphor-react";
import { authService } from "../../services/authService";
import HowItWorksSteps from "../components/HowItWorksSteps";

export function CompanyAuth() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("signup"); // Start with signup
  const [showOrgCode, setShowOrgCode] = useState(false);
  const [generatedOrgCode, setGeneratedOrgCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [signupError, setSignupError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  // Field-level validation states
  const [fieldErrors, setFieldErrors] = useState({
    email: "",
    password: "",
    companyName: "",
    adminEmail: "",
    signupPassword: "",
    confirmPassword: "",
    phoneNumber: "",
    industries: "",
    companySize: ""
  });

  const [fieldTouched, setFieldTouched] = useState({
    email: false,
    password: false,
    companyName: false,
    adminEmail: false,
    signupPassword: false,
    confirmPassword: false,
    phoneNumber: false,
    industries: false,
    companySize: false
  });

  const [fieldValid, setFieldValid] = useState({
    email: false,
    password: false,
    companyName: false,
    adminEmail: false,
    signupPassword: false,
    confirmPassword: false,
    phoneNumber: false,
    industries: false,
    companySize: false
  });

  // Check if redirected due to session expiration
  useState(() => {
    const expired = localStorage.getItem('session_expired');
    if (expired === 'true') {
      setSessionExpired(true);
      localStorage.removeItem('session_expired');
      // Clear the message after 5 seconds
      setTimeout(() => setSessionExpired(false), 5000);
    }
  });

  // Form states
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });

  const [signupForm, setSignupForm] = useState({
    companyName: "",
    adminEmail: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    countryCode: "+1",
    industries: [] as string[],
    companySize: "",
    termsAccepted: false
  });

  const [industryDropdownOpen, setIndustryDropdownOpen] = useState(false);

  const INDUSTRIES = [
    { value: "technology", label: "Technology & Software" },
    { value: "healthcare", label: "Healthcare & Medical" },
    { value: "food_beverage", label: "Food & Beverage" },
    { value: "retail", label: "Retail & E-commerce" },
    { value: "finance", label: "Finance & Banking" },
    { value: "construction", label: "Construction & Engineering" },
    { value: "education", label: "Education & Training" },
    { value: "marketing", label: "Marketing & Creative Agency" },
    { value: "logistics", label: "Logistics & Supply Chain" },
    { value: "manufacturing", label: "Manufacturing" },
    { value: "hospitality", label: "Hospitality & Tourism" },
    { value: "legal", label: "Legal & Professional Services" },
    { value: "nonprofit", label: "Non-profit & Government" },
    { value: "other", label: "Other (custom setup)" },
  ];

  const toggleIndustry = (value: string) => {
    const current = signupForm.industries;
    const updated = current.includes(value)
      ? current.filter(i => i !== value)
      : [...current, value];
    setSignupForm({ ...signupForm, industries: updated });
    setFieldErrors({ ...fieldErrors, industries: updated.length === 0 ? "Select at least one industry" : "" });
    setFieldValid({ ...fieldValid, industries: updated.length > 0 });
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.industry-dropdown-container')) {
        setIndustryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Password strength tracking
  const [passwordStrength, setPasswordStrength] = useState({
    minLength: false,
    hasUpper: false,
    hasLower: false,
    hasNumber: false,
    hasSpecial: false
  });

  // Update password strength on password change
  const handlePasswordChange = (password: string) => {
    setSignupForm({ ...signupForm, password });
    setPasswordStrength({
      minLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    });
  };

  // Validation functions
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    // Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const minLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return minLength && hasUpper && hasLower && hasNumber && hasSpecial;
  };

  // Field blur handlers for validation
  const handleLoginEmailBlur = () => {
    setFieldTouched({ ...fieldTouched, email: true });
    if (!loginForm.email) {
      setFieldErrors({ ...fieldErrors, email: "Email is required" });
      setFieldValid({ ...fieldValid, email: false });
    } else if (!validateEmail(loginForm.email)) {
      setFieldErrors({ ...fieldErrors, email: "Invalid email format" });
      setFieldValid({ ...fieldValid, email: false });
    } else {
      setFieldErrors({ ...fieldErrors, email: "" });
      setFieldValid({ ...fieldValid, email: true });
    }
  };

  const handleLoginPasswordBlur = () => {
    setFieldTouched({ ...fieldTouched, password: true });
    if (!loginForm.password) {
      setFieldErrors({ ...fieldErrors, password: "Password is required" });
      setFieldValid({ ...fieldValid, password: false });
    } else {
      setFieldErrors({ ...fieldErrors, password: "" });
      setFieldValid({ ...fieldValid, password: true });
    }
  };

  const handleSignupFieldBlur = (field: string, value: string) => {
    setFieldTouched({ ...fieldTouched, [field]: true });
    
    let error = "";
    let isValid = false;

    switch (field) {
      case "companyName":
        if (!value) error = "Company name is required";
        else if (value.length < 2) error = "Company name must be at least 2 characters";
        else isValid = true;
        break;
      case "adminEmail":
        if (!value) error = "Email is required";
        else if (!validateEmail(value)) error = "Invalid email format";
        else isValid = true;
        break;
      case "signupPassword":
        if (!value) error = "Password is required";
        else if (!validatePassword(value)) error = "Password must be 8+ chars with uppercase, lowercase, number, and special character";
        else isValid = true;
        break;
      case "confirmPassword":
        if (!value) error = "Please confirm your password";
        else if (value !== signupForm.password) error = "Passwords do not match";
        else isValid = true;
        break;
      case "industries":
        if (!value) error = "Select at least one industry";
        else isValid = true;
        break;
      case "companySize":
        if (!value) error = "Company size is required";
        else isValid = true;
        break;
    }

    setFieldErrors({ ...fieldErrors, [field]: error });
    setFieldValid({ ...fieldValid, [field]: isValid });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError("");
    
    try {
      console.log('Sending login request');
      const response = await authService.companyLogin(loginForm.email, loginForm.password);
      console.log('Login response:', response);
      
      if (response.success) {
        console.log('=== Login Success ===');
        console.log('Tokens received:', {
          hasIdToken: !!response.data.idToken,
          hasAccessToken: !!response.data.accessToken,
          hasRefreshToken: !!response.data.refreshToken,
          expiresIn: response.data.expiresIn
        });
        
        // Tokens are already stored by authService.companyLogin() on port 5173
        // Now we need to pass them to dashboard on port 5174 via URL hash
        
        // Get tokens from localStorage (port 5173)
        const idToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
        const accessToken = localStorage.getItem('skillsync_access_token');
        const refreshToken = localStorage.getItem('skillsync_refresh_token');
        const expiresAt = localStorage.getItem('skillsync_token_expires_at');
        const userStr = localStorage.getItem('skillsync_user');
        
        // Verify tokens exist
        if (!idToken || !refreshToken || !userStr) {
          console.error('❌ CRITICAL: Tokens missing from localStorage after login!');
          setLoginError('Authentication error. Please try again.');
          setLoading(false);
          return;
        }
        
        console.log('✅ Tokens found, building redirect URL with hash');
        
        // Build URL with tokens in hash (for cross-origin transfer)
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
        console.log('🚀 Redirecting to dashboard with tokens in hash');
        console.log('📍 Dashboard URL:', dashboardUrl);
        
        // Use setTimeout(0) to ensure redirect happens AFTER React finishes current render
        // This prevents React state updates from interfering with navigation
        setTimeout(() => {
          console.log('⏰ Executing redirect NOW...');
          window.location.href = dashboardUrl;
        }, 0);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      console.error('Error response:', err.response);
      
      let errorMessage = "Login failed. Please try again.";
      
      if (err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`;
      }
      
      setLoginError(errorMessage);
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSignupError("");
    
    try {
      console.log('Sending signup request:', signupForm);
      const response = await authService.companySignup(signupForm);
      console.log('Signup response:', response);
      
      if (response.success) {
        // Backend doesn't return tokens on signup, only orgCode
        // We need to automatically log in the user with their credentials
        console.log('Signup successful, now logging in automatically...');
        
        try {
          const loginResponse = await authService.companyLogin(signupForm.adminEmail, signupForm.password);
          console.log('Auto-login response:', loginResponse);
          
          if (loginResponse.success) {
            // Tokens are now stored by authService.companyLogin()
            setGeneratedOrgCode(response.data.orgCode);
            setShowOrgCode(true);
          } else {
            // Login failed after signup - show error
            setSignupError('Account created but auto-login failed. Please log in manually.');
          }
        } catch (loginErr: any) {
          console.error('Auto-login error:', loginErr);
          setSignupError('Account created but auto-login failed. Please log in manually.');
        }
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      console.error('Error response:', err.response);
      console.error('Error response data:', err.response?.data);
      
      let errorMessage = "Signup failed. Please try again.";
      
      if (err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`;
      }
      
      setSignupError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyOrgCode = () => {
    navigator.clipboard.writeText(generatedOrgCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#000000" }}>
        <div className="relative z-10 max-w-md w-full mx-6 text-center">
          <div className="bg-white rounded-2xl p-12 space-y-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            
            <h2 className="text-4xl font-black text-gray-900">
              Success!
            </h2>
            
            <p className="text-lg text-gray-600">
              Redirecting to your dashboard...
            </p>
            
            <Loader2 className="w-8 h-8 animate-spin text-gray-900 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  if (showOrgCode) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#000000" }}>
        <div className="relative z-10 max-w-2xl w-full mx-6">
          <div className="bg-white rounded-2xl p-12 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            
            <h2 className="text-4xl font-black text-gray-900">
              Welcome to SkillSync!
            </h2>
            
            <p className="text-lg text-gray-600">
              Your company has been successfully registered.
            </p>
            
            <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-8 space-y-4">
              <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Your Organization Code
              </p>
              <div className="flex items-center justify-center gap-4">
                <code className="text-4xl font-bold text-gray-900 tracking-wider">
                  {generatedOrgCode}
                </code>
                <button
                  onClick={copyOrgCode}
                  className="p-3 rounded-lg bg-gray-900 hover:bg-gray-800 transition-colors"
                >
                  {copiedCode ? (
                    <Check className="w-5 h-5 text-white" />
                  ) : (
                    <Copy className="w-5 h-5 text-white" />
                  )}
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Save this code securely. Your employees will need it to log in.
              </p>
            </div>
            
            <div className="pt-6">
              {!onboardingComplete ? (
                <button
                  onClick={() => {
                    console.log('=== Navigating to Onboarding ===');
                    
                    // Navigate to onboarding wizard
                    window.location.href = '/onboarding';
                  }}
                  className="px-8 py-4 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
                >
                  Continue Setup →
                </button>
              ) : (
                <button
                  onClick={() => {
                    console.log('=== Redirecting to Dashboard ===');
                    
                    // Get tokens from localStorage (port 5173)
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
                      hasUser: !!userStr,
                      idTokenPreview: idToken ? idToken.substring(0, 20) + '...' : 'null'
                    });
                    
                    // Verify required tokens exist
                    if (!idToken || !refreshToken || !userStr) {
                      console.error('❌ CRITICAL: Tokens missing from localStorage after signup!');
                      console.error('This should never happen. Tokens were stored in authService.companySignup()');
                      setSignupError('Authentication error. Please try logging in.');
                      setShowOrgCode(false);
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
                    console.log('URL preview:', dashboardUrl.substring(0, 50) + '...');
                    
                    window.location.href = dashboardUrl;
                  }}
                  className="px-8 py-4 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
                >
                  Go to Admin Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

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
        
        /* Custom Select Styling */
        .custom-select {
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
          background-image: none;
          cursor: pointer;
          position: relative;
          transition: all 0.2s ease;
        }
        
        .custom-select:hover {
          background-color: rgba(0, 0, 0, 0.02);
          border-color: rgba(0, 0, 0, 0.4);
        }
        
        /* Force black hover on options - WebKit browsers */
        .custom-select option {
          padding: 10px;
          background-color: white;
          color: #1f2937;
        }
        
        .custom-select option:hover,
        .custom-select option:focus {
          background: rgba(0, 0, 0, 0.08) !important;
          background-color: rgba(0, 0, 0, 0.08) !important;
          color: #000000 !important;
        }
        
        /* Firefox */
        @-moz-document url-prefix() {
          .custom-select option:hover {
            background-color: rgba(0, 0, 0, 0.08) !important;
          }
        }
        
        /* Webkit specific */
        @media screen and (-webkit-min-device-pixel-ratio:0) {
          .custom-select option:hover {
            background: linear-gradient(rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.08));
          }
        }
        
        .select-wrapper {
          position: relative;
        }
        
        .select-icon {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
          transition: all 0.2s ease;
        }
        
        .select-wrapper:hover .select-icon {
          color: rgba(0, 0, 0, 0.8);
          transform: translateY(-50%) rotate(180deg);
        }
        
        .custom-select:focus + .select-icon {
          color: rgba(0, 0, 0, 0.9);
          transform: translateY(-50%) rotate(180deg);
        }
        
        /* Override browser default blue highlight */
        .custom-select option:checked {
          background: rgba(0, 0, 0, 0.12) linear-gradient(0deg, rgba(0, 0, 0, 0.12) 0%, rgba(0, 0, 0, 0.12) 100%);
          color: #000000;
        }
        
        .custom-select:focus option:checked {
          background: rgba(0, 0, 0, 0.12);
        }
      `}</style>
      
      <div className="min-h-screen bg-black flex items-center justify-center p-0">
        <div className="flex w-full max-w-[1800px] h-[calc(100vh-40px)] my-5 rounded-2xl overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.8)]">
          
          {/* LEFT BLACK PANEL - Logo & Workflow */}
          <div className="flex-1 bg-black flex flex-col items-center justify-start pt-6 px-6 relative">
            {/* Large Logo - Increased Size */}
            <div className="flex items-center justify-center mb-1">
              <img 
                src="/skillsync_White.png" 
                alt="SkillSync Logo" 
                className="w-[270px] h-[210px] object-contain"
              />
            </div>
            
            {/* Workflow Component - Reduced top margin and increased size */}
            <div className="mt-0 transform scale-[1.2] origin-top">
              <HowItWorksSteps />
            </div>
            
            {/* Back Home Button - At Bottom with reduced margin */}
            <div className="mt-auto mb-6 w-full max-w-[280px]">
              <button
                onClick={() => window.location.href = '/'}
                className="group w-full px-6 py-4 bg-white text-black rounded-xl font-bold text-base flex items-center justify-center gap-3 transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_30px_rgba(255,255,255,0.3)] active:scale-95"
                style={{
                  animation: 'fadeInUp 0.6s ease-out 0.3s both'
                }}
              >
                <ArrowLeft className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-1" />
                <span className="tracking-wide">BACK TO HOME</span>
              </button>
            </div>
          </div>
          
          {/* CENTER PANEL - White Form Panel */}
          <div className="flex-[0_0_520px] bg-white flex flex-col p-11 overflow-y-auto max-h-full">
            {/* Session Expired Message */}
            {sessionExpired && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-700 text-sm font-semibold text-center">
                  ⏱️ Your session expired after 10 hours. Please login again.
                </p>
              </div>
            )}

            {/* LOGIN VIEW */}
            {activeTab === "login" && (
              <div className="form-fade flex-1">
                <h1 className="text-[32px] font-bold text-gray-900 mb-2 tracking-tight">Welcome Back</h1>
                <p className="text-[15px] text-gray-600 mb-8 font-medium">Sign in to your company account</p>

                {loginError && (
                  <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-red-700 text-sm font-medium">{loginError}</p>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="block text-[14px] font-bold text-gray-800 mb-2">Email Address</label>
                    <div className="relative">
                      <EnvelopeSimple 
                        size={20} 
                        weight="duotone"
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="email"
                        required
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                        onBlur={handleLoginEmailBlur}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                        placeholder="admin@company.com"
                      />
                    </div>
                    {fieldTouched.email && fieldErrors.email && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[14px] font-bold text-gray-800 mb-2">Password</label>
                    <div className="relative">
                      <LockKey 
                        size={20} 
                        weight="duotone"
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="password"
                        required
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        onBlur={handleLoginPasswordBlur}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                        placeholder="••••••••"
                      />
                    </div>
                    {fieldTouched.password && fieldErrors.password && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.password}</p>
                    )}
                  </div>

                  <div className="flex justify-between items-center pt-1 pb-2">
                    <label className="flex items-center gap-2.5 text-[14px] text-gray-700 cursor-pointer font-medium">
                      <input type="checkbox" className="w-[16px] h-[16px] accent-gray-900 cursor-pointer" />
                      Remember Me
                    </label>
                    <button
                      type="button"
                      className="text-[14px] text-gray-900 font-bold hover:underline transition-all"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-gray-900 text-white border-none rounded-xl text-[16px] font-bold cursor-pointer tracking-wide flex items-center justify-center gap-2.5 transition-all duration-200 hover:bg-gray-800 hover:shadow-lg disabled:opacity-80 disabled:cursor-not-allowed mt-6"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowLeft className="w-5 h-5 rotate-180" />
                      </>
                    )}
                  </button>

                  <div className="mt-6 text-center">
                    <span className="text-[14px] text-gray-600 font-medium">Don't have an account? </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("signup");
                        setLoginError("");
                      }}
                      className="text-[14px] font-bold text-gray-900 hover:underline bg-transparent border-none cursor-pointer transition-all"
                    >
                      Register Now
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* SIGNUP VIEW */}
            {activeTab === "signup" && (
              <div className="form-fade flex-1">
                <h1 className="text-[30px] font-bold text-gray-900 mb-2 tracking-tight">Create Company Account</h1>
                <p className="text-[15px] text-gray-600 mb-7 font-medium">Register your organization</p>

                {signupError && (
                  <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-red-700 text-sm font-medium">{signupError}</p>
                  </div>
                )}

                <form onSubmit={handleSignup} className="space-y-5">
                  <div>
                    <label className="block text-[14px] font-bold text-gray-800 mb-2">Company Name</label>
                    <div className="relative">
                      <Buildings 
                        size={20} 
                        weight="duotone"
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={signupForm.companyName}
                        onChange={(e) => setSignupForm({ ...signupForm, companyName: e.target.value })}
                        onBlur={(e) => handleSignupFieldBlur("companyName", e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                        placeholder="TechFlow Solutions"
                      />
                    </div>
                    {fieldTouched.companyName && fieldErrors.companyName && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.companyName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[14px] font-bold text-gray-800 mb-2">Admin Email</label>
                    <div className="relative">
                      <EnvelopeSimple 
                        size={20} 
                        weight="duotone"
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="email"
                        required
                        value={signupForm.adminEmail}
                        onChange={(e) => setSignupForm({ ...signupForm, adminEmail: e.target.value })}
                        onBlur={(e) => handleSignupFieldBlur("adminEmail", e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                        placeholder="admin@company.com"
                      />
                    </div>
                    {fieldTouched.adminEmail && fieldErrors.adminEmail && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.adminEmail}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[14px] font-bold text-gray-800 mb-2">Password</label>
                    <div className="relative">
                      <LockKey 
                        size={20} 
                        weight="duotone"
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={signupForm.password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        onBlur={(e) => handleSignupFieldBlur("signupPassword", e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                        placeholder="••••••••"
                      />
                    </div>
                    {fieldTouched.signupPassword && fieldErrors.signupPassword && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.signupPassword}</p>
                    )}
                    
                    {/* Password Strength Indicators */}
                    {signupForm.password && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-bold text-gray-700 mb-2">Password Requirements:</p>
                        <div className="grid grid-cols-2 gap-2">
                          <PasswordRequirement 
                            met={passwordStrength.minLength} 
                            text="8+ characters" 
                          />
                          <PasswordRequirement 
                            met={passwordStrength.hasUpper} 
                            text="Uppercase letter" 
                          />
                          <PasswordRequirement 
                            met={passwordStrength.hasNumber} 
                            text="Number" 
                          />
                          <PasswordRequirement 
                            met={passwordStrength.hasSpecial} 
                            text="Special character" 
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[14px] font-bold text-gray-800 mb-2">Confirm Password</label>
                    <div className="relative">
                      <ShieldCheck 
                        size={20} 
                        weight="duotone"
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={signupForm.confirmPassword}
                        onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                        onBlur={(e) => handleSignupFieldBlur("confirmPassword", e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                        placeholder="••••••••"
                      />
                    </div>
                    {fieldTouched.confirmPassword && fieldErrors.confirmPassword && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.confirmPassword}</p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[14px] font-bold text-gray-800 mb-2">
                        Industry <span className="text-gray-400 font-normal">(select all that apply)</span>
                      </label>
                      <div className="relative industry-dropdown-container">
                        {/* Trigger button */}
                        <button
                          type="button"
                          onClick={() => {
                            setIndustryDropdownOpen(!industryDropdownOpen);
                            setFieldTouched({ ...fieldTouched, industries: true });
                          }}
                          className={`w-full pl-4 pr-10 py-3.5 border-2 rounded-xl text-[15px] outline-none bg-white text-left cursor-pointer transition-all duration-200 font-medium flex items-center justify-between ${
                            fieldTouched.industries && fieldErrors.industries
                              ? 'border-red-400'
                              : industryDropdownOpen
                              ? 'border-gray-900'
                              : 'border-gray-200'
                          }`}
                        >
                          <span className={signupForm.industries.length === 0 ? 'text-gray-400' : 'text-gray-900'}>
                            {signupForm.industries.length === 0
                              ? 'Select industries...'
                              : signupForm.industries.length === 1
                              ? INDUSTRIES.find(i => i.value === signupForm.industries[0])?.label
                              : `${signupForm.industries.length} industries selected`}
                          </span>
                          <CaretDown
                            size={18}
                            weight="bold"
                            className={`text-gray-400 transition-transform duration-200 ${industryDropdownOpen ? 'rotate-180' : ''}`}
                          />
                        </button>

                        {/* Dropdown panel */}
                        {industryDropdownOpen && (
                          <div className="absolute z-50 w-full mt-1 bg-white border-2 border-gray-900 rounded-xl shadow-xl overflow-hidden">
                            <div className="max-h-[220px] overflow-y-auto py-1">
                              {INDUSTRIES.map(ind => (
                                <label
                                  key={ind.value}
                                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                                >
                                  <input
                                    type="checkbox"
                                    checked={signupForm.industries.includes(ind.value)}
                                    onChange={() => toggleIndustry(ind.value)}
                                    className="w-4 h-4 accent-gray-900 cursor-pointer flex-shrink-0"
                                  />
                                  <span className="text-[14px] font-medium text-gray-800">{ind.label}</span>
                                </label>
                              ))}
                            </div>
                            {signupForm.industries.length > 0 && (
                              <div className="border-t border-gray-100 px-4 py-2 bg-gray-50 flex items-center justify-between">
                                <span className="text-xs text-gray-500 font-medium">
                                  {signupForm.industries.length} selected
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSignupForm({ ...signupForm, industries: [] })}
                                  className="text-xs text-gray-500 hover:text-gray-900 font-semibold transition-colors"
                                >
                                  Clear all
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      {fieldTouched.industries && fieldErrors.industries && (
                        <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.industries}</p>
                      )}
                    </div>

                    <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block text-[14px] font-bold text-gray-800 mb-2">Company Size</label>
                      <div className="select-wrapper">
                        <select
                          required
                          value={signupForm.companySize}
                          onChange={(e) => setSignupForm({ ...signupForm, companySize: e.target.value })}
                          onBlur={(e) => handleSignupFieldBlur("companySize", e.target.value)}
                          className="custom-select w-full pl-4 pr-10 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 cursor-pointer transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium"
                          style={{ accentColor: '#1f2937' }}
                        >
                          <option value="" style={{ backgroundColor: 'white', color: '#6b7280' }}>Select...</option>
                          <option value="1-10" style={{ backgroundColor: 'white', color: '#111827' }}>1-10 employees</option>
                          <option value="11-50" style={{ backgroundColor: 'white', color: '#111827' }}>11-50 employees</option>
                          <option value="51-200" style={{ backgroundColor: 'white', color: '#111827' }}>51-200 employees</option>
                          <option value="201-500" style={{ backgroundColor: 'white', color: '#111827' }}>201-500 employees</option>
                          <option value="500+" style={{ backgroundColor: 'white', color: '#111827' }}>500+ employees</option>
                        </select>
                        <CaretDown 
                          size={18} 
                          weight="bold"
                          className="select-icon text-gray-400"
                        />
                      </div>
                      {fieldTouched.companySize && fieldErrors.companySize && (
                        <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.companySize}</p>
                      )}
                    </div>
                  </div>
                  </div>

                  <div>
                    <label className="block text-[14px] font-bold text-gray-800 mb-2">
                      Phone <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <div className="flex gap-2">
                      <div className="select-wrapper w-32">
                        <select
                          value={signupForm.countryCode}
                          onChange={(e) => setSignupForm({ ...signupForm, countryCode: e.target.value })}
                          className="custom-select w-full pl-3 pr-8 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 cursor-pointer transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium"
                          style={{ accentColor: '#1f2937' }}
                        >
                          <option value="+1" style={{ backgroundColor: 'white', color: '#111827' }}>🇺🇸 +1</option>
                          <option value="+44" style={{ backgroundColor: 'white', color: '#111827' }}>🇬🇧 +44</option>
                          <option value="+91" style={{ backgroundColor: 'white', color: '#111827' }}>🇮🇳 +91</option>
                          <option value="+86" style={{ backgroundColor: 'white', color: '#111827' }}>🇨🇳 +86</option>
                          <option value="+81" style={{ backgroundColor: 'white', color: '#111827' }}>🇯🇵 +81</option>
                          <option value="+49" style={{ backgroundColor: 'white', color: '#111827' }}>🇩🇪 +49</option>
                          <option value="+33" style={{ backgroundColor: 'white', color: '#111827' }}>🇫🇷 +33</option>
                          <option value="+61" style={{ backgroundColor: 'white', color: '#111827' }}>🇦🇺 +61</option>
                          <option value="+971" style={{ backgroundColor: 'white', color: '#111827' }}>🇦🇪 +971</option>
                          <option value="+92" style={{ backgroundColor: 'white', color: '#111827' }}>🇵🇰 +92</option>
                        </select>
                        <CaretDown 
                          size={16} 
                          weight="bold"
                          className="select-icon text-gray-400"
                        />
                      </div>
                      <div className="relative flex-1">
                        <PhosphorPhone 
                          size={20} 
                          weight="duotone"
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="tel"
                          pattern="[0-9\s\-\(\)]*"
                          value={signupForm.phoneNumber}
                          onChange={(e) => setSignupForm({ ...signupForm, phoneNumber: e.target.value })}
                          className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 text-[14px] text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={signupForm.termsAccepted}
                      onChange={(e) => setSignupForm({ ...signupForm, termsAccepted: e.target.checked })}
                      className="w-[16px] h-[16px] mt-0.5 accent-gray-900 flex-shrink-0 cursor-pointer"
                    />
                    <span className="font-medium">
                      I agree to the{" "}
                      <span className="text-gray-900 font-bold hover:underline cursor-pointer">Terms & Conditions</span>
                      {" "}and{" "}
                      <span className="text-gray-900 font-bold hover:underline cursor-pointer">Privacy Policy</span>
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-gray-900 text-white border-none rounded-xl text-[16px] font-bold cursor-pointer tracking-wide flex items-center justify-center gap-2.5 transition-all duration-200 hover:bg-gray-800 hover:shadow-lg disabled:opacity-80 disabled:cursor-not-allowed mt-6"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowLeft className="w-5 h-5 rotate-180" />
                      </>
                    )}
                  </button>

                  <div className="mt-5 text-center">
                    <span className="text-[14px] text-gray-600 font-medium">Already have an account? </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("login");
                        setSignupError("");
                      }}
                      className="text-[14px] font-bold text-gray-900 hover:underline bg-transparent border-none cursor-pointer transition-all"
                    >
                      Sign In
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* RIGHT PANEL - Dark Branded Panel */}
          <div className="diag-pattern flex-1 bg-[#0a0a0a] flex flex-col p-11 justify-center relative overflow-hidden">
            {/* Center Content */}
            <div className="flex flex-col justify-center gap-12">
              <div>
                <h2 className="text-[38px] font-bold text-white leading-tight mb-3.5">
                  Intelligent Work.<br />
                  Zero Burnout.<br />
                  <span className="text-gray-400">Every Task Executed.</span>
                </h2>
                <p className="text-[21px] text-gray-500 leading-relaxed max-w-[480px]">
                  AI-powered workforce management that verifies skills, matches talent, and assigns work with precision — powered by Amazon Nova & Bedrock.
                </p>
              </div>

              {/* Dashboard Mockup - 1.5x Size */}
              <div className="bg-gray-900 border-2 border-white/10 rounded-2xl p-6 rotate-[-1.5deg] shadow-[0_32px_80px_rgba(0,0,0,0.6)] w-full max-w-[570px]">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-white text-[16px] font-bold tracking-[1.5px]">SKILLSYNC DASHBOARD</span>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                </div>

                {/* Employee rows */}
                {[
                  { name: "David Chen", util: 89, match: 89, color: "#3b82f6", ai: true },
                  { name: "Sara Ahmed", util: 45, match: 45, color: "#22c55e", ai: false },
                  { name: "Ahmed Al-Rashid", util: 38, match: 95, color: "#22c55e", ai: false }
                ].map((emp, i) => (
                  <div key={i} className="bg-[#1a1a1a] rounded-xl p-4 mb-2 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-full bg-[#2a2a2a] flex items-center justify-center text-[15px] font-bold text-white">
                      {emp.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div className="flex-1">
                      <div className="text-[16px] font-semibold text-white mb-1.5">{emp.name}</div>
                      <div className="h-[5px] bg-gray-700 rounded-sm">
                        <div 
                          className="h-full rounded-sm transition-all duration-1000"
                          style={{ width: `${emp.util}%`, background: emp.color }}
                        />
                      </div>
                      <div className="text-[11px] text-gray-400 mt-1">Match: {emp.match}%</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[15px] font-bold" style={{ color: emp.color }}>{emp.util}%</span>
                      {emp.ai && (
                        <span className="text-[13px] bg-green-500 text-black rounded px-2 py-0.5 font-bold">
                          AI ✓
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {/* Task card */}
                <div className="bg-white rounded-xl p-4 mt-3 flex items-center justify-between">
                  <div>
                    <div className="text-[15px] font-bold text-gray-900">Build API Middleware</div>
                    <div className="text-[13px] text-gray-600 mt-0.5">Node.js · AWS Lambda · 16hrs</div>
                  </div>
                  <span className="text-[13px] bg-gray-900 text-white rounded px-2 py-1 font-bold">HIGH</span>
                </div>
              </div>

              {/* Stat Pills - 1.5x Size with Phosphor Icons */}
              <div className="flex gap-4 flex-wrap">
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <Lightning size={28} weight="duotone" className="text-yellow-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">94%</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Team Utilization</div>
                  </div>
                </div>
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <CheckCircle size={28} weight="duotone" className="text-green-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">12.4K</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Tasks Completed</div>
                  </div>
                </div>
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <ShieldCheck size={28} weight="duotone" className="text-blue-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">100%</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Burnout Prevention</div>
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

// Password Requirement Indicator Component
function PasswordRequirement({ met, text }: { met: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <div 
        className={`w-4 h-4 rounded-full flex items-center justify-center transition-all duration-200 ${
          met ? 'bg-green-500' : 'bg-gray-200'
        }`}
      >
        {met && (
          <Check className="w-3 h-3 text-white" />
        )}
      </div>
      <span className={`text-xs transition-colors duration-200 ${
        met ? 'text-green-700 font-semibold' : 'text-gray-500'
      }`}>
        {text}
      </span>
    </div>
  );
}
