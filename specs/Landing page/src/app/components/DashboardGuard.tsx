import { useEffect, useState, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface DashboardGuardProps {
  children: ReactNode;
}

export function DashboardGuard({ children }: DashboardGuardProps) {
  const [loading, setLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  
  useEffect(() => {
    checkOnboardingStatus();
  }, []);
  
  const checkOnboardingStatus = async () => {
    try {
      setLoading(true);
      
      // Get auth token
      const idToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
      
      if (!idToken) {
        console.error('No authentication token found');
        // Redirect to login
        window.location.href = 'http://localhost:5173/company-auth';
        return;
      }
      
      console.log('Checking onboarding status...');
      
      // Call company profile API
      const response = await fetch(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/api/company/profile',
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${idToken}`
          }
        }
      );
      
      if (!response.ok) {
        if (response.status === 401) {
          console.error('Authentication failed');
          // Redirect to login
          window.location.href = 'http://localhost:5173/company-auth';
          return;
        }
        throw new Error('Failed to fetch company profile');
      }
      
      const data = await response.json();
      console.log('Company profile:', data);
      
      if (data.success && data.data) {
        const isComplete = data.data.onboarding_complete || false;
        setOnboardingComplete(isComplete);
        
        if (!isComplete) {
          console.log('Onboarding not complete, redirecting to onboarding wizard...');
          // Preserve tokens and redirect to onboarding
          window.location.href = 'http://localhost:5173/onboarding';
        }
      } else {
        throw new Error('Invalid profile data');
      }
    } catch (err: any) {
      console.error('Error checking onboarding status:', err);
      // On error, assume onboarding incomplete and redirect
      window.location.href = 'http://localhost:5173/onboarding';
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-gray-900 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }
  
  if (!onboardingComplete) {
    // This shouldn't render because we redirect, but just in case
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-gray-900 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Redirecting to onboarding...</p>
        </div>
      </div>
    );
  }
  
  // Onboarding complete, render dashboard
  return <>{children}</>;
}
