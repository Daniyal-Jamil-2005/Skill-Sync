import { Building2, User } from "lucide-react";

export function ChoosePathSection() {
  return (
    <section id="choose-path" style={{ backgroundColor: "#FFFFFF" }} className="py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Company Panel */}
          <div 
            className="relative p-10 rounded-xl overflow-hidden"
            style={{ backgroundColor: "#000000", border: "2px solid #333333" }}
          >
            <div className="relative z-10 space-y-5">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl" style={{ backgroundColor: "#FFFFFF" }}>
                <Building2 className="w-7 h-7" style={{ color: "#000000" }} />
              </div>
              
              <h3 
                className="text-2xl tracking-tight"
                style={{ fontWeight: 800, color: "#FFFFFF" }}
              >
                Register / Login as Company
              </h3>
              
              <p 
                className="text-sm leading-relaxed"
                style={{ color: "#A0A0A0", fontWeight: 500 }}
              >
                Register your organization, onboard employees, post tasks, configure AI allocation rules, and monitor workforce utilization in real time.
              </p>
              
              <button 
                onClick={() => window.location.href = '/company-auth'}
                className="w-full px-8 py-3 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-white/20 mt-6"
                style={{ 
                  backgroundColor: "#FFFFFF", 
                  color: "#000000",
                  fontWeight: 600,
                  letterSpacing: "0.3px"
                }}
              >
                Company Login / Sign Up
              </button>
            </div>
            
            {/* Background Dashboard Preview */}
            <div className="absolute bottom-0 right-0 w-full h-32 opacity-10">
              <svg viewBox="0 0 400 200" className="w-full h-full">
                <rect x="20" y="20" width="360" height="160" rx="8" fill="#FFFFFF" opacity="0.2" />
                <rect x="40" y="50" width="160" height="8" rx="4" fill="#FFFFFF" />
                <rect x="40" y="70" width="120" height="6" rx="3" fill="#FFFFFF" />
                <rect x="40" y="90" width="100" height="6" rx="3" fill="#FFFFFF" />
                <rect x="240" y="50" width="120" height="80" rx="6" fill="#FFFFFF" />
              </svg>
            </div>
          </div>
          
          {/* Employee Panel */}
          <div 
            className="relative p-10 rounded-xl overflow-hidden"
            style={{ backgroundColor: "#F5F5F5", border: "2px solid #E5E5E5" }}
          >
            <div className="relative z-10 space-y-5">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl" style={{ backgroundColor: "#000000" }}>
                <User className="w-7 h-7" style={{ color: "#FFFFFF" }} />
              </div>
              
              <h3 
                className="text-2xl tracking-tight"
                style={{ fontWeight: 800, color: "#000000" }}
              >
                Employee Portal
              </h3>
              
              <p 
                className="text-sm leading-relaxed"
                style={{ color: "#666666", fontWeight: 500 }}
              >
                Access the internal project marketplace, track workload balance, grow skills, and let SkillSync match you with the right opportunities automatically.
              </p>
              
              <button 
                onClick={() => window.location.href = '/employee-login'}
                className="w-full px-8 py-3 rounded-lg border-2 transition-all duration-200 mt-6"
                style={{ 
                  borderColor: "#000000", 
                  color: "#000000",
                  fontWeight: 600,
                  letterSpacing: "0.3px"
                }}
              >
                Log In To Company Portal
              </button>
            </div>
            
            {/* Background Dashboard Preview */}
            <div className="absolute bottom-0 right-0 w-full h-32 opacity-10">
              <svg viewBox="0 0 400 200" className="w-full h-full">
                <circle cx="80" cy="100" r="40" fill="#000000" />
                <rect x="140" y="70" width="220" height="8" rx="4" fill="#000000" />
                <rect x="140" y="90" width="180" height="6" rx="3" fill="#000000" />
                <rect x="140" y="110" width="160" height="6" rx="3" fill="#000000" />
                <rect x="140" y="130" width="200" height="6" rx="3" fill="#000000" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}