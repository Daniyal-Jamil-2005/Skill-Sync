import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { toast } from "sonner";
import { getEmployee, updateEmployee } from "../../../services/employeeService";
import { Loader2 } from "lucide-react";
import { DepartmentSelector } from "../DepartmentSelector";
import { SkillSelector } from "../SkillSelector";

interface SkillWithProficiency {
  name: string;
  proficiency: 'Novice' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

interface EditEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employeeId: string;
}

export function EditEmployeeModal({ open, onClose, onSuccess, employeeId }: EditEmployeeModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<SkillWithProficiency[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (open && employeeId) {
      fetchEmployeeData();
    }
  }, [open, employeeId]);

  const fetchEmployeeData = async () => {
    try {
      setFetching(true);
      const employee = await getEmployee(employeeId);
      
      setFirstName(employee.firstName);
      setLastName(employee.lastName);
      setEmail(employee.email);
      setDepartment(employee.department);
      // Pre-populate existing official skills with proficiency
      setSelectedSkills(employee.officialSkills.map(s => ({
        name: s.name,
        proficiency: s.proficiency || 'Intermediate'
      })));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fetch employee data");
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async () => {
    if (!firstName || !lastName || !email || !department) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      
      const officialSkills = selectedSkills.map(skill => ({
        name: skill.name,
        category: "technical" as const,
        proficiency: skill.proficiency,
        required_for_role: true
      }));

      await updateEmployee(employeeId, {
        firstName,
        lastName,
        email,
        department,
        officialSkills
      });

      toast.success("Employee updated successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update employee");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Employee</DialogTitle>
          <DialogDescription>
            Update employee information and official skills
          </DialogDescription>
        </DialogHeader>

        {fetching ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-sm font-semibold">
                  First Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="firstName"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-sm font-semibold">
                  Last Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lastName"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="john.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                Department <span className="text-red-500">*</span>
              </Label>
              <DepartmentSelector
                value={department}
                onValueChange={setDepartment}
                placeholder="Select department"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold">Official Skills (Layer 1)</Label>
              <div className="text-xs text-gray-500 mb-2">
                Company-verified skills assigned to this employee. Select department → skill → proficiency level for each skill.
              </div>
              <SkillSelector
                selectedSkills={selectedSkills}
                onSkillsChange={setSelectedSkills}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading || fetching} 
            className="bg-black hover:bg-gray-900"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Updating...
              </>
            ) : (
              "Update Employee"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
