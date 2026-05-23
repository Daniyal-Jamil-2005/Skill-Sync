import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { getEmployee, Employee } from "../../../services/employeeService";
import { toast } from "sonner";
import { Loader2, Mail, Briefcase, Calendar, User, Layers } from "lucide-react";

interface ViewEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  employeeId: string;
}

export function ViewEmployeeModal({ open, onClose, employeeId }: ViewEmployeeModalProps) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && employeeId) {
      fetchEmployeeData();
    }
  }, [open, employeeId]);

  const fetchEmployeeData = async () => {
    try {
      setLoading(true);
      const data = await getEmployee(employeeId);
      setEmployee(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load employee data");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800 border-green-200";
      case "inactive": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Employee Details</DialogTitle>
          <DialogDescription>
            Complete employee information and skills profile
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
          </div>
        ) : employee ? (
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{employee.name}</h3>
                  <div className="flex items-center gap-2 text-gray-600 mt-1">
                    <Mail size={14} />
                    <span>{employee.email}</span>
                  </div>
                </div>
                <Badge className={getStatusColor(employee.status)}>
                  {employee.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="flex items-center gap-2">
                  <Briefcase size={16} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Role</p>
                    <p className="font-medium">{employee.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <User size={16} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Department</p>
                    <p className="font-medium">{employee.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Joined</p>
                    <p className="font-medium">
                      {new Date(employee.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <User size={16} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Username</p>
                    <p className="font-medium">{employee.username}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Three-Layer Skills System */}
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <Layers size={18} className="text-blue-600" />
                <h4 className="text-lg font-semibold">Skills (3-Layer System)</h4>
              </div>

              {/* Official Skills (Layer 1) */}
              {employee.officialSkills.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Official Skills (Company Verified)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {employee.officialSkills.map((skill) => (
                      <Badge 
                        key={skill.skill_id} 
                        className="bg-green-100 text-green-800 border-green-200"
                      >
                        {skill.name}
                        {skill.required_for_role && " ⭐"}
                        <span className="ml-1 text-xs">({skill.proficiency})</span>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Self-Declared Core Skills (Layer 2) */}
              {employee.selfDeclaredSkills.core_skills.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Self-Declared Core Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {employee.selfDeclaredSkills.core_skills.map((skill) => (
                      <Badge 
                        key={skill.skill_id} 
                        className="bg-blue-100 text-blue-800 border-blue-200"
                      >
                        {skill.name}
                        <span className="ml-1 text-xs">
                          ({skill.proficiency}, {skill.years_experience}y)
                        </span>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Self-Declared Growth Skills (Layer 2) */}
              {employee.selfDeclaredSkills.growth_skills.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Growth Skills (Learning)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {employee.selfDeclaredSkills.growth_skills.map((skill) => (
                      <Badge 
                        key={skill.skill_id} 
                        className="bg-yellow-100 text-yellow-800 border-yellow-200"
                      >
                        {skill.name}
                        <span className="ml-1 text-xs">
                          (Target: {skill.target_proficiency})
                        </span>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Validated Skills (Layer 3) */}
              {employee.aiValidatedSkills.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    AI Validated Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {employee.aiValidatedSkills.map((skill) => (
                      <Badge 
                        key={skill.skill_id} 
                        className={`${
                          skill.validation_status === 'confirmed' ? 'bg-purple-100 text-purple-800 border-purple-200' :
                          skill.validation_status === 'discovered' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                          'bg-gray-100 text-gray-800 border-gray-200'
                        }`}
                      >
                        {skill.name}
                        <span className="ml-1 text-xs">
                          ({Math.round(skill.confidence * 100)}% confidence)
                        </span>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Skill Scores */}
              {employee.skillScores.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Composite Skill Scores
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {employee.skillScores.slice(0, 6).map((score) => (
                      <div 
                        key={score.skill_name}
                        className="flex justify-between items-center p-2 bg-gray-50 rounded"
                      >
                        <span className="text-sm">{score.skill_name}</span>
                        <span className="text-sm font-semibold text-blue-600">
                          {Math.round(score.composite_score)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {employee.officialSkills.length === 0 && 
               employee.selfDeclaredSkills.core_skills.length === 0 &&
               employee.selfDeclaredSkills.growth_skills.length === 0 &&
               employee.aiValidatedSkills.length === 0 && (
                <p className="text-sm text-gray-500 italic">No skills recorded yet</p>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t">
              <Button onClick={onClose}>Close</Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
