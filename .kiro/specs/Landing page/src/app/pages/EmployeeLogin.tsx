import { useState } from "react";
import { Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { 
  Buildings, 
  User as PhosphorUser,
  LockKey,
  Lightning,
  CheckCircle,
  ShieldCheck
} from "phosphor-react";
import HowItWorksSteps from "../components/HowItWorksSteps";
import { authService } from "../../services/authService";

export function EmployeeLogin() {
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [loginForm, setLoginForm] = useState({
    orgCode: "",
    username: "",
    password: "",
    rememberOrgCode: false
  });

  // Field-level validation states
  const [fieldErrors, setFieldErrors] = useState({
    orgCode: "",
    username: "",
    password: ""
  });

  const [fieldTouched, setFieldTouched] = useState({
    orgCode: false,
    username: false,
    password: false
  });

  const [fieldValid, setFieldValid] = useState({
    orgCode: false,
    username: false,
    password: false
  });

  // Field blur handlers for validation
  const handleOrgCodeBlur = () => {
    setFieldTouched({ ...fieldTouched, orgCode: true });
    if (!loginForm.orgCode) {
      setFieldErrors({ ...fieldErrors, orgCode: "Organization code is required" });
      setFieldValid({ ...fieldValid, orgCode: false });
    } else {
      setFieldErrors({ ...fieldErrors, orgCode: "" });
      setFieldValid({ ...fieldValid, orgCode: true });
    }
  };

  const handleUsernameBlur = () => {
    setFieldTouched({ ...fieldTouched, username: true });
    if (!loginForm.username) {
      setFieldErrors({ ...fieldErrors, username: "Username is required" });
      setFieldValid({ ...fieldValid, username: false });
    } else {
      setFieldErrors({ ...fieldErrors, username: "" });
      setFieldValid({ ...fieldValid, username: true });
    }
  };

  const handlePasswordBlur = () => {
    setFieldTouched({ ...fieldTouched, password: true });
    if (!loginForm.password) {
      setFieldErrors({ ...fieldErrors, password: "Password is required" });
      setFieldValid({ ...fieldValid, password: false });
    } else {
      setFieldErrors({ ...fieldErrors, password: "" });
      setFieldValid({ ...fieldValid, password: true });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError("");
    
    try {
      if (loginForm.rememberOrgCode) {
        localStorage.setItem("rememberedOrgCode", loginForm.orgCode);
      }
      
      const result = await authService.employeeLogin(
        loginForm.orgCode,
        loginForm.username,
        loginForm.password
      );
      
      console.log('LOGIN RESULT:', JSON.stringify(result, null, 2));
      
      if (result.challenge === 'NEW_PASSWORD_REQUIRED') {
        sessionStorage.setItem('employee_challenge_session', result.session);
        sessionStorage.setItem('employee_challenge_username', loginForm.username);
        window.location.href = 'http://localhost:5175/set-password';
        return;
      }
      
      // Tokens are already stored by authService.employeeLogin()
      // Use the redirect URL from the response which now includes tokens
      if (result.success && result.data?.routing?.redirect) {
        console.log('Redirecting to:', result.data.routing.redirect);
        window.location.href = result.data.routing.redirect;
      } else {
        setLoginError(result.message || 'Login failed. Please try again.');
      }
      
    } catch (err: any) {
      console.error('Login error:', err);
      const message = err.response?.data?.error?.message || 'Invalid credentials. Please try again.';
      setLoginError(message);
    } finally {
      setLoading(false);
    }
  };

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
          
          {/* LEFT BLACK PANEL - Logo & Workflow */}
          <div className="flex-1 bg-black flex flex-col items-center justify-start pt-6 px-6 relative">
            {/* Large Logo */}
            <div className="flex items-center justify-center mb-1">
              <img 
                src="/skillsync_White.png" 
                alt="SkillSync Logo" 
                className="w-[270px] h-[210px] object-contain"
              />
            </div>
            
            {/* Workflow Component */}
            <div className="mt-0 transform scale-[1.2] origin-top">
              <HowItWorksSteps />
            </div>
            
            {/* Back Home Button - At Bottom */}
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
            <div className="form-fade flex-1">
              <h1 className="text-[32px] font-bold text-gray-900 mb-2 tracking-tight">Employee Portal</h1>
              <p className="text-[15px] text-gray-600 mb-8 font-medium">Sign in to access your task marketplace</p>

              {loginError && (
                <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-700 text-sm font-medium">{loginError}</p>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                {/* Organization Code */}
                <div>
                  <label className="block text-[14px] font-bold text-gray-800 mb-2">Organization Code</label>
                  <div className="relative">
                    <Buildings 
                      size={20} 
                      weight="duotone"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      required
                      value={loginForm.orgCode}
                      onChange={(e) => setLoginForm({ ...loginForm, orgCode: e.target.value.toUpperCase() })}
                      onBlur={handleOrgCodeBlur}
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400 uppercase tracking-wider"
                      placeholder="TECH-8921"
                      maxLength={20}
                    />
                  </div>
                  {fieldTouched.orgCode && fieldErrors.orgCode && (
                    <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.orgCode}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Don't have a code? Contact your company administrator.
                  </p>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-[14px] font-bold text-gray-800 mb-2">Username</label>
                  <div className="relative">
                    <PhosphorUser 
                      size={20} 
                      weight="duotone"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      required
                      value={loginForm.username}
                      onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                      onBlur={handleUsernameBlur}
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-[15px] outline-none bg-white text-gray-900 transition-all duration-200 focus:border-gray-900 focus:shadow-sm font-medium placeholder:text-gray-400"
                      placeholder="john.doe"
                    />
                  </div>
                  {fieldTouched.username && fieldErrors.username && (
                    <p className="text-red-600 text-xs mt-2 font-medium">{fieldErrors.username}</p>
                  )}
                </div>

                {/* Password */}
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
                      onBlur={handlePasswordBlur}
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
                    <input 
                      type="checkbox" 
                      checked={loginForm.rememberOrgCode}
                      onChange={(e) => setLoginForm({ ...loginForm, rememberOrgCode: e.target.checked })}
                      className="w-[16px] h-[16px] accent-gray-900 cursor-pointer" 
                    />
                    Remember Organization Code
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
                      Sign In to Portal
                      <ArrowLeft className="w-5 h-5 rotate-180" />
                    </>
                  )}
                </button>

                {/* Help Section */}
                <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                  <p className="text-sm font-semibold text-gray-900 mb-1">Need help?</p>
                  <p className="text-sm text-gray-600">
                    If you forgot your password or username, please contact your company administrator to reset your credentials.
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* RIGHT PANEL - Dark Branded Panel */}
          <div className="diag-pattern flex-1 bg-[#0a0a0a] flex flex-col p-11 justify-center relative overflow-hidden">
            {/* Center Content */}
            <div className="flex flex-col justify-center gap-12">
              <div>
                <h2 className="text-[38px] font-bold text-white leading-tight mb-3.5">
                  Your Skills.<br />
                  Your Growth.<br />
                  <span className="text-gray-400">Your Opportunities.</span>
                </h2>
                <p className="text-[21px] text-gray-500 leading-relaxed max-w-[480px]">
                  Access the internal task marketplace, track your workload balance, and let AI match you with the right opportunities.
                </p>
              </div>

              {/* Dashboard Mockup */}
              <div className="bg-gray-900 border-2 border-white/10 rounded-2xl p-6 rotate-[-1.5deg] shadow-[0_32px_80px_rgba(0,0,0,0.6)] w-full max-w-[570px]">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-white text-[16px] font-bold tracking-[1.5px]">MY TASKS</span>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                </div>

                {/* Task cards */}
                {[
                  { title: "Build API Middleware", tech: "Node.js · AWS Lambda", hours: "16hrs", priority: "HIGH", color: "#ef4444" },
                  { title: "Design User Dashboard", tech: "Figma · React", hours: "12hrs", priority: "MED", color: "#f59e0b" },
                  { title: "Write Unit Tests", tech: "Jest · TypeScript", hours: "8hrs", priority: "LOW", color: "#22c55e" }
                ].map((task, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 mb-2 flex items-center justify-between">
                    <div>
                      <div className="text-[15px] font-bold text-gray-900">{task.title}</div>
                      <div className="text-[13px] text-gray-600 mt-0.5">{task.tech} · {task.hours}</div>
                    </div>
                    <span 
                      className="text-[13px] text-white rounded px-2 py-1 font-bold"
                      style={{ backgroundColor: task.color }}
                    >
                      {task.priority}
                    </span>
                  </div>
                ))}

                {/* Progress bar */}
                <div className="mt-4 bg-[#1a1a1a] rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[13px] text-gray-400">Weekly Capacity</span>
                    <span className="text-[15px] font-bold text-white">36 / 40 hrs</span>
                  </div>
                  <div className="h-[6px] bg-gray-700 rounded-sm">
                    <div 
                      className="h-full rounded-sm bg-green-500 transition-all duration-1000"
                      style={{ width: '90%' }}
                    />
                  </div>
                </div>
              </div>

              {/* Stat Pills with Phosphor Icons */}
              <div className="flex gap-4 flex-wrap">
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <Lightning size={28} weight="duotone" className="text-yellow-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">24</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Tasks Completed</div>
                  </div>
                </div>
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <CheckCircle size={28} weight="duotone" className="text-green-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">98%</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Match Score</div>
                  </div>
                </div>
                <div className="bg-[#1a1a1a] border-2 border-[#2a2a2a] rounded-xl py-3 px-5 flex items-center gap-3">
                  <ShieldCheck size={28} weight="duotone" className="text-blue-400" />
                  <div>
                    <div className="text-[24px] font-bold text-white leading-none">12</div>
                    <div className="text-[15px] text-gray-500 mt-0.5">Skills Verified</div>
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
