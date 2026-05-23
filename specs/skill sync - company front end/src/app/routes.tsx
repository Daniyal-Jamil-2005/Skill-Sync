import { createBrowserRouter } from "react-router";
import { DashboardLayout } from "./components/DashboardLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { TaskManagementPage } from "./pages/TaskManagementPage";
import { TeamWorkforcePage } from "./pages/TeamWorkforcePage";
import { AIOperationsPage } from "./pages/AIOperationsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AuthGuard } from "./components/AuthGuard";

const ProtectedDashboardLayout = () => (
  <AuthGuard>
    <DashboardLayout />
  </AuthGuard>
);

export const router = createBrowserRouter([
  {
    path: "/",
    Component: ProtectedDashboardLayout,
    children: [
      { index: true, Component: DashboardPage },
      { path: "tasks", Component: TaskManagementPage },
      { path: "team", Component: TeamWorkforcePage },
      { path: "ai-operations", Component: AIOperationsPage },
      { path: "settings", Component: SettingsPage },
    ],
  },
]);
