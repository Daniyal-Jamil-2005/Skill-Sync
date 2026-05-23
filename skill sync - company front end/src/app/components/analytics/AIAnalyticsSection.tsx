import { useState, useEffect } from "react";
import { getAIAnalytics, AIAnalytics } from "../../../services/analyticsService";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AIAnalyticsSection() {
  const [data, setData] = useState<AIAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAIAnalytics();
      
      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.error?.message || "Failed to load AI analytics");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load AI analytics";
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
      <h2 className="text-2xl font-bold">AI Analytics</h2>
      
      {/* Assignment Breakdown */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Assignment Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-indigo-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">AI Assigned</p>
            <p className="text-2xl font-bold text-indigo-600">{data.assignmentBreakdown.aiAssigned}</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Self Claimed</p>
            <p className="text-2xl font-bold text-blue-600">{data.assignmentBreakdown.selfClaimed}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Manually Assigned</p>
            <p className="text-2xl font-bold text-purple-600">{data.assignmentBreakdown.manuallyAssigned}</p>
          </div>
        </div>
      </div>

      {/* AI Success Rate */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-3">AI Success Rate</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold text-green-600">{data.aiSuccessRate.toFixed(1)}%</span>
            <span className="text-sm text-gray-600">
              {data.totalTasksAnalyzed} tasks analyzed
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-green-600 h-4 rounded-full transition-all"
              style={{ width: `${data.aiSuccessRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Average Feasibility Score */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-2">Average Feasibility Score</h3>
        <p className="text-3xl font-bold text-indigo-600">{data.avgFeasibilityScore.toFixed(1)}%</p>
      </div>

      {/* Score Distribution */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Feasibility Score Distribution</h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">High (70-100%)</span>
              <span className="text-sm text-gray-600">{data.scoreDistribution.high} tasks</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-green-600 h-3 rounded-full"
                style={{ 
                  width: `${(data.scoreDistribution.high / data.totalTasksAnalyzed) * 100}%` 
                }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Medium (40-69%)</span>
              <span className="text-sm text-gray-600">{data.scoreDistribution.medium} tasks</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-yellow-600 h-3 rounded-full"
                style={{ 
                  width: `${(data.scoreDistribution.medium / data.totalTasksAnalyzed) * 100}%` 
                }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Low (0-39%)</span>
              <span className="text-sm text-gray-600">{data.scoreDistribution.low} tasks</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-red-600 h-3 rounded-full"
                style={{ 
                  width: `${(data.scoreDistribution.low / data.totalTasksAnalyzed) * 100}%` 
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tasks with Mentors */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-2">Tasks with Mentors</h3>
        <div className="flex items-center justify-between">
          <p className="text-3xl font-bold text-purple-600">{data.tasksWithMentors}</p>
          <span className="text-sm text-gray-600">
            {((data.tasksWithMentors / data.totalTasksAnalyzed) * 100).toFixed(1)}% of tasks
          </span>
        </div>
      </div>

      <p className="text-xs text-gray-500">
        Generated at: {new Date(data.generatedAt).toLocaleString()}
      </p>
    </div>
  );
}
