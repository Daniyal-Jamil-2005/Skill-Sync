import { ArrowRight, Brain, Zap, CheckCircle2, TrendingUp, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { HeroBackground } from "./HeroBackground";

export function HeroSection() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <section 
      className="relative overflow-hidden pt-12 pb-32"
      style={{ backgroundColor: "#000000" }}
    >
      {/* Animated Hero Background */}
      <HeroBackground />
      
      <div className="max-w-[1600px] mx-auto px-6 relative z-10">
        {/* Header Content */}
        <div className="text-center mb-8">
          {/* AI-Powered Badge */}
          <div 
            className="inline-block px-6 py-2 rounded-full mb-4"
            style={{
              backgroundColor: "#FFFFFF",
              border: "2px solid #FFFFFF",
              opacity: isLoaded ? 1 : 0,
              transform: isLoaded ? "translateY(0)" : "translateY(20px)",
              transition: "all 1s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s"
            }}
          >
            <p 
              className="text-sm font-bold"
              style={{ 
                color: "#000000",
                letterSpacing: "0.05em"
              }}
            >
              ⚡ AI-POWERED WORKPLACE EFFICIENCY
            </p>
          </div>

          {/* SkillSync Title */}
          <h2 
            className="text-5xl lg:text-6xl tracking-tight mb-4"
            style={{ 
              fontWeight: 700, 
              lineHeight: "1", 
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
              opacity: isLoaded ? 1 : 0,
              transform: isLoaded ? "translateY(0)" : "translateY(30px)",
              transition: "all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) 0.4s"
            }}
          >
            SKILL SYNC
          </h2>
          
          {/* Main Headline */}
          <h1 
            className="text-2xl lg:text-3xl tracking-tight mb-4"
            style={{ 
              fontWeight: 700, 
              lineHeight: "1.2", 
              color: "#FFFFFF",
              opacity: isLoaded ? 1 : 0,
              transform: isLoaded ? "translateY(0)" : "translateY(30px)",
              transition: "all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) 0.6s"
            }}
          >
            Balance Work. Eliminate Burnout. Guarantee Execution.
          </h1>
          
          {/* Subtext */}
          <p 
            className="leading-relaxed mb-6 max-w-3xl mx-auto"
            style={{ 
              color: "#FFFFFF",
              fontSize: "20px",
              opacity: isLoaded ? 1 : 0,
              transform: isLoaded ? "translateY(0)" : "translateY(30px)",
              transition: "all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) 0.8s"
            }}
          >
            AI-powered workforce intelligence that verifies skills, matches talent, and assigns tasks with precision
          </p>
          
          {/* CTA Buttons */}
          <div 
            className="flex flex-col sm:flex-row gap-4 justify-center mb-10"
            style={{
              opacity: isLoaded ? 1 : 0,
              transform: isLoaded ? "translateY(0)" : "translateY(30px)",
              transition: "all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) 1s"
            }}
          >
            <button 
              onClick={() => document.getElementById('choose-path')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-white/20 inline-flex items-center justify-center gap-2 hover:scale-105 group"
              style={{ 
                backgroundColor: "#FFFFFF", 
                color: "#000000",
                fontWeight: 600,
                letterSpacing: "0.3px"
              }}
            >
              GET STARTED
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <button 
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3 rounded-lg border-2 transition-all duration-300 inline-flex items-center justify-center gap-2 hover:bg-white hover:bg-opacity-10 hover:scale-105"
              style={{ 
                borderColor: "#FFFFFF", 
                color: "#FFFFFF",
                fontWeight: 600,
                letterSpacing: "0.3px"
              }}
            >
              See how it works
            </button>
          </div>
        </div>

        {/* Bento Grid */}
        <BentoGrid isLoaded={isLoaded} />
      </div>
    </section>
  );
}

function BentoGrid({ isLoaded }: { isLoaded: boolean }) {
  return (
    <div 
      className="grid grid-cols-12 gap-3 max-w-[1200px] mx-auto"
      style={{
        opacity: isLoaded ? 1 : 0,
        transform: isLoaded ? "translateY(0)" : "translateY(40px)",
        transition: "all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) 1.2s"
      }}
    >
      {/* Large Center Tile - AI Brain */}
      <div className="col-span-12 lg:col-span-6 row-span-2">
        <AIBrainTile />
      </div>

      {/* Top Right - Skill Verification */}
      <div className="col-span-6 lg:col-span-3">
        <SkillVerificationTile />
      </div>

      {/* Top Right - Smart Matching */}
      <div className="col-span-6 lg:col-span-3">
        <SmartMatchingTile />
      </div>

      {/* Bottom Right - Task Marketplace */}
      <div className="col-span-6 lg:col-span-3">
        <MarketplaceTile />
      </div>

      {/* Bottom Right - Auto Assignment */}
      <div className="col-span-6 lg:col-span-3">
        <AutoAssignmentTile />
      </div>

      {/* Bottom Full Width - Performance Stats */}
      <div className="col-span-12">
        <PerformanceStatsTile />
      </div>
    </div>
  );
}

function AIBrainTile() {
  return (
    <div 
      className="relative h-full min-h-[300px] rounded-2xl p-5 overflow-hidden group"
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E5E5"
      }}
    >
      {/* Animated Grid Background */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col">
        <div className="mb-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-2" style={{ backgroundColor: "rgba(0, 0, 0, 0.1)" }}>
            <Brain className="w-4 h-4 text-black" />
            <span className="text-black text-xs font-semibold">AI INTELLIGENCE CORE</span>
          </div>
          <h3 className="text-2xl font-bold text-black mb-2">Nova Engine</h3>
          <p className="text-gray-600 text-sm max-w-md">
            Advanced AI that learns your team's skills, verifies capabilities, and intelligently assigns work
          </p>
        </div>

        {/* Central Pulsing Brain Visual */}
        <div className="flex items-center justify-center flex-1">
          <div className="relative">
            {/* Outer Rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="w-40 h-40 rounded-full border-2 animate-pulse"
                style={{ 
                  borderColor: "rgba(0, 0, 0, 0.2)",
                  animationDuration: "3s"
                }}
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="w-28 h-28 rounded-full border-2 animate-pulse"
                style={{ 
                  borderColor: "rgba(0, 0, 0, 0.3)",
                  animationDuration: "2s",
                  animationDelay: "0.5s"
                }}
              />
            </div>

            {/* Core */}
            <div 
              className="relative w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: "rgba(0, 0, 0, 0.1)",
                boxShadow: "0 0 40px rgba(0, 0, 0, 0.2)"
              }}
            >
              <Brain className="w-10 h-10 text-black" />
            </div>

            {/* Orbiting Dots */}
            {[0, 60, 120, 180, 240, 300].map((angle, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-black"
                style={{
                  top: "50%",
                  left: "50%",
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-50px)`,
                  animation: `orbit 8s linear infinite`,
                  animationDelay: `${i * 0.3}s`,
                  boxShadow: "0 0 8px rgba(0, 0, 0, 0.6)"
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes orbit {
          from { transform: translate(-50%, -50%) rotate(0deg) translateY(-50px); }
          to { transform: translate(-50%, -50%) rotate(360deg) translateY(-50px); }
        }
      `}</style>
    </div>
  );
}

function SkillVerificationTile() {
  return (
    <div 
      className="relative h-full min-h-[170px] rounded-2xl p-5 overflow-hidden"
      style={{
        backgroundColor: "#1A1A1A",
        border: "1px solid #333333"
      }}
    >
      <div className="relative z-10">
        <CheckCircle2 className="w-7 h-7 text-green-400 mb-2" />
        <h4 className="text-lg font-bold text-white mb-2">Skill Verification</h4>
        <p className="text-gray-400 text-xs">
          AI validates and certifies employee capabilities in real-time
        </p>
      </div>

      {/* Animated Check Marks */}
      <div className="absolute bottom-3 right-3 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              animation: `fadeIn 2s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`
            }}
          >
            <CheckCircle2 className="w-3 h-3 text-green-400" />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes fadeIn {
          0%, 100% { opacity: 0.3; transform: scale(0.9); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

function SmartMatchingTile() {
  return (
    <div 
      className="relative h-full min-h-[170px] rounded-2xl p-5 overflow-hidden"
      style={{
        backgroundColor: "#1A1A1A",
        border: "1px solid #333333"
      }}
    >
      <div className="relative z-10">
        <Zap className="w-7 h-7 text-blue-400 mb-2" />
        <h4 className="text-lg font-bold text-white mb-2">98% Match Rate</h4>
        <p className="text-gray-400 text-xs">
          Precision AI matching between skills and task requirements
        </p>
      </div>

      {/* Percentage Display */}
      <div className="absolute bottom-4 right-4">
        <div className="text-4xl font-bold" style={{ color: "#C0C0C0" }}>
          98%
        </div>
      </div>
    </div>
  );
}

function MarketplaceTile() {
  return (
    <div 
      className="relative h-full min-h-[170px] rounded-2xl p-5 overflow-hidden"
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E5E5"
      }}
    >
      <div className="relative z-10">
        <ShoppingCart className="w-7 h-7 text-gray-900 mb-2" />
        <h4 className="text-lg font-bold text-gray-900 mb-2">Task Marketplace</h4>
        <p className="text-gray-600 text-xs">
          Employees browse and claim tasks that match their interests
        </p>
      </div>

      {/* Task Count */}
      <div className="absolute bottom-4 right-4">
        <div className="text-3xl font-bold text-gray-900">247</div>
        <div className="text-xs text-gray-500">Active Tasks</div>
      </div>
    </div>
  );
}

function AutoAssignmentTile() {
  return (
    <div 
      className="relative h-full min-h-[170px] rounded-2xl p-5 overflow-hidden"
      style={{
        backgroundColor: "#1A1A1A",
        border: "1px solid #333333"
      }}
    >
      <div className="relative z-10">
        <TrendingUp className="w-7 h-7 text-white mb-2" />
        <h4 className="text-lg font-bold text-white mb-2">Auto-Assignment</h4>
        <p className="text-gray-400 text-xs">
          Unclaimed tasks automatically routed to optimal team members
        </p>
      </div>

      {/* Animated Arrow */}
      <div className="absolute bottom-4 right-4">
        <div 
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            animation: "pulse 2s ease-in-out infinite"
          }}
        >
          <ArrowRight className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

function PerformanceStatsTile() {
  return (
    <div 
      className="relative h-[140px] rounded-2xl p-6 overflow-hidden"
      style={{
        backgroundColor: "#1A1A1A",
        border: "1px solid #333333"
      }}
    >
      <div className="flex items-center justify-between h-full">
        <StatItem label="Team Utilization" value="94%" color="#FFFFFF" />
        <StatItem label="Tasks Completed" value="12.4K" color="#FFFFFF" />
        <StatItem label="Avg Response Time" value="2.3h" color="#C0C0C0" />
        <StatItem label="Burnout Prevention" value="100%" color="#FFFFFF" />
      </div>
    </div>
  );
}

function StatItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-center">
      <div 
        className="text-3xl font-bold mb-1"
        style={{ color }}
      >
        {value}
      </div>
      <div className="text-white text-sm" style={{ opacity: 0.9 }}>{label}</div>
    </div>
  );
}
