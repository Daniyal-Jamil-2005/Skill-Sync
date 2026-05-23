import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SetupWizard } from './setup-wizard';
import { apiFetch } from '../../employee/services/api';

// Mock the API fetch function
jest.mock('../../employee/services/api');
const mockApiFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;

// Mock the HowItWorksSteps component
jest.mock('./HowItWorksSteps', () => {
  return function HowItWorksSteps() {
    return <div data-testid="how-it-works">How It Works</div>;
  };
});

// Mock UI components
jest.mock('./ui/slider', () => ({
  Slider: ({ value, onValueChange }: any) => (
    <input
      data-testid="slider"
      type="range"
      value={value[0]}
      onChange={(e) => onValueChange([parseInt(e.target.value)])}
    />
  ),
}));

jest.mock('./ui/switch', () => ({
  Switch: ({ checked, onCheckedChange }: any) => (
    <input
      data-testid="switch"
      type="checkbox"
      checked={checked}
      onChange={(e) => onCheckedChange(e.target.checked)}
    />
  ),
}));

const renderSetupWizard = () => {
  return render(
    <BrowserRouter>
      <SetupWizard />
    </BrowserRouter>
  );
};

describe('SetupWizard - Task 2.1: Load initial profile data', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should load initial profile data on mount', async () => {
    // Mock successful API response
    const mockResponse = {
      json: jest.fn().mockResolvedValue({
        success: true,
        data: {
          first_name: 'John',
          last_name: 'Doe',
          department_name: 'Engineering',
          official_skills: ['React', 'TypeScript', 'Node.js']
        }
      })
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Wait for API call to complete
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith('/employee/profile');
    });

    // Check that fullName is populated correctly
    await waitFor(() => {
      const nameInput = screen.getByDisplayValue('John Doe');
      expect(nameInput).toBeInTheDocument();
    });

    // Check that department is populated correctly
    await waitFor(() => {
      const departmentInput = screen.getByDisplayValue('Engineering');
      expect(departmentInput).toBeInTheDocument();
    });
  });

  it('should handle empty official_skills gracefully', async () => {
    // Mock API response with empty official_skills
    const mockResponse = {
      json: jest.fn().mockResolvedValue({
        success: true,
        data: {
          first_name: 'Jane',
          last_name: 'Smith',
          department_name: 'Design',
          official_skills: []
        }
      })
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Wait for API call to complete
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith('/employee/profile');
    });

    // Should not crash and should handle empty skills array
    await waitFor(() => {
      const nameInput = screen.getByDisplayValue('Jane Smith');
      expect(nameInput).toBeInTheDocument();
    });
  });

  it('should handle missing official_skills gracefully', async () => {
    // Mock API response without official_skills field
    const mockResponse = {
      json: jest.fn().mockResolvedValue({
        success: true,
        data: {
          first_name: 'Bob',
          last_name: 'Wilson',
          department_name: 'Marketing'
          // No official_skills field
        }
      })
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Wait for API call to complete
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith('/employee/profile');
    });

    // Should not crash and should handle missing skills field
    await waitFor(() => {
      const nameInput = screen.getByDisplayValue('Bob Wilson');
      expect(nameInput).toBeInTheDocument();
    });
  });

  it('should handle API failure gracefully', async () => {
    // Mock API failure
    mockApiFetch.mockRejectedValue(new Error('API Error'));

    renderSetupWizard();

    // Wait for API call to complete
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith('/employee/profile');
    });

    // Should not crash and should keep default values
    // The component should still render without throwing errors
    expect(screen.getByText('Welcome to SkillSync')).toBeInTheDocument();
  });

  it('should populate fullName correctly with first_name and last_name', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue({
        success: true,
        data: {
          first_name: 'Alice',
          last_name: 'Johnson',
          department_name: 'Product',
          official_skills: ['Figma', 'User Research']
        }
      })
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    await waitFor(() => {
      const nameInput = screen.getByDisplayValue('Alice Johnson');
      expect(nameInput).toBeInTheDocument();
    });
  });

  it('should handle partial name data gracefully', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue({
        success: true,
        data: {
          first_name: 'Charlie',
          // Missing last_name
          department_name: 'Sales',
          official_skills: ['CRM', 'Sales Analytics']
        }
      })
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    await waitFor(() => {
      const nameInput = screen.getByDisplayValue('Charlie');
      expect(nameInput).toBeInTheDocument();
    });
  });
});

describe('SetupWizard - Task 2.3: Step 2 - Skills', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockProfileData = {
    success: true,
    data: {
      first_name: 'John',
      last_name: 'Doe',
      department_name: 'Engineering',
      official_skills: ['React', 'TypeScript', 'Node.js', 'Python']
    }
  };

  it('should display skills selection interface on step 2', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue(mockProfileData)
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Wait for initial load and move to step 2
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    // Mock step 1 API call success
    const mockStep1Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep1Response as any);

    // Click Next to go to step 2
    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Select Your Skills')).toBeInTheDocument();
    });

    // Check that company skills are displayed
    expect(screen.getByText('Company Skills')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('Node.js')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
  });

  it('should allow selecting and deselecting skills', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue(mockProfileData)
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Navigate to step 2
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    const mockStep1Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep1Response as any);

    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Select Your Skills')).toBeInTheDocument();
    });

    // Select React skill
    const reactCheckbox = screen.getByRole('checkbox', { name: /react/i });
    fireEvent.click(reactCheckbox);

    // Check that React appears in selected skills
    await waitFor(() => {
      expect(screen.getByText('Selected Skills (1)')).toBeInTheDocument();
    });

    // Select TypeScript skill
    const typescriptCheckbox = screen.getByRole('checkbox', { name: /typescript/i });
    fireEvent.click(typescriptCheckbox);

    await waitFor(() => {
      expect(screen.getByText('Selected Skills (2)')).toBeInTheDocument();
    });

    // Deselect React skill
    fireEvent.click(reactCheckbox);

    await waitFor(() => {
      expect(screen.getByText('Selected Skills (1)')).toBeInTheDocument();
    });
  });

  it('should handle verification source URLs', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue(mockProfileData)
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Navigate to step 2
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    const mockStep1Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep1Response as any);

    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Select Your Skills')).toBeInTheDocument();
    });

    // Fill in verification sources
    const githubInput = screen.getByPlaceholderText('https://github.com/username');
    const linkedinInput = screen.getByPlaceholderText('https://linkedin.com/in/username');
    const portfolioInput = screen.getByPlaceholderText('https://yourportfolio.com');

    fireEvent.change(githubInput, { target: { value: 'https://github.com/johndoe' } });
    fireEvent.change(linkedinInput, { target: { value: 'https://linkedin.com/in/johndoe' } });
    fireEvent.change(portfolioInput, { target: { value: 'https://johndoe.dev' } });

    expect(githubInput).toHaveValue('https://github.com/johndoe');
    expect(linkedinInput).toHaveValue('https://linkedin.com/in/johndoe');
    expect(portfolioInput).toHaveValue('https://johndoe.dev');
  });

  it('should call PUT /employee/onboarding/step/2 with correct data', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue(mockProfileData)
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Navigate to step 2
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    const mockStep1Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep1Response as any);

    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Select Your Skills')).toBeInTheDocument();
    });

    // Select skills
    fireEvent.click(screen.getByRole('checkbox', { name: /react/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /typescript/i }));

    // Fill verification sources
    const githubInput = screen.getByPlaceholderText('https://github.com/username');
    fireEvent.change(githubInput, { target: { value: 'https://github.com/johndoe' } });

    // Mock step 2 API call success
    const mockStep2Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep2Response as any);

    // Click Next to save step 2
    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith('/employee/onboarding/step/2', {
        method: 'PUT',
        body: JSON.stringify({
          self_declared_skills: ['React', 'TypeScript'],
          flagged_skills: [],
          verification_sources: {
            github_url: 'https://github.com/johndoe'
          }
        })
      });
    });
  });

  it('should handle empty verification sources correctly', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue(mockProfileData)
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Navigate to step 2
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    const mockStep1Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep1Response as any);

    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Select Your Skills')).toBeInTheDocument();
    });

    // Select a skill but don't fill verification sources
    fireEvent.click(screen.getByRole('checkbox', { name: /react/i }));

    // Mock step 2 API call success
    const mockStep2Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep2Response as any);

    // Click Next to save step 2
    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith('/employee/onboarding/step/2', {
        method: 'PUT',
        body: JSON.stringify({
          self_declared_skills: ['React'],
          flagged_skills: [],
          verification_sources: {}
        })
      });
    });
  });

  it('should show error message on API failure', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue(mockProfileData)
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Navigate to step 2
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    const mockStep1Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep1Response as any);

    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Select Your Skills')).toBeInTheDocument();
    });

    // Select a skill
    fireEvent.click(screen.getByRole('checkbox', { name: /react/i }));

    // Mock step 2 API call failure
    const mockStep2Response = {
      json: jest.fn().mockResolvedValue({ 
        success: false, 
        message: 'Failed to save skills data' 
      })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep2Response as any);

    // Click Next to save step 2
    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Failed to save skills data')).toBeInTheDocument();
    });

    // Should not advance to step 3
    expect(screen.queryByText('Step 3 - Availability (placeholder)')).not.toBeInTheDocument();
  });

  it('should handle empty company skills gracefully', async () => {
    const mockResponse = {
      json: jest.fn().mockResolvedValue({
        success: true,
        data: {
          first_name: 'John',
          last_name: 'Doe',
          department_name: 'Engineering',
          official_skills: []
        }
      })
    };
    mockApiFetch.mockResolvedValue(mockResponse as any);

    renderSetupWizard();

    // Navigate to step 2
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    const mockStep1Response = {
      json: jest.fn().mockResolvedValue({ success: true })
    };
    mockApiFetch.mockResolvedValueOnce(mockStep1Response as any);

    fireEvent.click(screen.getByText('Next →'));

    await waitFor(() => {
      expect(screen.getByText('Select Your Skills')).toBeInTheDocument();
    });

    // Should show "No company skills available" message
    expect(screen.getByText('No company skills available')).toBeInTheDocument();
  });
});