import { Upload, Users, Cpu, CheckCircle } from "lucide-react";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      icon: Upload,
      title: "Company posts tasks",
      description: "Upload microtasks and long-term projects with skills required, deadlines, and estimated effort."
    },
    {
      number: "02",
      icon: Users,
      title: "Employees opt in",
      description: "Team members browse the internal marketplace and express interest based on skills and availability."
    },
    {
      number: "03",
      icon: Cpu,
      title: "AI balances workload",
      description: "The allocation engine automatically distributes work to optimize utilization and prevent burnout."
    },
    {
      number: "04",
      icon: CheckCircle,
      title: "Execution guaranteed",
      description: "Tasks are assigned, tracked, and completed with real-time visibility across the entire organization."
    }
  ];

  return (
    <section id="how-it-works" style={{ backgroundColor: "#FFFFFF" }} className="py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 
            className="text-3xl lg:text-4xl tracking-tight"
            style={{ fontWeight: 800, color: "#000000" }}
          >
            How It Works
          </h2>
        </div>
        
        <div className="relative">
          {/* Timeline Line */}
          <div 
            className="absolute top-16 left-0 right-0 h-1 hidden lg:block"
            style={{ 
              backgroundColor: "#E5E5E5",
              top: "48px",
              left: "10%",
              right: "10%",
              width: "80%",
              marginLeft: "auto",
              marginRight: "auto"
            }}
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="relative">
                  {/* Step Number Circle */}
                  <div className="flex justify-center mb-4">
                    <div 
                      className="w-24 h-24 rounded-full flex items-center justify-center relative z-10"
                      style={{ 
                        backgroundColor: "#FFFFFF",
                        border: "3px solid #000000",
                        boxShadow: "0 8px 30px rgba(0, 0, 0, 0.1)"
                      }}
                    >
                      <Icon className="w-10 h-10" style={{ color: "#000000" }} />
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div 
                      className="text-xs mb-2 tracking-wider"
                      style={{ color: "#000000", fontWeight: 800 }}
                    >
                      STEP {step.number}
                    </div>
                    
                    <h3 
                      className="text-lg mb-2"
                      style={{ fontWeight: 800, color: "#000000" }}
                    >
                      {step.title}
                    </h3>
                    
                    <p 
                      className="leading-relaxed text-xs"
                      style={{ color: "#666666", fontWeight: 500 }}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}