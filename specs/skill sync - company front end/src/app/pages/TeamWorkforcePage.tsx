import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Mail, Briefcase, TrendingUp, Award, UserPlus, Loader2, Layers, Key, Eye, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { listEmployees, Employee, getAllEmployeeSkills } from "../../services/employeeService";
import { AddEmployeeModal } from "../components/AddEmployeeModal";
import { EmployeeCredentialsTab } from "../components/EmployeeCredentialsTab";
import { ViewEmployeeModal } from "../components/employee/ViewEmployeeModal";
import { EditEmployeeModal } from "../components/employee/EditEmployeeModal";
import { DeleteEmployeeDialog } from "../components/employee/DeleteEmployeeDialog";

export function TeamWorkforcePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Modal states for CRUD operations
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await listEmployees();
      if (response.success && response.employees) {
        const mapped = response.employees.map((e: any) => ({
          id: e.id,
          firstName: e.first_name || '',
          lastName: e.last_name || '',
          name: `${e.first_name || ''} ${e.last_name || ''}`.trim(),
          email: e.email || '',
          username: e.username || '',
          role: e.role || '',
          department: e.department_name || e.department?.name || '',
          status: e.status || 'inactive',
          createdAt: e.created_at || '',
          lastLogin: e.last_login || null,
          officialSkills: e.official_skills || [],
          selfDeclaredSkills: e.self_declared_skills || { core_skills: [], growth_skills: [] },
          aiValidatedSkills: e.ai_validated_skills || [],
          skillScores: e.skill_scores ? Object.values(e.skill_scores) : []
        }));
        setEmployees(mapped);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAddSuccess = () => {
    fetchEmployees();
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800 border-green-200";
      case "inactive": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-96">
        <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Team & Workforce</h1>
          <p className="text-gray-600">
            Employee roster, skills matrix, and login credentials
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview" className="gap-2">
            <Layers size={16} />
            Overview
          </TabsTrigger>
          <TabsTrigger value="credentials" className="gap-2">
            <Key size={16} />
            Credentials
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase">Total Employees</CardDescription>
                <CardTitle className="text-3xl">{employees.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase">Active</CardDescription>
                <CardTitle className="text-3xl text-green-600">
                  {employees.filter(e => e.status === "active").length}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase">Inactive</CardDescription>
                <CardTitle className="text-3xl text-gray-600">
                  {employees.filter(e => e.status === "inactive").length}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs uppercase">Total Skills</CardDescription>
                <CardTitle className="text-3xl text-blue-600">
                  {new Set(employees.flatMap(e => getAllEmployeeSkills(e))).size}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Employee Grid */}
          {employees.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <UserPlus size={48} className="text-gray-400" />
                <div>
                  <h3 className="text-xl font-semibold mb-2">No employees yet</h3>
                  <p className="text-gray-600 mb-4">Get started by adding your first employee</p>
                  <Button onClick={() => setShowAddModal(true)} className="gap-2">
                    <UserPlus size={18} />
                    Add Employee
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {employees.map((employee) => (
                <Card key={employee.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-gray-800 to-black text-white rounded-full flex items-center justify-center font-bold text-xl flex-shrink-0">
                          {getInitials(employee.firstName, employee.lastName)}
                        </div>
                        <div>
                          <CardTitle className="text-xl mb-1">{employee.name}</CardTitle>
                          <CardDescription className="flex items-center gap-2">
                            <Mail size={14} />
                            {employee.email}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge className={getStatusColor(employee.status)}>
                        {employee.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Role & Department */}
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <Briefcase size={16} className="text-gray-400" />
                        <span className="text-gray-700">{employee.role}</span>
                      </div>
                      <div className="text-gray-500">
                        {employee.department}
                      </div>
                    </div>

                    {/* Skills */}
                    <div>
                      <p className="text-xs font-semibold text-gray-600 mb-2 uppercase flex items-center gap-1">
                        <Layers size={12} />
                        Skills (3-Layer System)
                      </p>
                      {getAllEmployeeSkills(employee).length > 0 ? (
                        <div className="space-y-2">
                          {/* Official Skills */}
                          {employee.officialSkills && employee.officialSkills.length > 0 && (
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Official (Company Verified)</p>
                              <div className="flex flex-wrap gap-1">
                                {employee.officialSkills.map((skill) => (
                                  <Badge key={skill.skill_id} className="bg-green-100 text-green-800 text-xs">
                                    {skill.name}
                                    {skill.required_for_role && " ⭐"}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {/* Self-Declared Core Skills */}
                          {employee.selfDeclaredSkills?.core_skills && employee.selfDeclaredSkills.core_skills.length > 0 && (
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Self-Declared</p>
                              <div className="flex flex-wrap gap-1">
                                {employee.selfDeclaredSkills.core_skills.map((skill) => (
                                  <Badge key={skill.skill_id} className="bg-blue-100 text-blue-800 text-xs">
                                    {skill.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {/* AI Validated Skills */}
                          {employee.aiValidatedSkills && employee.aiValidatedSkills.length > 0 && (
                            <div>
                              <p className="text-xs text-gray-500 mb-1">AI Validated</p>
                              <div className="flex flex-wrap gap-1">
                                {employee.aiValidatedSkills.map((skill) => (
                                  <Badge 
                                    key={skill.skill_id} 
                                    className={`text-xs ${
                                      skill.validation_status === 'confirmed' ? 'bg-purple-100 text-purple-800' :
                                      skill.validation_status === 'discovered' ? 'bg-orange-100 text-orange-800' :
                                      'bg-gray-100 text-gray-800'
                                    }`}
                                  >
                                    {skill.name} ({Math.round(skill.confidence * 100)}%)
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400">No skills added yet</p>
                      )}
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
                          <TrendingUp size={14} />
                        </div>
                        <p className="text-lg font-bold">0</p>
                        <p className="text-xs text-gray-500">Active Tasks</p>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
                          <Award size={14} />
                        </div>
                        <p className="text-lg font-bold">0</p>
                        <p className="text-xs text-gray-500">Completed</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 gap-1"
                        onClick={() => {
                          setSelectedEmployee(employee);
                          setIsViewModalOpen(true);
                        }}
                      >
                        <Eye size={14} />
                        View
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 gap-1"
                        onClick={() => {
                          setSelectedEmployee(employee);
                          setIsEditModalOpen(true);
                        }}
                      >
                        <Edit size={14} />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          setSelectedEmployee(employee);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 size={14} />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="credentials">
          <EmployeeCredentialsTab employees={employees} />
        </TabsContent>
      </Tabs>

      <AddEmployeeModal 
        open={showAddModal} 
        onClose={() => setShowAddModal(false)}
        onSuccess={handleAddSuccess}
      />

      {/* View Employee Modal */}
      {selectedEmployee && (
        <ViewEmployeeModal
          open={isViewModalOpen}
          onClose={() => {
            setIsViewModalOpen(false);
            setSelectedEmployee(null);
          }}
          employeeId={selectedEmployee.id}
        />
      )}

      {/* Edit Employee Modal */}
      {selectedEmployee && (
        <EditEmployeeModal
          open={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedEmployee(null);
          }}
          onSuccess={() => {
            fetchEmployees();
            setIsEditModalOpen(false);
            setSelectedEmployee(null);
          }}
          employeeId={selectedEmployee.id}
        />
      )}

      {/* Delete Employee Dialog */}
      {selectedEmployee && (
        <DeleteEmployeeDialog
          open={isDeleteDialogOpen}
          onClose={() => {
            setIsDeleteDialogOpen(false);
            setSelectedEmployee(null);
          }}
          onSuccess={() => {
            fetchEmployees();
            setIsDeleteDialogOpen(false);
            setSelectedEmployee(null);
          }}
          employee={{
            id: selectedEmployee.id,
            name: selectedEmployee.name
          }}
        />
      )}
    </div>
  );
}