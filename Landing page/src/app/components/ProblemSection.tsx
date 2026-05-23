import { Flame, UserX, AlertCircle } from "lucide-react";

export function ProblemSection() {
  const problems = [
    {
      icon: Flame,
      title: "Burnout from overassignment",
      description: "Top performers get overwhelmed with too many tasks, leading to stress, poor quality work, and employee turnover."
    },
    {
      icon: UserX,
      title: "Underutilized talent",
      description: "Meanwhile, capable employees sit idle with capacity to take on more — wasting potential and budget."
    },
    {
      icon: AlertCircle,
      title: "Unclaimed tasks delay execution",
      description: "Critical work falls through the cracks when no one takes ownership, causing missed deadlines and cascading failures."
    }
  ];

  return (
    <section style={{ backgroundColor: "#000000" }} className="py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 
            className="text-3xl lg:text-4xl tracking-tight"
            style={{ fontWeight: 600, color: "#FFFFFF" }}
          >
            The Modern Workforce Is Misallocated
          </h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {problems.map((problem, index) => {
            const Icon = problem.icon;
            return (
              <div 
                key={index}
                className="p-6 rounded-xl"
                style={{ 
                  backgroundColor: "#1A1A1A",
                  border: "1px solid #333333"
                }}
              >
                <div 
                  className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4"
                  style={{ backgroundColor: "#000000" }}
                >
                  <Icon className="w-6 h-6" style={{ color: "#EF4444" }} />
                </div>
                
                <h3 
                  className="text-lg mb-3"
                  style={{ fontWeight: 600, color: "#FFFFFF" }}
                >
                  {problem.title}
                </h3>
                
                <p 
                  className="leading-relaxed text-sm"
                  style={{ color: "#A0A0A0" }}
                >
                  {problem.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}