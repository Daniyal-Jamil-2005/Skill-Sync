import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Copy, Check, Download } from "lucide-react";
import { toast } from "sonner";
import { Employee } from "../../services/employeeService";

interface EmployeeCredentialsTabProps {
  employees: Employee[];
}

export function EmployeeCredentialsTab({ employees }: EmployeeCredentialsTabProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      toast.success(`${fieldName} copied!`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const copyAllCredentials = (employee: Employee) => {
    const credentials = `
Employee: ${employee.name}
Email: ${employee.email}
Username: ${employee.username}
Organization Code: [Your Org Code]
Temporary Password: [Generated on creation]
Login URL: http://localhost:5173/employee-login

Instructions:
1. Go to the login page
2. Enter the organization code
3. Enter username: ${employee.username}
4. Enter the temporary password
5. Change password after first login
    `.trim();

    copyToClipboard(credentials, "All credentials");
  };

  const exportAllCredentials = () => {
    const csv = [
      "Name,Email,Username,Department,Role,Status,Created At",
      ...employees.map(emp => 
        `"${emp.name}","${emp.email}","${emp.username}","${emp.department}","${emp.role}","${emp.status}","${emp.createdAt}"`
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `employee-credentials-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Credentials exported!");
  };

  const CopyButton = ({ text, label }: { text: string; label: string }) => {
    const fieldId = `${label}-${text}`;
    const isCopied = copiedField === fieldId;

    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => copyToClipboard(text, fieldId)}
        className="h-8 px-2"
      >
        {isCopied ? (
          <Check size={14} className="text-green-600" />
        ) : (
          <Copy size={14} />
        )}
      </Button>
    );
  };

  if (employees.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="text-gray-400 text-6xl">🔑</div>
          <div>
            <h3 className="text-xl font-semibold mb-2">No employees yet</h3>
            <p className="text-gray-600">Create employees to see their credentials here</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Employee Credentials</h2>
          <p className="text-gray-600 text-sm mt-1">
            Copy and share login credentials with your employees
          </p>
        </div>
        <Button onClick={exportAllCredentials} variant="outline" className="gap-2">
          <Download size={16} />
          Export CSV
        </Button>
      </div>

      {/* Info Banner */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <div className="text-blue-600 text-xl">ℹ️</div>
            <div className="flex-1">
              <h4 className="font-semibold text-blue-900 mb-1">How to share credentials</h4>
              <p className="text-sm text-blue-800">
                Click the copy button next to each field to copy it to your clipboard. 
                Share the credentials with employees via Slack, Teams, email, or any secure channel.
                Employees should change their password after first login.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Credentials Cards */}
      <div className="grid grid-cols-1 gap-4">
        {employees.map((employee) => (
          <Card key={employee.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-black text-white rounded-full flex items-center justify-center font-bold text-lg">
                    {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{employee.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {employee.role} • {employee.department}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={employee.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {employee.status}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyAllCredentials(employee)}
                    className="gap-2"
                  >
                    <Copy size={14} />
                    Copy All
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Email */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase">Email</label>
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded border">
                    <code className="flex-1 text-sm font-mono">{employee.email}</code>
                    <CopyButton text={employee.email} label="Email" />
                  </div>
                </div>

                {/* Username */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase">Username</label>
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded border">
                    <code className="flex-1 text-sm font-mono">{employee.username}</code>
                    <CopyButton text={employee.username} label="Username" />
                  </div>
                </div>

                {/* Organization Code */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase">Organization Code</label>
                  <div className="flex items-center gap-2 p-2 bg-blue-50 rounded border border-blue-200">
                    <code className="flex-1 text-sm font-mono font-bold text-blue-700">
                      [Your Org Code]
                    </code>
                    <div className="text-xs text-blue-600">From Dashboard</div>
                  </div>
                </div>

                {/* Temporary Password */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase">Temporary Password</label>
                  <div className="flex items-center gap-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                    <code className="flex-1 text-sm font-mono text-yellow-800">
                      [Generated on creation]
                    </code>
                    <div className="text-xs text-yellow-600">See modal</div>
                  </div>
                </div>
              </div>

              {/* Login Instructions */}
              <div className="mt-4 p-3 bg-gray-50 rounded border">
                <p className="text-xs font-semibold text-gray-600 mb-2">📋 SHARE THESE INSTRUCTIONS:</p>
                <ol className="text-xs text-gray-700 space-y-1 ml-4 list-decimal">
                  <li>Go to: <code className="bg-white px-1 py-0.5 rounded">http://localhost:5173/employee-login</code></li>
                  <li>Enter your organization code</li>
                  <li>Enter username: <code className="bg-white px-1 py-0.5 rounded">{employee.username}</code></li>
                  <li>Enter the temporary password (provided separately)</li>
                  <li>Change your password after first login</li>
                </ol>
              </div>

              {/* Created Date */}
              <div className="mt-3 text-xs text-gray-500">
                Created: {new Date(employee.createdAt).toLocaleString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
