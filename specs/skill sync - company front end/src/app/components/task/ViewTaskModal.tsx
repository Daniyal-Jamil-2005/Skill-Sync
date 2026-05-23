import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { getTask, Task } from "../../../services/taskService";
import { Loader2 } from "lucide-react";

interface ViewTaskModalProps {
  open: boolean;
  onClose: () => void;
  taskId: string;
}

export function ViewTaskModal({ open, onClose, taskId }: ViewTaskModalProps) {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && taskId) {
      fetchTaskData();
    }
  }, [open, taskId]);

  const fetchTaskData = async () => {
    try {
      setLoading(true);
      const response = await getTask(taskId);
      
      if (response.success && response.data) {
        setTask(response.data);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fetch task data");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'open': 'bg-blue-100 text-blue-800',
      'claimed': 'bg-yellow-100 text-yellow-800',
      'in-progress': 'bg-purple-100 text-purple-800',
      'ai-assigned': 'bg-indigo-100 text-indigo-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      'low': 'bg-gray-100 text-gray-800',
      'medium': 'bg-blue-100 text-blue-800',
      'high': 'bg-orange-100 text-orange-800',
      'critical': 'bg-red-100 text-red-800',
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Task Details</DialogTitle>
          <DialogDescription>
            View complete task information
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : task ? (
          <div className="space-y-6 py-4">
            {/* Title and Status */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">{task.title}</h3>
              <div className="flex gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                  {task.status}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-700">Description</h4>
              <p className="text-sm text-gray-600">{task.description}</p>
            </div>

            {/* Required Skills */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-700">Required Skills</h4>
              <div className="flex flex-wrap gap-2">
                {task.required_skills.map((skill) => (
                  <span key={skill} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Assignment Information */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-700">Assignment</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Assigned To:</span>
                  <span className="ml-2 font-medium">{task.assigned_to || "Unassigned"}</span>
                </div>
                <div>
                  <span className="text-gray-500">Assigned By:</span>
                  <span className="ml-2 font-medium">{task.assigned_by || "N/A"}</span>
                </div>
                <div>
                  <span className="text-gray-500">Assignment Type:</span>
                  <span className="ml-2 font-medium">{task.assignment_type || "N/A"}</span>
                </div>
              </div>
            </div>

            {/* Timing Information */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-700">Timing</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Estimated Hours:</span>
                  <span className="ml-2 font-medium">{task.estimated_hours || "N/A"}</span>
                </div>
                <div>
                  <span className="text-gray-500">Actual Hours:</span>
                  <span className="ml-2 font-medium">{task.actual_hours || "N/A"}</span>
                </div>
                <div>
                  <span className="text-gray-500">Due Date:</span>
                  <span className="ml-2 font-medium">
                    {task.due_date ? new Date(task.due_date).toLocaleDateString() : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Market Expires:</span>
                  <span className="ml-2 font-medium">
                    {new Date(task.market_expires_at).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Market Information */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-700">Market</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Market Status:</span>
                  <span className="ml-2 font-medium">{task.market_status}</span>
                </div>
                <div>
                  <span className="text-gray-500">Market Duration:</span>
                  <span className="ml-2 font-medium">{task.market_duration_hours} hours</span>
                </div>
              </div>
            </div>

            {/* AI Information */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-700">AI Analysis</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Feasibility Score:</span>
                  <span className="ml-2 font-medium">
                    {task.feasibility_score !== null ? `${task.feasibility_score}%` : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Mentor ID:</span>
                  <span className="ml-2 font-medium">{task.mentor_id || "N/A"}</span>
                </div>
              </div>
            </div>

            {/* Timestamps */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-700">Timestamps</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Created:</span>
                  <span className="ml-2 font-medium">{new Date(task.created_at).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-500">Updated:</span>
                  <span className="ml-2 font-medium">{new Date(task.updated_at).toLocaleString()}</span>
                </div>
                {task.claimed_at && (
                  <div>
                    <span className="text-gray-500">Claimed:</span>
                    <span className="ml-2 font-medium">{new Date(task.claimed_at).toLocaleString()}</span>
                  </div>
                )}
                {task.completed_at && (
                  <div>
                    <span className="text-gray-500">Completed:</span>
                    <span className="ml-2 font-medium">{new Date(task.completed_at).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {task.tags && task.tags.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-700">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {task.tags.map((tag) => (
                    <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            Task not found
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
