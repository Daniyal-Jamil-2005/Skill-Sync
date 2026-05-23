import { ArrowRight } from "lucide-react";

export function CTASection() {
  return (
    <section id="solutions" style={{ backgroundColor: "#000000" }} className="py-20">
      <div className="max-w-5xl mx-auto px-6 text-center">
        <h2 
          className="text-4xl lg:text-5xl tracking-tight mb-4"
          style={{ fontWeight: 700, color: "#FFFFFF", lineHeight: "1.1" }}
        >
          Ready to Transform Your Workforce?
        </h2>
        
        <p 
          className="text-lg mb-10"
          style={{ color: "#A0A0A0" }}
        >
          Join leading organizations using SkillSync to optimize workload distribution, eliminate burnout, and guarantee execution.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => document.getElementById('choose-path')?.scrollIntoView({ behavior: 'smooth' })}
            className="px-10 py-4 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-white/20 inline-flex items-center justify-center gap-2 hover:bg-opacity-90"
            style={{ 
              backgroundColor: "#FFFFFF", 
              color: "#000000",
              fontWeight: 600,
              letterSpacing: "0.3px",
              fontSize: "16px"
            }}
          >
            Start Free Trial
            <ArrowRight className="w-5 h-5" />
          </button>
          
          <button 
            onClick={() => window.location.href = '#contact'}
            className="px-10 py-4 rounded-lg border-2 transition-all duration-200 inline-flex items-center justify-center gap-2 hover:bg-white hover:bg-opacity-10"
            style={{ 
              borderColor: "#FFFFFF", 
              color: "#FFFFFF",
              fontWeight: 600,
              letterSpacing: "0.3px",
              fontSize: "16px"
            }}
          >
            Schedule Demo
          </button>
        </div>
      </div>
    </section>
  );
}