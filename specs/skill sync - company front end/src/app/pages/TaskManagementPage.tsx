import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Clock, User, CheckCircle2, Circle, Bot, Plus, Loader2, Eye, Edit, Trash2, UserPlus } from "lucide-react";
import { listTasks, getTimeUntilAIAssignment, Task } from "../../services/taskService";
import { PostTaskModal } from "../components/PostTaskModal";
import { EditTaskModal } from "../components/task/EditTaskModal";
import { DeleteTaskDialog } from "../components/task/DeleteTaskDialog";
import { ViewTaskModal } from "../components/task/ViewTaskModal";
import { AssignTaskModal } from "../components/task/AssignTaskModal";
import { TaskStatusDropdown } from "../components/task/TaskStatusDropdown";

export function TaskManagementPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPostTaskOpen, setIsPostTaskOpen] = useState(false);
  
  // Modal states
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await listTasks();
      if (response.success && response.data) {
        setTasks(response.data.tasks);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const allTasks = tasks;
  const openTasks = tasks.filter(t => t.status === "open");
  const claimedTasks = tasks.filter(t => t.status === "claimed" || t.status === "in-progress");
  const aiAssignedTasks = tasks.filter(t => t.status === "ai-assigned");
  const completedTasks = tasks.filter(t => t.status === "completed");

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "critical": return "bg-red-100 text-red-800 border-red-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 size={16} className="text-green-600" />;
      case "claimed":
      case "in-progress":
        return <Circle size={16} className="text-blue-600" />;
      case "ai-assigned":
        return <Bot size={16} className="text-purple-600" />;
      default:
        return <Clock size={16} className="text-orange-600" />;
    }
  };

  const TaskList = ({ tasks }: { tasks: Task[] }) => (
    <div className="space-y-3">
      {tasks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No tasks found in this category
        </div>
      ) : (
        tasks.map((task) => {
          const timeUntilAI = getTimeUntilAIAssignment(task);
          const firstSkill = task.required_skills && task.required_skills.length > 0 ? task.required_skills[0] : 'No skill specified';
          
          return (
            <Card key={task.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(task.status)}
                      <h3 className="font-semibold text-lg">{task.title}</h3>
                      <Badge className={getUrgencyColor(task.priority)}>
                        {task.priority}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4">
                      {task.description}
                    </p>

                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Skill:</span>
                        <Badge variant="outline">{firstSkill}</Badge>
                      </div>
                      {task.estimated_hours && (
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          <span className="text-gray-700">{task.estimated_hours}h</span>
                        </div>
                      )}
                      {task.assigned_to && (
                        <div className="flex items-center gap-2">
                          <Bot size={14} className="text-purple-600" />
                          <span className="text-gray-700">
                            {task.assigned_by === 'ai' ? 'AI assigned to' : 'Assigned to'} {task.assigned_to}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedTask(task);
                          setIsViewModalOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedTask(task);
                          setIsEditModalOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedTask(task);
                          setIsAssignModalOpen(true);
                        }}
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Assign
                      </Button>
                      <TaskStatusDropdown
                        taskId={task.id}
                        currentStatus={task.status}
                        onStatusChange={fetchTasks}
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          setSelectedTask(task);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  <div className="text-right">
                    {task.due_date && (
                      <>
                        <p className="text-xs text-gray-500 mb-1">Deadline</p>
                        <p className="text-sm font-medium">
                          {new Date(task.due_date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric' 
                          })}
                        </p>
                      </>
                    )}
                    {task.status === "open" && timeUntilAI !== null && timeUntilAI > 0 && (
                      <p className="text-xs text-orange-600 mt-2">
                        AI assigns in {timeUntilAI}m
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Task Management</h1>
          <p className="text-gray-600">
            View and manage all tasks across the organization
          </p>
        </div>
      </div>

      <PostTaskModal open={isPostTaskOpen} onOpenChange={setIsPostTaskOpen} />

      {/* Task Modals */}
      {selectedTask && (
        <>
          <ViewTaskModal
            open={isViewModalOpen}
            onClose={() => setIsViewModalOpen(false)}
            taskId={selectedTask.id}
          />
          <EditTaskModal
            open={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={fetchTasks}
            taskId={selectedTask.id}
          />
          <DeleteTaskDialog
            open={isDeleteDialogOpen}
            onClose={() => setIsDeleteDialogOpen(false)}
            onSuccess={fetchTasks}
            task={{ id: selectedTask.id, title: selectedTask.title }}
          />
          <AssignTaskModal
            open={isAssignModalOpen}
            onClose={() => setIsAssignModalOpen(false)}
            onSuccess={fetchTasks}
            taskId={selectedTask.id}
            requiredSkills={selectedTask.required_skills}
          />
        </>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-gray-400" size={32} />
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchTasks}>Retry</Button>
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all">
              All Tasks ({allTasks.length})
            </TabsTrigger>
            <TabsTrigger value="open">
              Open Market ({openTasks.length})
            </TabsTrigger>
            <TabsTrigger value="claimed">
              Claimed ({claimedTasks.length})
            </TabsTrigger>
            <TabsTrigger value="ai-assigned">
              AI-Assigned ({aiAssignedTasks.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({completedTasks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <TaskList tasks={allTasks} />
          </TabsContent>

          <TabsContent value="open">
            <TaskList tasks={openTasks} />
          </TabsContent>

          <TabsContent value="claimed">
            <TaskList tasks={claimedTasks} />
          </TabsContent>

          <TabsContent value="ai-assigned">
            <TaskList tasks={aiAssignedTasks} />
          </TabsContent>

          <TabsContent value="completed">
            <TaskList tasks={completedTasks} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
