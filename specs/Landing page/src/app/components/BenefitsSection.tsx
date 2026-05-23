import { TrendingUp, Zap, Target, Eye, Scale, Sparkles, Shield, BarChart } from "lucide-react";

export function BenefitsSection() {
  const companyBenefits = [
    {
      icon: TrendingUp,
      title: "Higher utilization",
      description: "Maximize workforce productivity by ensuring every team member is optimally engaged."
    },
    {
      icon: Zap,
      title: "Reduced burnout",
      description: "Prevent overload by intelligently balancing workload across your entire organization."
    },
    {
      icon: Target,
      title: "Predictable execution",
      description: "Meet deadlines consistently with automated task allocation and progress tracking."
    },
    {
      icon: Eye,
      title: "Real-time visibility",
      description: "Monitor utilization, capacity, and project status across teams from a single dashboard."
    }
  ];

  const employeeBenefits = [
    {
      icon: Scale,
      title: "Fair workload",
      description: "AI ensures balanced distribution so no one is overwhelmed or underutilized."
    },
    {
      icon: Sparkles,
      title: "Skill growth",
      description: "Get matched with projects that align with your interests and development goals."
    },
    {
      icon: Shield,
      title: "Autonomy",
      description: "Choose which tasks you want to take on from the internal marketplace."
    },
    {
      icon: BarChart,
      title: "Transparency",
      description: "See your workload, capacity, and performance metrics in real time."
    }
  ];

  return (
    <section id="benefits" style={{ backgroundColor: "#000000" }} className="py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* For Companies */}
          <div>
            <div className="mb-10">
              <div 
                className="inline-block px-4 py-2 rounded-full mb-3"
                style={{ backgroundColor: "#1A1A1A", color: "#FFFFFF", fontWeight: 600, fontSize: "12px" }}
              >
                FOR COMPANIES
              </div>
              <h2 
                className="text-3xl tracking-tight"
                style={{ fontWeight: 600, color: "#FFFFFF" }}
              >
                Drive Performance & Efficiency
              </h2>
            </div>
            
            <div className="space-y-4">
              {companyBenefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <div 
                    key={index}
                    className="flex gap-4 p-5 rounded-xl"
                    style={{ backgroundColor: "#1A1A1A" }}
                  >
                    <div 
                      className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: "#000000" }}
                    >
                      <Icon className="w-5 h-5" style={{ color: "#FFFFFF" }} />
                    </div>
                    
                    <div>
                      <h3 
                        className="text-base mb-1"
                        style={{ fontWeight: 600, color: "#FFFFFF" }}
                      >
                        {benefit.title}
                      </h3>
                      <p className="text-sm" style={{ color: "#A0A0A0" }}>
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* For Employees */}
          <div>
            <div className="mb-10">
              <div 
                className="inline-block px-4 py-2 rounded-full mb-3"
                style={{ backgroundColor: "#1A1A1A", color: "#10B981", fontWeight: 600, fontSize: "12px" }}
              >
                FOR EMPLOYEES
              </div>
              <h2 
                className="text-3xl tracking-tight"
                style={{ fontWeight: 600, color: "#FFFFFF" }}
              >
                Work Smarter, Not Harder
              </h2>
            </div>
            
            <div className="space-y-4">
              {employeeBenefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <div 
                    key={index}
                    className="flex gap-4 p-5 rounded-xl"
                    style={{ backgroundColor: "#1A1A1A" }}
                  >
                    <div 
                      className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: "#000000" }}
                    >
                      <Icon className="w-5 h-5" style={{ color: "#10B981" }} />
                    </div>
                    
                    <div>
                      <h3 
                        className="text-base mb-1"
                        style={{ fontWeight: 600, color: "#FFFFFF" }}
                      >
                        {benefit.title}
                      </h3>
                      <p className="text-sm" style={{ color: "#A0A0A0" }}>
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}