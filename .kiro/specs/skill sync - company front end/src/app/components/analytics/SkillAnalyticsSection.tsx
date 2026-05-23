import { useState, useEffect } from "react";
import { getSkillAnalytics, SkillAnalytics } from "../../../services/analyticsService";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function SkillAnalyticsSection() {
  const [data, setData] = useState<SkillAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getSkillAnalytics();
      
      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.error?.message || "Failed to load skill analytics");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load skill analytics";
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
      <h2 className="text-2xl font-bold">Skill Analytics</h2>
      
      {/* Total Unique Skills */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <p className="text-sm text-gray-600 mb-1">Total Unique Skills</p>
        <p className="text-3xl font-bold text-indigo-600">{data.totalUniqueSkills}</p>
      </div>

      {/* Top Skills */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Top Skills by Employee Count</h3>
        <div className="space-y-3">
          {data.topSkills.map((item, index) => (
            <div key={item.skill} className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-500 w-6">{index + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{item.skill}</span>
                  <span className="text-sm text-gray-600">{item.employeeCount} employees</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(item.employeeCount / data.topSkills[0].employeeCount) * 100}%` }}
                  />
                </div>
                {item.proficiencies.length > 0 && (
                  <div className="flex gap-1 mt-1">
                    {item.proficiencies.map((prof) => (
                      <span key={prof} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                        {prof}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skill Gaps */}
      {data.skillGaps.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Skill Gaps (High Demand, Low Supply)</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Skill</th>
                  <th className="text-right py-2 px-3 text-sm font-semibold text-gray-700">Demand Count</th>
                </tr>
              </thead>
              <tbody>
                {data.skillGaps.map((gap) => (
                  <tr key={gap.skill} className="border-b border-gray-100">
                    <td className="py-2 px-3 text-sm">{gap.skill}</td>
                    <td className="py-2 px-3 text-sm text-right">
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded font-medium">
                        {gap.demandCount}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Top Demand Skills */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Top Demand Skills (Supply vs Demand)</h3>
        <div className="space-y-4">
          {data.topDemandSkills.map((item) => (
            <div key={item.skill} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{item.skill}</span>
                <div className="flex gap-4 text-sm">
                  <span className="text-gray-600">
                    <span className="font-medium text-green-600">{item.availableEmployees}</span> available
                  </span>
                  <span className="text-gray-600">
                    <span className="font-medium text-orange-600">{item.taskCount}</span> needed
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <div className="text-xs text-gray-500 mb-1">Supply</div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ 
                        width: `${Math.min((item.availableEmployees / Math.max(item.taskCount, item.availableEmployees)) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-xs text-gray-500 mb-1">Demand</div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full"
                      style={{ 
                        width: `${Math.min((item.taskCount / Math.max(item.taskCount, item.availableEmployees)) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-gray-500">
        Generated at: {new Date(data.generatedAt).toLocaleString()}
      </p>
    </div>
  );
}
