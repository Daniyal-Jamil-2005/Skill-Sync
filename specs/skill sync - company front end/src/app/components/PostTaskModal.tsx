import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Switch } from "./ui/switch";
import { toast } from "sonner";
import { createTask } from "../../services/taskService";
import { TaskSkillSelector } from "./TaskSkillSelector";
import { SetupBanner } from "./SetupBanner";

interface PostTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PostTaskModal({ open, onOpenChange }: PostTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [estimatedHours, setEstimatedHours] = useState("");
  const [rewardPoints, setRewardPoints] = useState("");
  const [urgencyLevel, setUrgencyLevel] = useState<string>("medium");
  const [dueDate, setDueDate] = useState("");
  const [autoAssign, setAutoAssign] = useState(true);
  const [autoAssignHours, setAutoAssignHours] = useState("48");

  const handleSubmit = async () => {
    if (!title || !description || selectedSkills.length === 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      const marketDuration = parseInt(autoAssignHours);
      
      // Validate market duration
      if (marketDuration < 1 || marketDuration > 168) {
        toast.error("Market duration must be between 1 and 168 hours");
        return;
      }

      await createTask({
        title,
        description,
        required_skills: selectedSkills,
        priority: urgencyLevel as 'low' | 'medium' | 'high' | 'critical',
        estimated_hours: estimatedHours ? parseInt(estimatedHours) : undefined,
        due_date: dueDate || undefined,
        market_duration_hours: marketDuration,
        tags: []
      });

      toast.success("Task posted successfully to the marketplace!");
      
      // Reset form
      setTitle("");
      setDescription("");
      setSelectedSkills([]);
      setEstimatedHours("");
      setRewardPoints("");
      setUrgencyLevel("medium");
      setDueDate("");
      setAutoAssign(true);
      setAutoAssignHours("48");
      
      onOpenChange(false);
      
      // Reload the page to show the new task
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create task');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Post a New Task</DialogTitle>
          <DialogDescription>
            Create a task for the company-wide marketplace. Employees can claim it, or the AI will auto-assign if unclaimed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <SetupBanner />
          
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

          {/* Estimated Hours and Reward Points */}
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
              <Label htmlFor="points" className="text-sm font-semibold">
                Reward Points
              </Label>
              <Input
                id="points"
                type="number"
                placeholder="100"
                value={rewardPoints}
                onChange={(e) => setRewardPoints(e.target.value)}
              />
            </div>
          </div>

          {/* Urgency Level */}
          <div className="space-y-2">
            <Label htmlFor="urgency" className="text-sm font-semibold">
              Urgency Level
            </Label>
            <Select value={urgencyLevel} onValueChange={setUrgencyLevel}>
              <SelectTrigger id="urgency">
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

          {/* Due Date */}
          <div className="space-y-2">
            <Label htmlFor="dueDate" className="text-sm font-semibold">
              Due Date (Optional)
            </Label>
            <Input
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {/* Market Duration */}
          <div className="space-y-2">
            <Label htmlFor="marketDuration" className="text-sm font-semibold">
              Market Duration (Hours) <span className="text-red-500">*</span>
            </Label>
            <Input
              id="marketDuration"
              type="number"
              min="1"
              max="168"
              placeholder="48"
              value={autoAssignHours}
              onChange={(e) => setAutoAssignHours(e.target.value)}
            />
            <p className="text-xs text-gray-500">
              How long the task stays in the marketplace before AI auto-assigns (1-168 hours)
            </p>
          </div>

          {/* Auto-Assign Toggle */}
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-semibold">AI Auto-Assignment</Label>
                <p className="text-xs text-gray-600">
                  Let the AI automatically assign this task if unclaimed
                </p>
              </div>
              <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-black hover:bg-gray-900">
            Post Task to Marketplace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
