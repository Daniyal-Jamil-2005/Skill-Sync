export interface Task {
  id: string;
  title: string;
  description: string;
  requiredSkill: string;
  rewardPoints: number;
  estimatedHours: number;
  urgencyLevel: "low" | "medium" | "high" | "critical";
  status: "open" | "claimed" | "ai-assigned" | "in-progress" | "completed";
  assignedTo?: string;
  claimedBy?: string;
  aiAssignedIn?: number; // minutes until AI assigns
  createdAt: Date;
  deadline: Date;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  avatar: string;
  skills: string[];
  currentCapacity: number; // percentage
  status: "available" | "busy" | "max-capacity" | "overloaded";
  currentTasks: number;
  completedTasks: number;
  performanceScore: number; // 0-100
  utilizationRate: number; // percentage
}

export interface AIAssignment {
  id: string;
  taskId: string;
  taskTitle: string;
  employeeId: string;
  employeeName: string;
  feasibilityScore: number;
  assignedAt: Date;
  reasoning: string;
  skillMatch: number;
  workloadImpact: number;
  growthPotential: number;
}

export const mockTasks: Task[] = [
  {
    id: "T001",
    title: "Implement OAuth2 Authentication",
    description: "Add OAuth2 authentication flow for enterprise SSO integration",
    requiredSkill: "Backend Development",
    rewardPoints: 150,
    estimatedHours: 8,
    urgencyLevel: "high",
    status: "open",
    aiAssignedIn: 45,
    createdAt: new Date(2026, 1, 19),
    deadline: new Date(2026, 1, 22),
  },
  {
    id: "T002",
    title: "Design System Documentation",
    description: "Create comprehensive documentation for the new design system components",
    requiredSkill: "Technical Writing",
    rewardPoints: 100,
    estimatedHours: 12,
    urgencyLevel: "medium",
    status: "open",
    aiAssignedIn: 120,
    createdAt: new Date(2026, 1, 18),
    deadline: new Date(2026, 1, 25),
  },
  {
    id: "T003",
    title: "Database Migration Script",
    description: "Write migration script for PostgreSQL to MongoDB",
    requiredSkill: "Database Administration",
    rewardPoints: 200,
    estimatedHours: 16,
    urgencyLevel: "critical",
    status: "open",
    aiAssignedIn: 15,
    createdAt: new Date(2026, 1, 20),
    deadline: new Date(2026, 1, 21),
  },
  {
    id: "T004",
    title: "Fix Mobile Responsive Issues",
    description: "Resolve layout breaking issues on mobile devices for dashboard",
    requiredSkill: "Frontend Development",
    rewardPoints: 80,
    estimatedHours: 4,
    urgencyLevel: "medium",
    status: "claimed",
    claimedBy: "Sarah Chen",
    createdAt: new Date(2026, 1, 19),
    deadline: new Date(2026, 1, 23),
  },
  {
    id: "T005",
    title: "User Analytics Dashboard",
    description: "Build analytics dashboard with charts and real-time metrics",
    requiredSkill: "Data Visualization",
    rewardPoints: 180,
    estimatedHours: 20,
    urgencyLevel: "low",
    status: "ai-assigned",
    assignedTo: "Marcus Johnson",
    createdAt: new Date(2026, 1, 17),
    deadline: new Date(2026, 1, 28),
  },
  {
    id: "T006",
    title: "API Rate Limiting",
    description: "Implement rate limiting for public API endpoints",
    requiredSkill: "Backend Development",
    rewardPoints: 120,
    estimatedHours: 6,
    urgencyLevel: "high",
    status: "open",
    aiAssignedIn: 90,
    createdAt: new Date(2026, 1, 19),
    deadline: new Date(2026, 1, 24),
  },
  {
    id: "T007",
    title: "Code Review: Payment Module",
    description: "Review and provide feedback on new payment processing module",
    requiredSkill: "Code Review",
    rewardPoints: 60,
    estimatedHours: 3,
    urgencyLevel: "medium",
    status: "open",
    aiAssignedIn: 180,
    createdAt: new Date(2026, 1, 18),
    deadline: new Date(2026, 1, 26),
  },
];

export const mockEmployees: Employee[] = [
  {
    id: "E001",
    name: "Sarah Chen",
    email: "sarah.chen@skillsync.com",
    role: "Senior Frontend Engineer",
    department: "Engineering",
    avatar: "SC",
    skills: ["React", "TypeScript", "CSS", "UI/UX"],
    currentCapacity: 75,
    status: "busy",
    currentTasks: 3,
    completedTasks: 47,
    performanceScore: 92,
    utilizationRate: 75,
  },
  {
    id: "E002",
    name: "Marcus Johnson",
    email: "marcus.j@skillsync.com",
    role: "Data Engineer",
    department: "Engineering",
    avatar: "MJ",
    skills: ["Python", "SQL", "Data Visualization", "ETL"],
    currentCapacity: 85,
    status: "busy",
    currentTasks: 4,
    completedTasks: 62,
    performanceScore: 88,
    utilizationRate: 85,
  },
  {
    id: "E003",
    name: "Emily Rodriguez",
    email: "emily.r@skillsync.com",
    role: "Backend Developer",
    department: "Engineering",
    avatar: "ER",
    skills: ["Node.js", "PostgreSQL", "API Design", "AWS"],
    currentCapacity: 45,
    status: "available",
    currentTasks: 2,
    completedTasks: 38,
    performanceScore: 95,
    utilizationRate: 45,
  },
  {
    id: "E004",
    name: "David Kim",
    email: "david.kim@skillsync.com",
    role: "DevOps Engineer",
    department: "Infrastructure",
    avatar: "DK",
    skills: ["Kubernetes", "CI/CD", "Docker", "Terraform"],
    currentCapacity: 95,
    status: "max-capacity",
    currentTasks: 5,
    completedTasks: 71,
    performanceScore: 90,
    utilizationRate: 95,
  },
  {
    id: "E005",
    name: "Priya Sharma",
    email: "priya.s@skillsync.com",
    role: "Full Stack Developer",
    department: "Engineering",
    avatar: "PS",
    skills: ["React", "Node.js", "MongoDB", "GraphQL"],
    currentCapacity: 30,
    status: "available",
    currentTasks: 1,
    completedTasks: 29,
    performanceScore: 87,
    utilizationRate: 30,
  },
  {
    id: "E006",
    name: "Alex Turner",
    email: "alex.t@skillsync.com",
    role: "Technical Writer",
    department: "Product",
    avatar: "AT",
    skills: ["Documentation", "Technical Writing", "API Docs"],
    currentCapacity: 60,
    status: "busy",
    currentTasks: 2,
    completedTasks: 44,
    performanceScore: 91,
    utilizationRate: 60,
  },
  {
    id: "E007",
    name: "Jordan Lee",
    email: "jordan.lee@skillsync.com",
    role: "QA Engineer",
    department: "Quality",
    avatar: "JL",
    skills: ["Test Automation", "Selenium", "Jest", "QA"],
    currentCapacity: 20,
    status: "available",
    currentTasks: 1,
    completedTasks: 55,
    performanceScore: 89,
    utilizationRate: 20,
  },
  {
    id: "E008",
    name: "Lisa Wang",
    email: "lisa.wang@skillsync.com",
    role: "Database Administrator",
    department: "Infrastructure",
    avatar: "LW",
    skills: ["PostgreSQL", "MongoDB", "Database Migration", "Performance Tuning"],
    currentCapacity: 40,
    status: "available",
    currentTasks: 2,
    completedTasks: 51,
    performanceScore: 93,
    utilizationRate: 40,
  },
];

export const mockAIAssignments: AIAssignment[] = [
  {
    id: "A001",
    taskId: "T005",
    taskTitle: "User Analytics Dashboard",
    employeeId: "E002",
    employeeName: "Marcus Johnson",
    feasibilityScore: 94,
    assignedAt: new Date(2026, 1, 19, 14, 30),
    reasoning: "High skill match in Data Visualization and Python. Current workload allows for this task. Excellent track record with similar projects.",
    skillMatch: 95,
    workloadImpact: 12,
    growthPotential: 8,
  },
  {
    id: "A002",
    taskId: "T008",
    taskTitle: "Security Audit Report",
    employeeId: "E003",
    employeeName: "Emily Rodriguez",
    feasibilityScore: 89,
    assignedAt: new Date(2026, 1, 18, 10, 15),
    reasoning: "Strong backend expertise and low current utilization (45%). Perfect opportunity to leverage her AWS security knowledge.",
    skillMatch: 88,
    workloadImpact: 8,
    growthPotential: 12,
  },
  {
    id: "A003",
    taskId: "T009",
    taskTitle: "Mobile App Testing Suite",
    employeeId: "E007",
    employeeName: "Jordan Lee",
    feasibilityScore: 92,
    assignedAt: new Date(2026, 1, 17, 16, 45),
    reasoning: "Underutilized at 20% capacity. Expert in test automation with Selenium and Jest. High performance score of 89.",
    skillMatch: 93,
    workloadImpact: 5,
    growthPotential: 10,
  },
];

export const getOrgMetrics = () => ({
  companyCode: "SYNC-HQ-992",
  tasksInFlight: 42,
  tasksClaimed: 28,
  tasksAIAssigned: 14,
  workforceUtilization: 85,
  atRiskTasks: 3,
  totalEmployees: mockEmployees.length,
  activeEmployees: mockEmployees.filter(e => e.status !== "available").length,
});
