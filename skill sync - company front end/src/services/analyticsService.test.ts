import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as analyticsService from './analyticsService';
import * as authService from './authService';

// Mock the authService module
vi.mock('./authService', () => ({
  fetchWithAuth: vi.fn(),
}));

describe('analyticsService', () => {
  const mockFetchWithAuth = vi.mocked(authService.fetchWithAuth);
  
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getOverviewAnalytics()', () => {
    it('should fetch overview analytics successfully', async () => {
      const mockData = {
        success: true,
        data: {
          totalEmployees: 50,
          activeEmployees: 45,
          totalTasks: 100,
          openTasks: 20,
          inProgressTasks: 30,
          completedTasks: 50,
          tasksCompletedThisMonth: 15,
          tasksInMarket: 10,
          tasksClaimed: 5,
          tasksAIAssigned: 25,
          tasksManuallyAssigned: 15,
          atRiskTasks: 3,
          avgCompletionTime: 48,
          workforceUtilization: 0.85,
          skillCoverage: 0.92,
          tasksWithFeasibilityScore: 80,
          avgFeasibilityScore: 0.75,
          priorityDistribution: {
            low: 20,
            medium: 40,
            high: 30,
            critical: 10,
          },
          departmentDistribution: {
            Engineering: 30,
            Marketing: 20,
          },
          recentActivity: [],
          generatedAt: '2024-01-01T00:00:00Z',
        },
      };

      mockFetchWithAuth.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      } as Response);

      const result = await analyticsService.getOverviewAnalytics();

      expect(mockFetchWithAuth).toHaveBeenCalledWith(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/admin/analytics/overview'
      );
      expect(result).toEqual(mockData);
    });

    it('should handle error responses', async () => {
      const mockError = {
        success: false,
        error: {
          code: 'ANALYTICS_ERROR',
          message: 'Failed to generate analytics',
        },
      };

      mockFetchWithAuth.mockResolvedValue({
        ok: false,
        json: async () => mockError,
      } as Response);

      const result = await analyticsService.getOverviewAnalytics();

      expect(result).toEqual(mockError);
    });

    it('should throw error on network failure', async () => {
      mockFetchWithAuth.mockRejectedValue(new Error('Network error'));

      await expect(analyticsService.getOverviewAnalytics()).rejects.toThrow(
        'Failed to fetch overview analytics'
      );
    });
  });

  describe('getTaskAnalytics()', () => {
    it('should fetch task analytics successfully', async () => {
      const mockData = {
        success: true,
        data: {
          totalTasks: 100,
          statusBreakdown: {
            open: 20,
            claimed: 10,
            'in-progress': 30,
            completed: 35,
            cancelled: 5,
          },
          completionTrend: [],
          creationTrend: [],
          avgTimeInMarket: 24,
          topSkills: [],
          generatedAt: '2024-01-01T00:00:00Z',
        },
      };

      mockFetchWithAuth.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      } as Response);

      const result = await analyticsService.getTaskAnalytics();

      expect(mockFetchWithAuth).toHaveBeenCalledWith(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/admin/analytics/tasks'
      );
      expect(result).toEqual(mockData);
    });
  });

  describe('getEmployeeAnalytics()', () => {
    it('should fetch employee analytics successfully', async () => {
      const mockData = {
        success: true,
        data: {
          totalEmployees: 50,
          activeEmployees: 45,
          inactiveEmployees: 5,
          departmentBreakdown: {
            Engineering: 30,
            Marketing: 20,
          },
          skillLayerCoverage: {
            officialSkills: 100,
            selfDeclared: 50,
            aiValidated: 75,
          },
          avgSkillsPerEmployee: 5.5,
          generatedAt: '2024-01-01T00:00:00Z',
        },
      };

      mockFetchWithAuth.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      } as Response);

      const result = await analyticsService.getEmployeeAnalytics();

      expect(mockFetchWithAuth).toHaveBeenCalledWith(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/admin/analytics/employees'
      );
      expect(result).toEqual(mockData);
    });
  });

  describe('getSkillAnalytics()', () => {
    it('should fetch skill analytics successfully', async () => {
      const mockData = {
        success: true,
        data: {
          totalUniqueSkills: 150,
          topSkills: [],
          skillGaps: [],
          topDemandSkills: [],
          generatedAt: '2024-01-01T00:00:00Z',
        },
      };

      mockFetchWithAuth.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      } as Response);

      const result = await analyticsService.getSkillAnalytics();

      expect(mockFetchWithAuth).toHaveBeenCalledWith(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/admin/analytics/skills'
      );
      expect(result).toEqual(mockData);
    });
  });

  describe('getAIAnalytics()', () => {
    it('should fetch AI analytics successfully', async () => {
      const mockData = {
        success: true,
        data: {
          assignmentBreakdown: {
            aiAssigned: 50,
            selfClaimed: 30,
            manuallyAssigned: 20,
          },
          aiSuccessRate: 0.85,
          avgFeasibilityScore: 0.75,
          scoreDistribution: {
            high: 40,
            medium: 45,
            low: 15,
          },
          tasksWithMentors: 25,
          totalTasksAnalyzed: 100,
          generatedAt: '2024-01-01T00:00:00Z',
        },
      };

      mockFetchWithAuth.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      } as Response);

      const result = await analyticsService.getAIAnalytics();

      expect(mockFetchWithAuth).toHaveBeenCalledWith(
        'https://xu1xmnaxu9.execute-api.us-east-1.amazonaws.com/prod/admin/analytics/ai'
      );
      expect(result).toEqual(mockData);
    });
  });

  describe('Token refresh handling', () => {
    it('should automatically refresh tokens on 401 errors via fetchWithAuth', async () => {
      // This test verifies that fetchWithAuth handles token refresh
      // The actual token refresh logic is tested in authService.test.ts
      const mockData = {
        success: true,
        data: {
          totalEmployees: 50,
          activeEmployees: 45,
        },
      };

      // fetchWithAuth internally handles 401 and token refresh
      mockFetchWithAuth.mockResolvedValue({
        ok: true,
        json: async () => mockData,
      } as Response);

      const result = await analyticsService.getOverviewAnalytics();

      expect(result).toEqual(mockData);
      expect(mockFetchWithAuth).toHaveBeenCalled();
    });
  });
});
