import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { ChoosePathSection } from "./components/ChoosePathSection";
import { ProblemSection } from "./components/ProblemSection";
import { HowItWorksSection } from "./components/HowItWorksSection";
import { BenefitsSection } from "./components/BenefitsSection";
import { CTASection } from "./components/CTASection";
import { Footer } from "./components/Footer";
import { CompanyAuth } from "./pages/CompanyAuth";
import { EmployeeLogin } from "./pages/EmployeeLogin";
import { OnboardingWizard } from "./pages/OnboardingWizard";
import { AnimatedSection } from "../components/AnimatedSection";

function LandingPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#000000" }}>
      <Header />
      <HeroSection />
      <AnimatedSection>
        <ChoosePathSection />
      </AnimatedSection>
      <AnimatedSection delay={100}>
        <ProblemSection />
      </AnimatedSection>
      <AnimatedSection delay={100}>
        <HowItWorksSection />
      </AnimatedSection>
      <AnimatedSection delay={100}>
        <BenefitsSection />
      </AnimatedSection>
      <AnimatedSection delay={100}>
        <CTASection />
      </AnimatedSection>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/Skill-Sync">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/company-auth" element={<CompanyAuth />} />
        <Route path="/employee-login" element={<EmployeeLogin />} />
        <Route path="/onboarding" element={<OnboardingWizard />} />
      </Routes>
    </BrowserRouter>
  );
}
