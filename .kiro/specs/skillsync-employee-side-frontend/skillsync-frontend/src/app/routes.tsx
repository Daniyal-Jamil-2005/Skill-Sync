import { createBrowserRouter } from "react-router";
import { SetupWizard } from "./components/setup-wizard";
import { Dashboard } from "./components/dashboard";
import { HomePage } from "./components/pages/home-page";
import { JobBoardPage } from "./components/pages/job-board-page";
import { MyTasksPage } from "./components/pages/my-tasks-page";
import { MySkillsPage } from "./components/pages/my-skills-page";
import { PerformancePage } from "./components/pages/performance-page";
import { AIPulsePage } from "./components/pages/ai-pulse-page";
import { AIInsightsPage } from "./components/pages/ai-insights-page";
import { SettingsPage } from "./components/pages/settings-page";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: SetupWizard,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
    children: [
      { index: true, Component: HomePage },
      { path: "job-board", Component: JobBoardPage },
      { path: "my-tasks", Component: MyTasksPage },
      { path: "my-skills", Component: MySkillsPage },
      { path: "performance", Component: PerformancePage },
      { path: "ai-pulse", Component: AIPulsePage },
      { path: "ai-insights", Component: AIInsightsPage },
      { path: "settings", Component: SettingsPage },
    ],
  },
]);