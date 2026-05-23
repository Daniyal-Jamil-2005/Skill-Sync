import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface CompanyConfig {
  departments: string[];
  skills: string[];
  taskTypes: string[];
}

interface CompanyConfigContextType {
  config: CompanyConfig | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const CompanyConfigContext = createContext<CompanyConfigContextType | undefined>(undefined);

interface CompanyConfigProviderProps {
  children: ReactNode;
}

export function CompanyConfigProvider({ children }: CompanyConfigProviderProps) {
  const [config, setConfig] = useState<CompanyConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    fetchCompanyConfig();
  }, []);
  
  const fetchCompanyConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get auth token
      const idToken = localStorage.getItem('skillsync_id_token') || localStorage.getItem('skillsync_token');
      
      if (!idToken) {
        throw new Error('Authentication token not found');
      }
      
      console.log('Fetching company configuration...');
      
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
        throw new Error('Failed to fetch company profile');
      }
      
      const data = await response.json();
      console.log('Company profile data:', data);
      
      if (data.success && data.data) {
        const companyData = data.data;
        
        // Extract configurations
        const configuration: CompanyConfig = {
          departments: companyData.configured_departments || [],
          skills: companyData.configured_skills || [],
          taskTypes: companyData.configured_task_types || []
        };
        
        console.log('Company configuration loaded:', configuration);
        setConfig(configuration);
      } else {
        throw new Error('Invalid profile data');
      }
    } catch (err: any) {
      console.error('Error fetching company config:', err);
      setError(err.message || 'Failed to load company configuration');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-gray-900 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading company configuration...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Configuration Error
            </h2>
            
            <p className="text-gray-600 mb-6">
              {error}
            </p>
            
            <button
              onClick={fetchCompanyConfig}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <CompanyConfigContext.Provider value={{ config, loading, error, refetch: fetchCompanyConfig }}>
      {children}
    </CompanyConfigContext.Provider>
  );
}

export function useCompanyConfig() {
  const context = useContext(CompanyConfigContext);
  if (context === undefined) {
    throw new Error('useCompanyConfig must be used within a CompanyConfigProvider');
  }
  return context;
}
