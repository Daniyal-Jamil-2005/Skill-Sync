import { Building2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
} from "./ui/select";
import { useCompanyConfig } from "../../contexts/CompanyConfigContext";

interface DepartmentSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

// General departments list
const GENERAL_DEPARTMENTS = [
  "Engineering",
  "Frontend Engineering",
  "Backend Engineering",
  "DevOps & Infrastructure",
  "QA & Testing",
  "Data Engineering",
  "Security",
  "Product Management",
  "Product Design",
  "UX Research",
  "HR & People",
  "Finance",
  "Marketing",
  "Legal",
  "Operations",
  "Customer Service",
  "Sales",
  "Administration",
  "IT Support",
  "Facilities",
];

export function DepartmentSelector({ value, onValueChange, placeholder = "Select department..." }: DepartmentSelectorProps) {
  const { configured_departments } = useCompanyConfig();

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {/* YOUR DEPARTMENTS Section */}
        {configured_departments.length > 0 && (
          <>
            <SelectGroup>
              <SelectLabel className="text-[10px] font-bold tracking-[2px] text-gray-500 uppercase px-3 py-2">
                ── YOUR DEPARTMENTS ──
              </SelectLabel>
            </SelectGroup>
            {configured_departments.map((dept) => {
              // Handle both old format (string) and new format (object with name)
              const deptName = typeof dept === 'string' ? dept : dept.name;
              return (
                <SelectItem 
                  key={`company-dept:${deptName}`} 
                  value={deptName}
                  className="pl-8 bg-[rgba(255,255,255,0.04)] border-l-2 border-l-[#d4a843] hover:bg-[rgba(255,255,255,0.08)]"
                >
                  <div className="flex items-center gap-2">
                    <Building2 size={14} className="text-[#d4a843]" />
                    <span>{deptName}</span>
                  </div>
                </SelectItem>
              );
            })}
            <SelectSeparator className="my-2" />
          </>
        )}
        
        {/* ALL DEPARTMENTS Section */}
        <SelectGroup>
          <SelectLabel className="text-[10px] font-bold tracking-[2px] text-gray-500 uppercase px-3 py-2">
            ── ALL DEPARTMENTS ──
          </SelectLabel>
        </SelectGroup>
        {GENERAL_DEPARTMENTS.map((dept) => (
          <SelectItem key={dept} value={dept}>
            {dept}
          </SelectItem>
        ))}
        <SelectItem value="custom">➕ Add Custom Department</SelectItem>
      </SelectContent>
    </Select>
  );
}
