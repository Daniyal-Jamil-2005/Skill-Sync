import { useState, useEffect } from "react";
import { getEmployeeAnalytics, EmployeeAnalytics } from "../../../services/analyticsService";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function EmployeeAnalyticsSection() {
  const [data, setData] = useState<EmployeeAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getEmployeeAnalytics();
      
      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.error?.message || "Failed to load employee analytics");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load employee analytics";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Employee Analytics</h2>
      
      {/* Employee Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600 mb-1">Total Employees</p>
          <p className="text-3xl font-bold text-gray-900">{data.totalEmployees}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600 mb-1">Active Employees</p>
          <p className="text-3xl font-bold text-green-600">{data.activeEmployees}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600 mb-1">Inactive Employees</p>
          <p className="text-3xl font-bold text-gray-600">{data.inactiveEmployees}</p>
        </div>
      </div>

      {/* Average Skills */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-2">Average Skills per Employee</h3>
        <p className="text-3xl font-bold text-indigo-600">{data.avgSkillsPerEmployee.toFixed(1)}</p>
      </div>

      {/* Department Breakdown */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Department Breakdown</h3>
        <div className="space-y-3">
          {Object.entries(data.departmentBreakdown)
            .sort(([, a], [, b]) => b - a)
            .map(([dept, count]) => {
              const maxCount = Math.max(...Object.values(data.departmentBreakdown));
              return (
                <div key={dept} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{dept}</span>
                      <span className="text-sm text-gray-600">{count} employees</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Skill Layer Coverage */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Skill Layer Coverage</h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Official Skills</span>
              <span className="text-sm text-gray-600">{data.skillLayerCoverage.officialSkills} employees</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-green-600 h-3 rounded-full"
                style={{ width: `${(data.skillLayerCoverage.officialSkills / data.totalEmployees) * 100}%` }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Self-Declared Skills</span>
              <span className="text-sm text-gray-600">{data.skillLayerCoverage.selfDeclared} employees</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full"
                style={{ width: `${(data.skillLayerCoverage.selfDeclared / data.totalEmployees) * 100}%` }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">AI Validated Skills</span>
              <span className="text-sm text-gray-600">{data.skillLayerCoverage.aiValidated} employees</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-purple-600 h-3 rounded-full"
                style={{ width: `${(data.skillLayerCoverage.aiValidated / data.totalEmployees) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-500">
        Generated at: {new Date(data.generatedAt).toLocaleString()}
      </p>
    </div>
  );
}
