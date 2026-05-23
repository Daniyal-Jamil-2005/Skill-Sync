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
import { updateTask } from "../../../services/taskService";
import { listEmployees, Employee, getAllEmployeeSkills } from "../../../services/employeeService";
import { Loader2, CheckCircle2 } from "lucide-react";

interface AssignTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  taskId: string;
  requiredSkills?: string[];
}

export function AssignTaskModal({ open, onClose, onSuccess, taskId, requiredSkills = [] }: AssignTaskModalProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (open) {
      fetchEmployees();
    }
  }, [open]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredEmployees(filtered);
    } else {
      setFilteredEmployees(employees);
    }
  }, [searchQuery, employees]);

  const fetchEmployees = async () => {
    try {
      setFetching(true);
      const response = await listEmployees();
      
      if (response.success && response.data) {
        // Filter to only active employees
        const activeEmployees = response.data.employees.filter(emp => emp.status === 'active');
        setEmployees(activeEmployees);
        setFilteredEmployees(activeEmployees);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fetch employees");
    } finally {
      setFetching(false);
    }
  };

  const hasMatchingSkills = (employee: Employee): boolean => {
    if (requiredSkills.length === 0) return false;
    
    const employeeSkills = getAllEmployeeSkills(employee);
    return requiredSkills.some(skill => 
      employeeSkills.some(empSkill => 
        empSkill.toLowerCase() === skill.toLowerCase()
      )
    );
  };

  const getMatchingSkillsCount = (employee: Employee): number => {
    if (requiredSkills.length === 0) return 0;
    
    const employeeSkills = getAllEmployeeSkills(employee);
    return requiredSkills.filter(skill => 
      employeeSkills.some(empSkill => 
        empSkill.toLowerCase() === skill.toLowerCase()
      )
    ).length;
  };

  const handleSubmit = async () => {
    if (!selectedEmployeeId) {
      toast.error("Please select an employee");
      return;
    }

    try {
      setLoading(true);
      
      await updateTask(taskId, {
        assigned_to: selectedEmployeeId,
      });

      toast.success("Task assigned successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to assign task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Assign Task</DialogTitle>
          <DialogDescription>
            Select an employee to assign this task to
          </DialogDescription>
        </DialogHeader>

        {fetching ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            {/* Search */}
            <div className="space-y-2">
              <Label htmlFor="search" className="text-sm font-semibold">
                Search Employees
              </Label>
              <Input
                id="search"
                placeholder="Search by name, email, role, or department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Required Skills Info */}
            {requiredSkills.length > 0 && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm font-semibold text-blue-900 mb-2">Required Skills:</p>
                <div className="flex flex-wrap gap-2">
                  {requiredSkills.map((skill) => (
                    <span key={skill} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Employee List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredEmployees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No employees found
                </div>
              ) : (
                filteredEmployees.map((employee) => {
                  const matchingSkills = hasMatchingSkills(employee);
                  const matchCount = getMatchingSkillsCount(employee);
                  const allSkills = getAllEmployeeSkills(employee);
                  
                  return (
                    <div
                      key={employee.id}
                      onClick={() => setSelectedEmployeeId(employee.id)}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedEmployeeId === employee.id
                          ? 'border-black bg-gray-50'
                          : matchingSkills
                          ? 'border-green-300 bg-green-50 hover:bg-green-100'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{employee.name}</h4>
                            {matchingSkills && (
                              <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs">
                                <CheckCircle2 className="h-3 w-3" />
                                {matchCount} matching skill{matchCount > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{employee.email}</p>
                          <div className="flex gap-4 mt-2 text-sm">
                            <span className="text-gray-500">
                              <span className="font-medium">Role:</span> {employee.role}
                            </span>
                            <span className="text-gray-500">
                              <span className="font-medium">Dept:</span> {employee.department}
                            </span>
                          </div>
                          
                          {/* Employee Skills */}
                          {allSkills.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs text-gray-500 mb-1">Skills:</p>
                              <div className="flex flex-wrap gap-1">
                                {allSkills.slice(0, 8).map((skill) => {
                                  const isRequired = requiredSkills.some(
                                    req => req.toLowerCase() === skill.toLowerCase()
                                  );
                                  return (
                                    <span
                                      key={skill}
                                      className={`px-2 py-0.5 rounded text-xs ${
                                        isRequired
                                          ? 'bg-green-100 text-green-800 font-medium'
                                          : 'bg-gray-100 text-gray-700'
                                      }`}
                                    >
                                      {skill}
                                    </span>
                                  );
                                })}
                                {allSkills.length > 8 && (
                                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                                    +{allSkills.length - 8} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {selectedEmployeeId === employee.id && (
                          <CheckCircle2 className="h-5 w-5 text-black flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || fetching || !selectedEmployeeId} className="bg-black hover:bg-gray-900">
            {loading ? "Assigning..." : "Assign Task"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
