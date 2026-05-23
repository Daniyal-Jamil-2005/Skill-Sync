import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { toast } from "sonner";
import { updateTask, TaskStatus } from "../../../services/taskService";

interface TaskStatusDropdownProps {
  taskId: string;
  currentStatus: TaskStatus;
  onStatusChange: () => void;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'claimed', label: 'Claimed' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export function TaskStatusDropdown({ taskId, currentStatus, onStatusChange }: TaskStatusDropdownProps) {
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    try {
      setLoading(true);
      
      await updateTask(taskId, {
        status: newStatus as TaskStatus,
      });

      toast.success("Task status updated successfully!");
      onStatusChange();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update task status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Select 
      value={currentStatus} 
      onValueChange={handleStatusChange}
      disabled={loading}
    >
      <SelectTrigger className="w-[140px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
