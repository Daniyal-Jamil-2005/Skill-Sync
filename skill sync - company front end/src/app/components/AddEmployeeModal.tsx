import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { createEmployee, CreateEmployeeRequest } from "../../services/employeeService";
import { toast } from "sonner";
import { SkillSelector } from "./SkillSelector";
import { DepartmentSelector } from "./DepartmentSelector";
import { SetupBanner } from "./SetupBanner";

interface SkillWithProficiency {
  name: string;
  proficiency: 'Novice' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

interface AddEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddEmployeeModal({ open, onClose, onSuccess }: AddEmployeeModalProps) {
  const [formData, setFormData] = useState<CreateEmployeeRequest>({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    department: "",
    officialSkills: []
  });
  
  const [selectedSkills, setSelectedSkills] = useState<SkillWithProficiency[]>([]);
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState<{
    username: string;
    password: string;
    orgCode: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.role || !formData.department) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      // Convert skills with proficiency to the format expected by backend
      const officialSkills = selectedSkills.map(skill => ({
        name: skill.name,
        category: "technical" as const,
        proficiency: skill.proficiency,
        required_for_role: true
      }));

      const response = await createEmployee({
        ...formData,
        officialSkills
      });
      
      if (response.success && response.credentials) {
        setCredentials({
          username: response.credentials.username,
          password: response.credentials.temp_password,
          orgCode: response.credentials.org_code
        });
        toast.success("Employee created successfully!");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create employee");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      role: "",
      department: "",
      officialSkills: []
    });
    setSelectedSkills([]);
    setCredentials(null);
    onClose();
    if (credentials) {
      onSuccess();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {credentials ? "Employee Created Successfully!" : "Add New Employee"}
          </DialogTitle>
          <DialogDescription>
            {credentials 
              ? "Copy these credentials and share them with the employee via Slack, Teams, or email."
              : "Fill in the employee details. You'll receive credentials to share manually."
            }
          </DialogDescription>
        </DialogHeader>

        {credentials ? (
          <div className="space-y-6">
            <div className="bg-gray-50 border-2 border-black rounded-lg p-6 space-y-5">
              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-black mb-2 block">Organization Code</Label>
                <div className="mt-1 p-4 bg-white border-2 border-gray-200 rounded-lg font-mono text-lg font-bold">
                  {credentials.orgCode}
                </div>
              </div>
              
              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-black mb-2 block">Username</Label>
                <div className="mt-1 p-4 bg-white border-2 border-gray-200 rounded-lg font-mono text-lg font-bold">
                  {credentials.username}
                </div>
              </div>
              
              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-black mb-2 block">Temporary Password</Label>
                <div className="mt-1 p-4 bg-white border-2 border-gray-200 rounded-lg font-mono text-lg font-bold">
                  {credentials.password}
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-5">
              <p className="text-sm text-black font-bold">
                ⚠️ <strong>Important:</strong> Copy these credentials now and share them with the employee. 
                You can also find them later in the Credentials tab.
              </p>
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={() => {
                  // Copy credentials to clipboard
                  const credentialsText = `SkillSync Login Credentials\n\nOrganization Code: ${credentials.orgCode}\nUsername: ${credentials.username}\nTemporary Password: ${credentials.password}\n\nPlease log in at: [Your SkillSync URL]`;
                  navigator.clipboard.writeText(credentialsText);
                  toast.success("Credentials copied to clipboard!");
                }}
                variant="outline" 
                className="flex-1 h-12 text-base font-bold border-2 border-black hover:bg-black hover:text-white"
              >
                Copy Details
              </Button>
              
              <Button 
                onClick={() => {
                  // Create mailto link with pre-filled email
                  const subject = encodeURIComponent("Your SkillSync Account Credentials");
                  const body = encodeURIComponent(`Hi,

Your SkillSync account has been created! Here are your login credentials:

Organization Code: ${credentials.orgCode}
Username: ${credentials.username}
Temporary Password: ${credentials.password}

Please log in at: [Your SkillSync URL]

Welcome to the team!

Best regards,
[Your Name]`);
                  
                  window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
                }}
                variant="outline"
                className="flex-1 h-12 text-base font-bold border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
              >
                Send Email
              </Button>
            </div>

            <Button onClick={handleClose} className="w-full h-12 text-base font-bold mt-3">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <SetupBanner />
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="firstName" className="text-xs font-bold uppercase tracking-wider mb-2 block">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="John"
                  className="h-12 text-base font-medium"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="lastName" className="text-xs font-bold uppercase tracking-wider mb-2 block">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Doe"
                  className="h-12 text-base font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider mb-2 block">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john.doe@company.com"
                className="h-12 text-base font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="role" className="text-xs font-bold uppercase tracking-wider mb-2 block">Job Title *</Label>
                <Input
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="Software Engineer"
                  className="h-12 text-base font-medium"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="department" className="text-xs font-bold uppercase tracking-wider mb-2 block">Department *</Label>
                <DepartmentSelector
                  value={formData.department}
                  onValueChange={(value) => setFormData({ ...formData, department: value })}
                  placeholder="Select department"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="skills" className="text-xs font-bold uppercase tracking-wider mb-2 block">Official Skills (Layer 1)</Label>
              <div className="text-xs text-gray-600 mb-3 font-medium">
                Company-verified skills required for this role. Select department → skill → proficiency level (Novice/Beginner/Intermediate/Advanced/Expert) for each skill.
              </div>
              
              <SkillSelector 
                selectedSkills={selectedSkills}
                onSkillsChange={setSelectedSkills}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleClose} 
                className="flex-1 h-12 text-base font-bold border-2 border-black hover:bg-black hover:text-white"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={loading} 
                className="flex-1 h-12 text-base font-bold bg-black hover:bg-gray-900"
              >
                {loading ? "Creating..." : "Create Employee"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
