import { useState, useEffect } from 'react';
import { Camera, Lock, GithubLogo, LinkedinLogo, Globe, Certificate, CheckCircle, Warning } from '@phosphor-icons/react';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { toast } from 'sonner';
import { apiFetch } from '../../../employee/services/api';

const TASK_TYPES = ['Development', 'Design', 'Code Review', 'Testing', 'Documentation', 'Research'];

interface ProfileData {
  first_name?: string;
  last_name?: string;
  department_name?: string;
  weekly_hours?: number;
  preferred_task_types?: string[];
  email_notifications?: boolean;
  in_app_notifications?: boolean;
  verification_sources?: {
    github_url?: string;
    linkedin_url?: string;
    portfolio_url?: string;
    stackoverflow_url?: string;
  };
}

export function SettingsPage() {
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [weeklyHours, setWeeklyHours] = useState(32);
  const [taskTypes, setTaskTypes] = useState<string[]>([]);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [inAppNotifications, setInAppNotifications] = useState(true);
  const [verificationSources, setVerificationSources] = useState({
    github_url: '',
    linkedin_url: '',
    portfolio_url: '',
    stackoverflow_url: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reverifying, setReverifying] = useState(false);

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/employee/profile');
      const data = await response.json();
      
      if (data.success) {
        const profile: ProfileData = data.data;
        
        // Populate form fields
        setFullName(`${profile.first_name || ''} ${profile.last_name || ''}`.trim());
        setDepartment(profile.department_name || '');
        setWeeklyHours(profile.weekly_hours || 32);
        setTaskTypes(profile.preferred_task_types || []);
        setEmailNotifications(profile.email_notifications !== false);
        setInAppNotifications(profile.in_app_notifications !== false);
        
        if (profile.verification_sources) {
          setVerificationSources({
            github_url: profile.verification_sources.github_url || '',
            linkedin_url: profile.verification_sources.linkedin_url || '',
            portfolio_url: profile.verification_sources.portfolio_url || '',
            stackoverflow_url: profile.verification_sources.stackoverflow_url || '',
          });
        }
      }
    } catch (error) {
      console.error('Failed to load settings data:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const [firstName, ...lastNameParts] = fullName.split(' ');
      const lastName = lastNameParts.join(' ');
      
      const response = await apiFetch('/employee/profile', {
        method: 'PUT',
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Profile updated successfully');
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAvailability = async () => {
    try {
      setSaving(true);
      const response = await apiFetch('/employee/profile', {
        method: 'PUT',
        body: JSON.stringify({
          weekly_hours: weeklyHours,
          preferred_task_types: taskTypes,
          email_notifications: emailNotifications,
          in_app_notifications: inAppNotifications,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Availability settings saved successfully');
      }
    } catch (error) {
      console.error('Failed to save availability:', error);
      toast.error('Failed to save availability settings');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateVerificationSource = async (sourceType: string, url: string) => {
    try {
      const response = await apiFetch('/employee/profile', {
        method: 'PUT',
        body: JSON.stringify({
          [`${sourceType}_url`]: url,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setVerificationSources(prev => ({
          ...prev,
          [`${sourceType}_url`]: url,
        }));
        toast.success('Verification source updated');
      }
    } catch (error) {
      console.error('Failed to update verification source:', error);
      toast.error('Failed to update verification source');
    }
  };

  const handleReverify = async () => {
    try {
      setReverifying(true);
      const response = await apiFetch('/employee/skills/reverify', {
        method: 'POST',
      });

      const data = await response.json();
      if (data.success) {
        toast.success('AI verification started. Check AI Insights for progress.');
      }
    } catch (error) {
      console.error('Failed to start reverification:', error);
      toast.error('Failed to start AI verification');
    } finally {
      setReverifying(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );
    
    if (confirmed) {
      try {
        const response = await apiFetch('/employee/account', {
          method: 'DELETE',
        });

        const data = await response.json();
        if (data.success) {
          // Clear localStorage and redirect to login
          localStorage.removeItem('skillsync_id_token');
          localStorage.removeItem('skillsync_access_token');
          localStorage.removeItem('skillsync_user');
          window.location.href = '/login';
        }
      } catch (error) {
        console.error('Failed to delete account:', error);
        toast.error('Failed to delete account');
      }
    }
  };

  const toggleTaskType = (type: string) => {
    if (taskTypes.includes(type)) {
      setTaskTypes(taskTypes.filter((t) => t !== type));
    } else {
      setTaskTypes([...taskTypes, type]);
    }
  };

  const getVerificationSources = () => [
    {
      name: 'GitHub',
      icon: GithubLogo,
      status: verificationSources.github_url ? 'connected' : 'not_connected',
      url: verificationSources.github_url,
      key: 'github',
    },
    {
      name: 'Stack Overflow',
      icon: Certificate,
      status: verificationSources.stackoverflow_url ? 'connected' : 'not_connected',
      url: verificationSources.stackoverflow_url,
      key: 'stackoverflow',
    },
    {
      name: 'LinkedIn',
      icon: LinkedinLogo,
      status: verificationSources.linkedin_url ? 'connected' : 'not_connected',
      url: verificationSources.linkedin_url,
      key: 'linkedin',
    },
    {
      name: 'Portfolio',
      icon: Globe,
      status: verificationSources.portfolio_url ? 'connected' : 'not_connected',
      url: verificationSources.portfolio_url,
      key: 'portfolio',
    },
  ];

  if (loading) {
    return (
      <div className="max-w-[900px]">
        {/* Page Header */}
        <div className="mb-8 animate-fade-up">
          <h1 className="text-[32px] font-[800] text-[#0a0a0a] mb-2" style={{ letterSpacing: '-1px' }}>
            Settings
          </h1>
          <p style={{ color: 'rgba(0,0,0,0.45)' }}>Manage your account and preferences</p>
        </div>

        {/* Loading State */}
        <div className="space-y-6">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="bg-white rounded-xl p-8 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-32 mb-6"></div>
              <div className="space-y-4">
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[900px]">
      {/* Page Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="text-[32px] font-[800] text-[#0a0a0a] mb-2" style={{ letterSpacing: '-1px' }}>
          Settings
        </h1>
        <p style={{ color: 'rgba(0,0,0,0.45)' }}>Manage your account and preferences</p>
      </div>

      {/* Profile Section */}
      <div className="bg-white border border-[#f0f0f0] rounded-xl p-8 mb-6 shadow-[0_2px_8px_rgba(0,0,0,0.06)] animate-fade-scale">
        <h2 className="text-xs font-[700] uppercase tracking-[1.5px] mb-6" style={{ color: 'rgba(0,0,0,0.45)' }}>
          Profile
        </h2>

        {/* Avatar Upload */}
        <div className="flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-400 to-gray-600" />
          <button className="px-4 py-2 border border-[#e0e0e0] rounded-lg text-sm font-[700] hover:border-[#0a0a0a] hover:bg-[#f5f5f5] transition-button flex items-center gap-2">
            <Camera weight="bold" size={16} />
            Change Photo
          </button>
        </div>

        <div className="space-y-6">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-[700] uppercase tracking-[1.5px] mb-2" style={{ color: 'rgba(0,0,0,0.45)' }}>
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 border border-[#e0e0e0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a0a0a] focus:border-[#0a0a0a]"
            />
          </div>

          {/* Department (Read-only) */}
          <div>
            <label className="block text-sm font-[700] uppercase tracking-[1.5px] mb-2" style={{ color: 'rgba(0,0,0,0.45)' }}>
              Department
            </label>
            <div className="relative">
              <input
                type="text"
                value={department}
                readOnly
                className="w-full px-4 py-3 bg-[#f5f5f5] text-[#0a0a0a] rounded-lg cursor-not-allowed"
              />
              <Lock weight="bold" size={20} className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: 'rgba(0,0,0,0.45)' }} />
            </div>
            <p className="mt-2 text-xs" style={{ color: 'rgba(0,0,0,0.45)' }}>
              Set by your company admin
            </p>
          </div>
        </div>

        <button
          onClick={handleSaveProfile}
          disabled={saving}
          className="mt-6 px-6 py-3 bg-[#0a0a0a] text-white rounded-lg font-[700] hover:bg-[#1f1f1f] transition-button hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? (
            <>
              <div className="button-spinner" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle weight="bold" size={18} />
              Save Changes
            </>
          )}
        </button>
      </div>

      {/* Availability Section */}
      <div className="bg-white border border-[#f0f0f0] rounded-xl p-8 mb-6 shadow-[0_2px_8px_rgba(0,0,0,0.06)] animate-fade-scale stagger-100">
        <h2 className="text-xs font-[700] uppercase tracking-[1.5px] mb-6" style={{ color: 'rgba(0,0,0,0.45)' }}>
          Availability
        </h2>

        {/* Weekly Hours Slider */}
        <div className="mb-8">
          <label className="block text-sm font-[700] uppercase tracking-[1.5px] mb-4" style={{ color: 'rgba(0,0,0,0.45)' }}>
            Weekly Hours
          </label>
          <div className="text-center mb-4">
            <span className="text-[36px] font-[800]" style={{ letterSpacing: '-1px' }}>
              {weeklyHours}
            </span>
            <span className="text-lg ml-2" style={{ color: 'rgba(0,0,0,0.45)' }}>hrs/week</span>
          </div>
          <Slider
            value={[weeklyHours]}
            onValueChange={(value) => setWeeklyHours(value[0])}
            max={40}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between mt-2 text-sm" style={{ color: 'rgba(0,0,0,0.45)' }}>
            <span>Part-time</span>
            <span>Full-time</span>
          </div>
        </div>

        {/* Task Types */}
        <div className="mb-8">
          <label className="block text-sm font-[700] uppercase tracking-[1.5px] mb-4" style={{ color: 'rgba(0,0,0,0.45)' }}>
            Preferred Task Types
          </label>
          <div className="flex flex-wrap gap-2">
            {TASK_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => toggleTaskType(type)}
                className={`px-4 py-2 rounded-lg font-[700] transition-badge ${
                  taskTypes.includes(type)
                    ? 'bg-[#0a0a0a] text-white'
                    : 'border border-[#e0e0e0] text-[#0a0a0a] hover:border-[#0a0a0a]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSaveAvailability}
          disabled={saving}
          className="px-6 py-3 bg-[#0a0a0a] text-white rounded-lg font-[700] hover:bg-[#1f1f1f] transition-button hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? (
            <>
              <div className="button-spinner" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle weight="bold" size={18} />
              Save Changes
            </>
          )}
        </button>
      </div>

      {/* Verification Sources Section */}
      <div className="bg-white border border-[#f0f0f0] rounded-xl p-8 mb-6 shadow-[0_2px_8px_rgba(0,0,0,0.06)] animate-fade-scale stagger-150">
        <h2 className="text-xs font-[700] uppercase tracking-[1.5px] mb-6" style={{ color: 'rgba(0,0,0,0.45)' }}>
          Verification Sources
        </h2>

        <div className="space-y-4 mb-6">
          {getVerificationSources().map((source) => {
            const Icon = source.icon;
            return (
              <div
                key={source.name}
                className="flex items-center justify-between p-4 border border-[#f0f0f0] rounded-lg hover:border-[#d0d0d0] transition-all"
              >
                <div className="flex items-center gap-3">
                  <Icon weight="bold" size={24} className="text-[#0a0a0a]" />
                  <div>
                    <div className="font-[700] text-[#0a0a0a] flex items-center gap-2">
                      {source.name}
                      {source.status === 'connected' && (
                        <CheckCircle weight="fill" size={16} className="text-[#16a34a]" />
                      )}
                    </div>
                    <div className="text-sm" style={{ color: 'rgba(0,0,0,0.45)' }}>
                      {source.status === 'connected' ? source.url : 'Not connected'}
                    </div>
                  </div>
                </div>
                <button className="px-4 py-2 border border-[#e0e0e0] rounded-lg text-sm font-[700] hover:border-[#0a0a0a] hover:bg-[#f5f5f5] transition-button">
                  {source.status === 'connected' ? 'Update' : 'Connect'}
                </button>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleReverify}
          disabled={reverifying}
          className="w-full px-6 py-3 border border-[#0a0a0a] text-[#0a0a0a] rounded-lg font-[700] hover:bg-[#f5f5f5] transition-button flex items-center justify-center gap-2"
        >
          {reverifying ? (
            <>
              <div className="button-spinner" style={{ borderTopColor: '#0a0a0a', borderColor: 'rgba(0,0,0,0.2)' }} />
              Re-running verification...
            </>
          ) : (
            'Re-run AI Verification'
          )}
        </button>
      </div>

      {/* Notification Preferences Section */}
      <div className="bg-white border border-[#f0f0f0] rounded-xl p-8 mb-6 shadow-[0_2px_8px_rgba(0,0,0,0.06)] animate-fade-scale stagger-200">
        <h2 className="text-xs font-[700] uppercase tracking-[1.5px] mb-6" style={{ color: 'rgba(0,0,0,0.45)' }}>
          Notification Preferences
        </h2>

        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between p-4 border border-[#f0f0f0] rounded-lg">
            <div>
              <div className="font-[700] text-[#0a0a0a]">Email Notifications</div>
              <div className="text-sm" style={{ color: 'rgba(0,0,0,0.45)' }}>
                Receive updates via email
              </div>
            </div>
            <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
          </div>

          <div className="flex items-center justify-between p-4 border border-[#f0f0f0] rounded-lg">
            <div>
              <div className="font-[700] text-[#0a0a0a]">In-App Notifications</div>
              <div className="text-sm" style={{ color: 'rgba(0,0,0,0.45)' }}>
                Receive updates in the application
              </div>
            </div>
            <Switch checked={inAppNotifications} onCheckedChange={setInAppNotifications} />
          </div>
        </div>

        <button
          onClick={handleSaveAvailability}
          disabled={saving}
          className="px-6 py-3 bg-[#0a0a0a] text-white rounded-lg font-[700] hover:bg-[#1f1f1f] transition-button hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? (
            <>
              <div className="button-spinner" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle weight="bold" size={18} />
              Save Changes
            </>
          )}
        </button>
      </div>

      {/* Danger Zone */}
      <div className="bg-white border-2 border-[#dc2626] rounded-xl p-8 animate-fade-scale stagger-250">
        <div className="flex items-center gap-2 mb-4">
          <Warning weight="fill" size={24} className="text-[#dc2626]" />
          <h2 className="text-xs font-[700] uppercase tracking-[1.5px] text-[#dc2626]">
            Danger Zone
          </h2>
        </div>
        <p className="text-sm mb-4" style={{ color: 'rgba(0,0,0,0.65)' }}>
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <button 
          onClick={handleDeleteAccount}
          className="px-6 py-3 bg-[#dc2626] text-white rounded-lg font-[700] hover:bg-[#b91c1c] transition-button"
        >
          Delete My Account
        </button>
      </div>
    </div>
  );
}
