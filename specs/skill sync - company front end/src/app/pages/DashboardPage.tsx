import { useState, useEffect } from "react";
import { Copy, Clock, MoreVertical, User, AlertTriangle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { toast } from "sonner";
import { getCompanyInfo, getUser } from "../../services/authService";
import { listEmployees, Employee } from "../../services/employeeService";
import { listTasks, Task } from "../../services/taskService";
import { getOverviewAnalytics, OverviewAnalytics } from "../../services/analyticsService";
import { SetupBanner } from "../components/SetupBanner";

export function DashboardPage() {
  const [analytics, setAnalytics] = useState<OverviewAnalytics | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const openTasks = tasks.filter(t => t.status === "open");
  const [copiedCode, setCopiedCode] = useState(false);
  const [companyInfo, setCompanyInfo] = useState<{ companyName: string | null; orgCode: string | null } | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  // Load company info, analytics, tasks, and employees on mount
  useEffect(() => {
    const info = getCompanyInfo();
    const user = getUser();
    
    console.log('=== DashboardPage Loading ===');
    console.log('Company Info from localStorage:', info);
    console.log('User from localStorage:', user);
    
    if (info) {
      setCompanyInfo(info);
    }
    
    if (user) {
      // Extract first name from email if no name is stored
      const emailName = user.email.split('@')[0];
      setUserName(emailName.charAt(0).toUpperCase() + emailName.slice(1));
    }

    // Fetch analytics
    const fetchAnalytics = async () => {
      try {
        const response = await getOverviewAnalytics();
        if (response.success && response.data) {
          setAnalytics(response.data);
        }
      } catch (error) {
        console.error('Failed to load analytics:', error);
      } finally {
        setLoadingAnalytics(false);
      }
    };

    // Fetch real tasks
    const fetchTasks = async () => {
      try {
        const response = await listTasks();
        if (response.success && response.data) {
          setTasks(response.data.tasks);
        }
      } catch (error) {
        console.error('Failed to load tasks:', error);
      } finally {
        setLoadingTasks(false);
      }
    };

    // Fetch real employees
    const fetchEmployees = async () => {
      try {
        const response = await listEmployees();
        if (response.success && response.employees) {
          const mapped = response.employees.map((e: any) => ({
            id: e.id,
            firstName: e.first_name || '',
            lastName: e.last_name || '',
            name: `${e.first_name || ''} ${e.last_name || ''}`.trim(),
            email: e.email || '',
            username: e.username || '',
            role: e.role || '',
            department: e.department_name || e.department?.name || '',
            status: e.status || 'inactive',
            createdAt: e.created_at || '',
            lastLogin: e.last_login || null,
            officialSkills: e.official_skills || [],
            selfDeclaredSkills: e.self_declared_skills || { core_skills: [], growth_skills: [] },
            aiValidatedSkills: e.ai_validated_skills || [],
            skillScores: e.skill_scores ? Object.values(e.skill_scores) : []
          }));
          setEmployees(mapped);
        }
      } catch (error) {
        console.error('Failed to load employees:', error);
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchAnalytics();
    fetchTasks();
    fetchEmployees();
  }, []);

  const handleCopyCode = () => {
    const code = companyInfo?.orgCode || '';
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    toast.success("Company code copied to clipboard");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "critical": return "bg-red-100 text-red-800 border-red-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "text-green-600 bg-green-50 border-green-200";
      case "inactive": return "text-gray-600 bg-gray-50 border-gray-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getCapacityStatus = (employee: Employee) => {
    // For now, return default status since we don't have task data yet
    return {
      status: "available",
      capacity: 0,
      label: "Available"
    };
  };

  return (
    <div className="p-8 space-y-8">
      {/* Welcome Header */}
      {companyInfo && (
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {userName}!
          </h1>
          <p className="text-gray-600 mt-1">
            {companyInfo.companyName || 'Your Company'} Dashboard
          </p>
        </div>
      )}

      {/* Setup Banner - Shows if company hasn't completed onboarding */}
      <SetupBanner />

      {/* Health Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loadingAnalytics ? (
          <div className="col-span-4 flex items-center justify-center py-12">
            <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
          </div>
        ) : analytics ? (
          <>
            {/* Company Code */}
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase tracking-wider">Organization</CardDescription>
                <CardTitle className="text-2xl font-bold">
                  {companyInfo?.orgCode || 'N/A'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyCode}
                  className="w-full flex items-center justify-center gap-2"
                >
                  <Copy size={14} />
                  {copiedCode ? "Copied!" : "Copy Code"}
                </Button>
              </CardContent>
            </Card>

            {/* Tasks in Flight */}
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase tracking-wider">Pace</CardDescription>
                <CardTitle className="text-2xl font-bold">
                  {analytics.tasksInMarket} Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-gray-600">
                  <span className="font-semibold text-green-600">5</span> Claimed / 
                  <span className="font-semibold text-blue-600 ml-1">7</span> AI-Assigned
                </div>
              </CardContent>
            </Card>

            {/* Workforce Utilization */}
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase tracking-wider">Capacity</CardDescription>
                <CardTitle className="text-2xl font-bold">
                  70%
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Progress value={70} className="flex-1" />
                  <span className={`text-xs font-medium ${
                    70 > 80 ? 'text-red-600' : 
                    70 > 60 ? 'text-yellow-600' : 
                    'text-green-600'
                  }`}>
                    {70 > 80 ? 'High' : 
                     70 > 60 ? 'Moderate' : 
                     'Healthy'}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* At-Risk Tasks */}
            <Card className="border-red-200 bg-red-50/30">
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase tracking-wider text-red-800">Bottlenecks</CardDescription>
                <CardTitle className="text-2xl font-bold text-red-600 flex items-center gap-2">
                  <AlertTriangle size={24} />
                  5 At-Risk
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-red-700">
                  Tasks nearing deadline with no assignee
                </p>
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="col-span-4 text-center py-12 text-gray-500">
            Failed to load analytics. Please refresh the page.
          </div>
        )}
      </div>

      {/* Main Operations View - Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Live Task Command Center (65%) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Live Task Command Center</span>
              <Badge variant="outline" className="font-normal">
                {openTasks.length} Open Tasks
              </Badge>
            </CardTitle>
            <CardDescription>
              Tasks currently in the open marketplace awaiting claims
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-gray-50 rounded-lg text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <div className="col-span-4">Task Name</div>
                <div className="col-span-3">Required Skill</div>
                <div className="col-span-2">Reward</div>
                <div className="col-span-2">AI Assigns In</div>
                <div className="col-span-1"></div>
              </div>

              {/* Table Rows */}
              <div className="space-y-1">
                {loadingTasks ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="animate-spin text-gray-400" size={24} />
                  </div>
                ) : openTasks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No open tasks in marketplace
                  </div>
                ) : (
                  openTasks.map((task) => {
                    const timeUntilAI = task.market_expires_at 
                      ? Math.floor((new Date(task.market_expires_at).getTime() - Date.now()) / 1000 / 60)
                      : null;
                    const firstSkill = task.required_skills && task.required_skills.length > 0 ? task.required_skills[0] : 'No skill';
                    
                    return (
                      <div
                        key={task.id}
                        className="grid grid-cols-12 gap-4 px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors items-center border border-gray-100"
                      >
                        <div className="col-span-4">
                          <p className="font-medium text-sm">{task.title}</p>
                          <Badge className={`text-xs mt-1 ${getUrgencyColor(task.priority)}`}>
                            {task.priority}
                          </Badge>
                        </div>
                        <div className="col-span-3 text-sm text-gray-600">
                          {firstSkill}
                        </div>
                        <div className="col-span-2">
                          <span className="text-sm text-gray-600">
                            {task.estimated_hours || 0}h
                          </span>
                        </div>
                        <div className="col-span-2">
                          {timeUntilAI !== null && timeUntilAI > 0 ? (
                            <div className="flex items-center gap-1 text-sm">
                              <Clock size={14} className="text-orange-600" />
                              <span className={timeUntilAI < 30 ? "text-red-600 font-semibold" : "text-gray-700"}>
                                {timeUntilAI}m
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-500">Expired</span>
                          )}
                        </div>
                        <div className="col-span-1 flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreVertical size={16} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => toast.info("Edit task modal would open")}>
                                ✏️ Edit Task Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toast.info("Force assign modal would open")}>
                                🎯 Force Assign
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => toast.success("Task deleted")}
                              >
                                🗑️ Delete/Cancel Task
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: Quick Team Management (35%) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              Workforce Overview
            </CardTitle>
            <CardDescription>
              Current team capacity and availability
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingEmployees ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="animate-spin h-6 w-6 text-blue-600" />
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No employees yet</p>
                <p className="text-sm mt-2">Add employees in Team & Workforce</p>
              </div>
            ) : (
              <div className="space-y-3">
                {employees.slice(0, 8).map((employee) => {
                  const capacityInfo = getCapacityStatus(employee);
                  return (
                    <div
                      key={employee.id}
                      className="group flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all cursor-pointer"
                    >
                      {/* Avatar */}
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-800 to-black text-white rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0">
                        {getInitials(employee.firstName, employee.lastName)}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{employee.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge className={`text-xs px-2 py-0 ${getStatusColor(employee.status)}`}>
                            {employee.status}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {capacityInfo.capacity}% utilized
                          </span>
                        </div>
                      </div>

                      {/* Hover Actions */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => toast.info("View employee profile")}
                        >
                          <User size={14} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}