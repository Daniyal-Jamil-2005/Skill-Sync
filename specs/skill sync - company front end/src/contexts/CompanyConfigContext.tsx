import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchWithAuth } from '../services/authService';

const API_BASE_URL = 'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod';

// TypeScript interfaces
export interface ConfiguredSkill {
  name: string;
  category: string;
}

export interface ConfiguredDepartment {
  name: string;
  skills: ConfiguredSkill[];
}

export interface CompanyConfig {
  configured_departments: ConfiguredDepartment[]; // New nested structure
  configured_skills: ConfiguredSkill[]; // Flat array for backwards compatibility
  loading: boolean;
  error: string | null;
}

interface CompanyConfigContextType extends CompanyConfig {
  refetch: () => Promise<void>;
}

// Create context with default values
const CompanyConfigContext = createContext<CompanyConfigContextType | undefined>(undefined);

// Provider component
interface CompanyConfigProviderProps {
  children: ReactNode;
}

export function CompanyConfigProvider({ children }: CompanyConfigProviderProps) {
  const [configured_departments, setConfiguredDepartments] = useState<ConfiguredDepartment[]>([]);
  const [configured_skills, setConfiguredSkills] = useState<ConfiguredSkill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanyConfig = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('=== CompanyConfigContext: Fetching company configuration ===');

      const response = await fetchWithAuth(`${API_BASE_URL}/api/company/profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Parse the JSON response
      const data = await response.json();
      
      console.log('CompanyConfigContext: API Response parsed:', data);

      if (data.success && data.data) {
        console.log('CompanyConfigContext: data.data keys:', Object.keys(data.data));
        
        // Extract configured departments and skills from company profile
        const departments = data.data.configured_departments || [];
        const skills = data.data.configured_skills || [];

        // Handle both old flat format and new nested format
        let processedDepartments: ConfiguredDepartment[];
        
        if (departments.length > 0 && typeof departments[0] === 'object' && 'skills' in departments[0]) {
          // New nested format
          console.log('CompanyConfigContext: Using new nested format');
          processedDepartments = departments;
        } else if (departments.length > 0 && typeof departments[0] === 'string') {
          // Old flat format - convert to nested
          console.log('CompanyConfigContext: Converting old flat format to nested');
          processedDepartments = departments.map((deptName: string) => ({
            name: deptName,
            skills: skills // All skills go to all departments in old format
          }));
        } else {
          processedDepartments = [];
        }

        console.log('CompanyConfigContext: Processed data:', {
          departments_count: processedDepartments.length,
          skills_count: skills.length
        });

        setConfiguredDepartments(processedDepartments);
        setConfiguredSkills(skills);
        
        console.log('CompanyConfigContext: State updated successfully');
      } else {
        console.warn('CompanyConfigContext: No configuration data in response');
        setConfiguredDepartments([]);
        setConfiguredSkills([]);
      }
    } catch (err) {
      console.error('CompanyConfigContext: Error fetching company configuration:', err);
      setConfiguredDepartments([]);
      setConfiguredSkills([]);
      setError(err instanceof Error ? err.message : 'Failed to load company configuration');
    } finally {
      setLoading(false);
      console.log('=== CompanyConfigContext: Fetch complete ===');
    }
  };

  // Fetch on mount
  useEffect(() => {
    fetchCompanyConfig();
  }, []);

  const value: CompanyConfigContextType = {
    configured_departments,
    configured_skills,
    loading,
    error,
    refetch: fetchCompanyConfig
  };

  return (
    <CompanyConfigContext.Provider value={value}>
      {children}
    </CompanyConfigContext.Provider>
  );
}

// Custom hook for consuming context
export function useCompanyConfig(): CompanyConfigContextType {
  const context = useContext(CompanyConfigContext);
  
  if (context === undefined) {
    throw new Error('useCompanyConfig must be used within a CompanyConfigProvider');
  }
  
  return context;
}
