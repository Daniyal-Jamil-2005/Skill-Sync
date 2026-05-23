import { Settings } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router";
import { useCompanyConfig } from "../../contexts/CompanyConfigContext";

export function SetupBanner() {
  const navigate = useNavigate();
  const { configured_departments, configured_skills, loading } = useCompanyConfig();

  // Don't show banner if loading or if company has configuration
  if (loading) {
    console.log('SetupBanner: Still loading, not showing banner');
    return null;
  }

  if (configured_departments.length > 0 && configured_skills.length > 0) {
    console.log('SetupBanner: Company has configuration, not showing banner');
    return null;
  }

  // Only show if company has no configuration
  const hasNoConfig = configured_departments.length === 0 && configured_skills.length === 0;
  
  console.log('SetupBanner: hasNoConfig =', hasNoConfig);
  
  if (!hasNoConfig) {
    console.log('SetupBanner: Has partial config, not showing banner');
    return null;
  }

  console.log('SetupBanner: Showing banner - no configuration found');

  return (
    <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings className="text-amber-600" size={20} />
          <div>
            <p className="text-sm font-medium text-amber-900">
              Complete your company setup to see your custom departments and skills
            </p>
            <p className="text-xs text-amber-700 mt-1">
              Configure your company's departments and skills to streamline task and employee management
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="border-amber-600 text-amber-900 hover:bg-amber-100"
          onClick={() => navigate("/onboarding")}
        >
          Complete Setup →
        </Button>
      </div>
    </div>
  );
}
