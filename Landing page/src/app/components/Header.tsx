import { useState } from "react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header 
      className="sticky top-0 z-50 border-b bg-white"
      style={{ 
        backdropFilter: "blur(12px)",
        borderBottomColor: "#E5E7EB"
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between" style={{ height: '140px' }}>
          {/* Logo - 244px height (1.25x of 195px) */}
          <div className="flex items-center">
            <img 
              src="/logo.png" 
              alt="SkillSync Logo" 
              style={{ height: '244px' }}
              className="w-auto object-contain"
              onError={(e) => {
                console.error('Logo failed to load');
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          
          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <a 
              href="#how-it-works"
              className="transition-colors hover:text-black font-medium"
              style={{ color: "#6B7280" }}
            >
              How It Works
            </a>
            <a 
              href="#solutions"
              className="transition-colors hover:text-black font-medium"
              style={{ color: "#6B7280" }}
            >
              Solutions
            </a>
            <a 
              href="#benefits"
              className="transition-colors hover:text-black font-medium"
              style={{ color: "#6B7280" }}
            >
              Benefits
            </a>
            <button 
              onClick={() => document.getElementById('choose-path')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-2.5 rounded-lg transition-all duration-200 hover:bg-opacity-90 font-semibold"
              style={{ 
                backgroundColor: "#000000", 
                color: "#FFFFFF",
                border: "2px solid #000000"
              }}
            >
              Get Started
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="#000000"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t" style={{ borderTopColor: "#E5E7EB" }}>
            <nav className="flex flex-col gap-4">
              <a 
                href="#how-it-works"
                className="transition-colors hover:text-black py-2 font-medium"
                style={{ color: "#6B7280" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                How It Works
              </a>
              <a 
                href="#solutions"
                className="transition-colors hover:text-black py-2 font-medium"
                style={{ color: "#6B7280" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Solutions
              </a>
              <a 
                href="#benefits"
                className="transition-colors hover:text-black py-2 font-medium"
                style={{ color: "#6B7280" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Benefits
              </a>
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  document.getElementById('choose-path')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-2.5 rounded-lg transition-all duration-200 text-left font-semibold"
                style={{ 
                  backgroundColor: "#000000", 
                  color: "#FFFFFF",
                  border: "2px solid #000000"
                }}
              >
                Get Started
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}