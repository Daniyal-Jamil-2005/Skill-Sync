import { Twitter, Linkedin, Github } from "lucide-react";

export function Footer() {
  return (
    <footer style={{ backgroundColor: "#000000", borderTopColor: "#333333" }} className="border-t">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center mb-3">
              <img 
                src="/logo.png" 
                alt="SkillSync Logo" 
                className="h-10 w-auto object-contain"
                onError={(e) => {
                  console.error('Logo failed to load');
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <p className="text-sm" style={{ color: "#A0A0A0" }}>
              The AI-powered workforce operating system for modern enterprises.
            </p>
          </div>
          
          {/* Product */}
          <div>
            <h4 className="mb-3 text-sm" style={{ fontWeight: 600, color: "#FFFFFF" }}>
              Product
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#features" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Features
                </a>
              </li>
              <li>
                <a href="#integrations" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Integrations
                </a>
              </li>
              <li>
                <a href="#pricing" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Pricing
                </a>
              </li>
              <li>
                <a href="#updates" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Updates
                </a>
              </li>
            </ul>
          </div>
          
          {/* Company */}
          <div>
            <h4 className="mb-3 text-sm" style={{ fontWeight: 600, color: "#FFFFFF" }}>
              Company
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#about" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  About
                </a>
              </li>
              <li>
                <a href="#careers" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Careers
                </a>
              </li>
              <li>
                <a href="#blog" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Blog
                </a>
              </li>
              <li>
                <a href="#contact" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Contact
                </a>
              </li>
            </ul>
          </div>
          
          {/* Resources */}
          <div>
            <h4 className="mb-3 text-sm" style={{ fontWeight: 600, color: "#FFFFFF" }}>
              Resources
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#docs" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Documentation
                </a>
              </li>
              <li>
                <a href="#help" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Help Center
                </a>
              </li>
              <li>
                <a href="#community" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Community
                </a>
              </li>
              <li>
                <a href="#privacy" className="transition-colors hover:text-white text-sm" style={{ color: "#A0A0A0" }}>
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-6 border-t" style={{ borderTopColor: "#333333" }}>
          <p className="text-sm" style={{ color: "#A0A0A0" }}>
            © 2026 SkillSync. All rights reserved.
          </p>
          
          <div className="flex items-center gap-6 mt-4 md:mt-0">
            <a href="#" className="transition-opacity hover:opacity-70" aria-label="Twitter">
              <Twitter className="w-5 h-5" style={{ color: "#A0A0A0" }} />
            </a>
            <a href="#" className="transition-opacity hover:opacity-70" aria-label="LinkedIn">
              <Linkedin className="w-5 h-5" style={{ color: "#A0A0A0" }} />
            </a>
            <a href="#" className="transition-opacity hover:opacity-70" aria-label="GitHub">
              <Github className="w-5 h-5" style={{ color: "#A0A0A0" }} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}