import { useState, useEffect } from "react";
import { getTaskAnalytics, TaskAnalytics } from "../../../services/analyticsService";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function TaskAnalyticsSection() {
  const [data, setData] = useState<TaskAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getTaskAnalytics();
      
      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.error?.message || "Failed to load task analytics");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load task analytics";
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
      <h2 className="text-2xl font-bold">Task Analytics</h2>
      
      {/* Status Breakdown */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Status Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600">Open</p>
            <p className="text-2xl font-bold text-blue-600">{data.statusBreakdown.open}</p>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-600">Claimed</p>
            <p className="text-2xl font-bold text-yellow-600">{data.statusBreakdown.claimed}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-gray-600">In Progress</p>
            <p className="text-2xl font-bold text-purple-600">{data.statusBreakdown['in-progress']}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Completed</p>
            <p className="text-2xl font-bold text-green-600">{data.statusBreakdown.completed}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Cancelled</p>
            <p className="text-2xl font-bold text-gray-600">{data.statusBreakdown.cancelled}</p>
          </div>
        </div>
      </div>

      {/* Average Time in Market */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-2">Average Time in Market</h3>
        <p className="text-3xl font-bold text-indigo-600">{data.avgTimeInMarket.toFixed(1)} hours</p>
      </div>

      {/* Top Skills */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Top Required Skills</h3>
        <div className="space-y-3">
          {data.topSkills.map((item, index) => (
            <div key={item.skill} className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-500 w-6">{index + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{item.skill}</span>
                  <span className="text-sm text-gray-600">{item.count} tasks</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(item.count / data.topSkills[0].count) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Completion Trend */}
      {data.completionTrend.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Completion Trend</h3>
          <div className="space-y-2">
            {data.completionTrend.slice(-7).map((item) => (
              <div key={item.date} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{new Date(item.date).toLocaleDateString()}</span>
                <span className="font-medium">{item.completed} completed</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Creation Trend */}
      {data.creationTrend.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Creation Trend</h3>
          <div className="space-y-2">
            {data.creationTrend.slice(-7).map((item) => (
              <div key={item.date} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{new Date(item.date).toLocaleDateString()}</span>
                <span className="font-medium">{item.created} created</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-500">
        Generated at: {new Date(data.generatedAt).toLocaleString()}
      </p>
    </div>
  );
}
