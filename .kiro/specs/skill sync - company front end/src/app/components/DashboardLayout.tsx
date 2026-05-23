import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router";
import { 
  SquaresFour, 
  ClipboardText, 
  UsersThree, 
  Robot, 
  GearSix, 
  Bell,
  BellRinging,
  Lightning,
  UserPlus,
  SignOut,
  Power
} from "@phosphor-icons/react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { PostTaskModal } from "./PostTaskModal";
import { AddEmployeeModal } from "./AddEmployeeModal";
import { ProfileSettingsModal } from "./ProfileSettingsModal";
import { PreferencesModal } from "./PreferencesModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Switch } from "./ui/switch";
import { Toaster } from "./ui/sonner";
import { getProfile, ProfileData } from "../../services/profileService";
import { signOut } from "../../services/authService";
import { CompanyConfigProvider } from "../../contexts/CompanyConfigContext";

export function DashboardLayout() {
  const location = useLocation();
  const [isPostTaskOpen, setIsPostTaskOpen] = useState(false);
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [aiAgentActive, setAiAgentActive] = useState(true);
  const [notifications] = useState(7);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Fetch profile data on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        // Fallback to token data if profile fetch fails
      } finally {
        setProfileLoading(false);
      }
    };
    
    fetchProfile();
  }, []);

  // Handle profile update
  const handleProfileUpdate = (updatedProfile: ProfileData) => {
    setProfile(updatedProfile);
  };

  // Handle sign out
  const handleSignOut = async () => {
    await signOut();
  };

  // Get display initials
  const getInitials = () => {
    if (!profile) return 'U';
    const name = profile.display_name || profile.email;
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const navItems = [
    { path: "/", icon: SquaresFour, label: "Dashboard" },
    { path: "/tasks", icon: ClipboardText, label: "Task Management" },
    { path: "/team", icon: UsersThree, label: "Team & Workforce" },
    { path: "/ai-operations", icon: Robot, label: "AI Operations" },
    { path: "/settings", icon: GearSix, label: "Settings" },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <CompanyConfigProvider>
      <div className="flex h-screen bg-white">
      {/* Left Sidebar - Bold Black */}
      <aside className="w-64 bg-black text-white flex flex-col border-r border-gray-900">
        {/* Logo */}
        <div className="p-6 border-b border-gray-900 flex items-center justify-center">
          <img 
            src="/skillsync_White.png" 
            alt="SkillSync" 
            className="w-[200px] h-[200px] object-contain"
          />
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  active
                    ? "bg-white text-black font-bold"
                    : "text-gray-400 hover:bg-gray-900 hover:text-white"
                }`}
              >
                <Icon size={22} weight={active ? "bold" : "regular"} />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* AI Agent Status */}
        <div className="p-4 border-t border-gray-900">
          <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Power 
                  className={aiAgentActive ? "text-white" : "text-gray-600"} 
                  size={18} 
                  weight="bold"
                />
                <span className="text-xs font-bold uppercase tracking-wider">AI Agent</span>
              </div>
              <Switch
                checked={aiAgentActive}
                onCheckedChange={setAiAgentActive}
              />
            </div>
            <p className="text-xs text-gray-500 font-medium">
              {aiAgentActive ? "Actively monitoring tasks" : "Paused"}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header - Bold Black and White */}
        <header className="bg-white px-8 py-4 relative">
          <div className="flex items-center justify-between">
            {/* Black Bento Tile - full width single line */}
            <div className="flex-1 flex items-center justify-start pl-8 pr-8">
              <div className="bg-black rounded-2xl px-6 py-4 shadow-lg border border-gray-800 flex-1 mr-8">
                <h1 className="text-xl font-black text-white tracking-tight whitespace-nowrap">
                  IDENTIFY SKILLS, REDUCE BURNOUT, INCREASE EFFICIENCY WITH SKILL SYNC AI
                </h1>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex-1 flex items-center justify-end gap-4">
              {/* Primary Action Button - Bold Black */}
              <Button
                size="lg"
                className="bg-black hover:bg-gray-900 text-white px-8 py-6 text-base font-bold border-2 border-black hover:border-gray-900 transition-all"
                onClick={() => setIsPostTaskOpen(true)}
              >
                <Lightning size={22} weight="bold" className="mr-2" />
                POST NEW TASK
              </Button>

              {/* Add Employee Button - Bold Outline */}
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-black px-6 py-6 font-bold hover:bg-black hover:text-white transition-all"
                onClick={() => setIsAddEmployeeOpen(true)}
              >
                <UserPlus size={20} weight="bold" className="mr-2" />
                Add Employee
              </Button>

              {/* Notifications - Removed Badge */}
              <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell size={24} weight="bold" />
              </button>

              {/* User Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-bold text-sm border-2 border-black">
                      {profileLoading ? '...' : getInitials()}
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div>
                      {profileLoading ? (
                        <>
                          <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-32 animate-pulse"></div>
                        </>
                      ) : (
                        <>
                          <p className="font-bold">{profile?.display_name || 'User'}</p>
                          <p className="text-xs text-gray-500 font-medium">{profile?.email || ''}</p>
                        </>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setIsProfileSettingsOpen(true)}>
                    <GearSix className="mr-2 h-4 w-4" weight="bold" />
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setIsPreferencesOpen(true)}>
                    <GearSix className="mr-2 h-4 w-4" weight="bold" />
                    Preferences
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600 font-bold" onClick={handleSignOut}>
                    <SignOut className="mr-2 h-4 w-4" weight="bold" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-white">
          <Outlet />
        </main>
      </div>

      {/* Modals */}
      <PostTaskModal open={isPostTaskOpen} onOpenChange={setIsPostTaskOpen} />
      <AddEmployeeModal 
        open={isAddEmployeeOpen} 
        onClose={() => setIsAddEmployeeOpen(false)}
        onSuccess={() => {
          setIsAddEmployeeOpen(false);
          // Optionally refresh data here
        }}
      />
      <ProfileSettingsModal
        open={isProfileSettingsOpen}
        onClose={() => setIsProfileSettingsOpen(false)}
        onProfileUpdate={handleProfileUpdate}
      />
      <PreferencesModal
        open={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
      />
      
      {/* Toast Notifications */}
      <Toaster />
    </div>
    </CompanyConfigProvider>
  );
}