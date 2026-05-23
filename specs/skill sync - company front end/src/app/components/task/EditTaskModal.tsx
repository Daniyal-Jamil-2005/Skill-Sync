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
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { toast } from "sonner";
import { getTask, updateTask, TaskPriority } from "../../../services/taskService";
import { TaskSkillSelector } from "../TaskSkillSelector";
import { Loader2 } from "lucide-react";

interface EditTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  taskId: string;
}

export function EditTaskModal({ open, onClose, onSuccess, taskId }: EditTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [estimatedHours, setEstimatedHours] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (open && taskId) {
      fetchTaskData();
    }
  }, [open, taskId]);

  const fetchTaskData = async () => {
    try {
      setFetching(true);
      const response = await getTask(taskId);
      
      if (response.success && response.data) {
        const task = response.data;
        setTitle(task.title);
        setDescription(task.description);
        setPriority(task.priority);
        setSelectedSkills(task.required_skills || []);
        setEstimatedHours(task.estimated_hours?.toString() || "");
        setDueDate(task.due_date || "");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fetch task data");
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async () => {
    if (!title || !description || selectedSkills.length === 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      
      await updateTask(taskId, {
        title,
        description,
        priority,
        required_skills: selectedSkills,
        estimated_hours: estimatedHours ? parseInt(estimatedHours) : undefined,
        due_date: dueDate || undefined,
      });

      toast.success("Task updated successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Task</DialogTitle>
          <DialogDescription>
            Update task details and requirements
          </DialogDescription>
        </DialogHeader>

        {fetching ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {/* Task Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-semibold">
                Task Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g., Implement OAuth2 Authentication"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Provide detailed information about the task..."
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Required Skills */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                Required Skills <span className="text-red-500">*</span>
              </Label>
              <TaskSkillSelector 
                selectedSkills={selectedSkills}
                onSkillsChange={setSelectedSkills}
              />
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority" className="text-sm font-semibold">
                Priority
              </Label>
              <Select value={priority} onValueChange={(value) => setPriority(value as TaskPriority)}>
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Estimated Hours and Due Date */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hours" className="text-sm font-semibold">
                  Estimated Hours
                </Label>
                <Input
                  id="hours"
                  type="number"
                  placeholder="8"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate" className="text-sm font-semibold">
                  Due Date
                </Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || fetching} className="bg-black hover:bg-gray-900">
            {loading ? "Updating..." : "Update Task"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
