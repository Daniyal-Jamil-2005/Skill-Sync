import { useState, useEffect } from "react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { X, Building2 } from "lucide-react";
import { SKILLS_HIERARCHY, SubCategory } from "../lib/skillsDatabase";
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
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useCompanyConfig } from "../../contexts/CompanyConfigContext";

interface SkillWithProficiency {
  name: string;
  proficiency: 'Novice' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

interface SkillSelectorProps {
  selectedSkills: SkillWithProficiency[];
  onSkillsChange: (skills: SkillWithProficiency[]) => void;
}

const PROFICIENCY_LEVELS = [
  { value: 'Novice', label: 'Novice', description: 'Just starting to learn' },
  { value: 'Beginner', label: 'Beginner', description: 'Learning the basics' },
  { value: 'Intermediate', label: 'Intermediate', description: 'Can work independently' },
  { value: 'Advanced', label: 'Advanced', description: 'Can mentor others' },
  { value: 'Expert', label: 'Expert', description: 'Industry expert level' }
] as const;

// All departments list
const ALL_DEPARTMENTS = [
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
  "Finance & Accounting",
  "Marketing",
  "Legal & Compliance",
  "Sales & Partnerships",
  "Customer Success",
  "Operations",
  "Customer Service",
  "Administration",
  "IT Support",
  "Facilities",
  "Sales Floor",
  "Inventory & Warehouse",
  "Visual Merchandising",
  "Loss Prevention"
];

// Map ALL_DEPARTMENTS to SKILLS_HIERARCHY main categories
const DEPARTMENT_TO_HIERARCHY_CATEGORY: Record<string, string> = {
  "Engineering": "Technical",
  "Frontend Engineering": "Technical",
  "Backend Engineering": "Technical",
  "DevOps & Infrastructure": "Technical",
  "QA & Testing": "Technical",
  "Data Engineering": "Technical",
  "Security": "Technical",
  "Product Management": "Business & Management",
  "Product Design": "Design & Creative",
  "UX Research": "Design & Creative",
  "HR & People": "Human Resources",
  "Finance & Accounting": "Finance & Accounting",
  "Marketing": "Marketing & Sales",
  "Legal & Compliance": "Legal & Compliance",
  "Sales & Partnerships": "Marketing & Sales",
  "Customer Success": "Marketing & Sales",
  "Operations": "Business & Management",
  "Customer Service": "Marketing & Sales",
  "Administration": "Business & Management",
  "IT Support": "Technical",
  "Facilities": "Business & Management",
  "Sales Floor": "Marketing & Sales",
  "Inventory & Warehouse": "Business & Management",
  "Visual Merchandising": "Design & Creative",
  "Loss Prevention": "Technical"
};

export function SkillSelector({ selectedSkills, onSkillsChange }: SkillSelectorProps) {
  const { configured_skills, configured_departments } = useCompanyConfig();
  
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("");
  const [availableSubCategories, setAvailableSubCategories] = useState<SubCategory[]>([]);
  const [availableSkills, setAvailableSkills] = useState<string[]>([]);
  const [isCompanyDepartment, setIsCompanyDepartment] = useState<boolean>(false);
  
  // Proficiency selection state
  const [pendingSkill, setPendingSkill] = useState<string>("");
  const [showProficiencySelect, setShowProficiencySelect] = useState(false);
  
  // Custom inputs
  const [showCustomDepartment, setShowCustomDepartment] = useState(false);
  const [showCustomSubCategory, setShowCustomSubCategory] = useState(false);
  const [showCustomSkill, setShowCustomSkill] = useState(false);
  const [customDepartmentName, setCustomDepartmentName] = useState("");
  const [customSubCategoryName, setCustomSubCategoryName] = useState("");
  const [customSkillName, setCustomSkillName] = useState("");

  // Helper function to get skills for a company department
  const getSkillsForDepartment = (deptName: string): string[] => {
    const dept = configured_departments.find(d => d.name === deptName);
    if (!dept) return [];
    
    // Ensure dept.skills is an array and each skill has a name property
    if (!Array.isArray(dept.skills)) {
      console.error('SkillSelector: dept.skills is not an array:', dept.skills);
      return [];
    }
    
    return dept.skills.map(s => {
      if (typeof s === 'string') {
        return s;
      } else if (s && typeof s === 'object' && s.name) {
        return s.name;
      } else {
        console.error('SkillSelector: Invalid skill object:', s);
        return '';
      }
    }).filter(name => name !== '');
  };

  // Update sub-categories or skills when department changes
  useEffect(() => {
    // Check if this is a company department selection
    const isCompanyDept = selectedDepartment.startsWith("company-dept:");
    setIsCompanyDepartment(isCompanyDept);
    
    if (isCompanyDept) {
      // Company department selected - show skills for that specific department
      const deptName = selectedDepartment.replace("company-dept:", "");
      const deptSkills = getSkillsForDepartment(deptName);
      
      setAvailableSkills(deptSkills);
      setAvailableSubCategories([]);
      setSelectedSubCategory("");
    } else if (selectedDepartment === "custom") {
      setShowCustomDepartment(true);
      setAvailableSubCategories([]);
      setSelectedSubCategory("");
      setAvailableSkills([]);
    } else if (selectedDepartment) {
      // General department selected - map to skill category and show sub-categories
      const hierarchyCategoryName = DEPARTMENT_TO_HIERARCHY_CATEGORY[selectedDepartment];
      
      if (hierarchyCategoryName) {
        const matchingCategory = SKILLS_HIERARCHY.find(cat => cat.name === hierarchyCategoryName);
        
        if (matchingCategory) {
          setAvailableSubCategories(matchingCategory.sub_categories);
          setSelectedSubCategory("");
          setAvailableSkills([]);
        } else {
          // Fallback if category not found
          setAvailableSubCategories([]);
          setSelectedSubCategory("");
          setAvailableSkills([]);
        }
      } else {
        // No mapping found for this department
        setAvailableSubCategories([]);
        setSelectedSubCategory("");
        setAvailableSkills([]);
      }
    } else {
      setAvailableSubCategories([]);
      setSelectedSubCategory("");
      setAvailableSkills([]);
    }
  }, [selectedDepartment, configured_skills, configured_departments]);

  // Update skills when sub-category changes (for general departments only)
  useEffect(() => {
    if (selectedSubCategory && selectedSubCategory !== "custom") {
      const subCat = availableSubCategories.find(sc => sc.name === selectedSubCategory);
      if (subCat) {
        setAvailableSkills(subCat.skills);
      }
    } else if (selectedSubCategory === "custom") {
      setShowCustomSubCategory(true);
      setAvailableSkills([]);
    } else if (!isCompanyDepartment) {
      setAvailableSkills([]);
    }
  }, [selectedSubCategory, availableSubCategories, isCompanyDepartment]);

  const handleAddSkill = (skillName: string) => {
    if (skillName && !selectedSkills.some(s => s.name === skillName)) {
      // Show proficiency selection for this skill
      setPendingSkill(skillName);
      setShowProficiencySelect(true);
    }
  };

  const handleAddSkillWithProficiency = (proficiency: 'Novice' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert') => {
    if (pendingSkill) {
      onSkillsChange([...selectedSkills, { name: pendingSkill, proficiency }]);
      setPendingSkill("");
      setShowProficiencySelect(false);
      
      // Reset selections after adding skill
      if (isCompanyDepartment) {
        setSelectedDepartment("");
        setAvailableSkills([]);
        setIsCompanyDepartment(false);
      }
    }
  };

  const handleRemoveSkill = (skillName: string) => {
    onSkillsChange(selectedSkills.filter(s => s.name !== skillName));
  };

  const handleAddCustomDepartment = () => {
    const trimmed = customDepartmentName.trim();
    if (trimmed) {
      setShowCustomDepartment(false);
      setCustomDepartmentName("");
      setSelectedDepartment("custom");
      setShowCustomSubCategory(true);
    }
  };

  const handleAddCustomSubCategory = () => {
    const trimmed = customSubCategoryName.trim();
    if (trimmed) {
      setShowCustomSubCategory(false);
      setCustomSubCategoryName("");
      setSelectedSubCategory("custom");
      setShowCustomSkill(true);
    }
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillName.trim();
    if (trimmed && !selectedSkills.some(s => s.name === trimmed)) {
      setPendingSkill(trimmed);
      setShowProficiencySelect(true);
      setCustomSkillName("");
      setShowCustomSkill(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Department-based Selection */}
      <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
        {/* Level 1: Department */}
        <div>
          <Label className="text-xs font-semibold mb-2 block">1. Select Department</Label>
          <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a department..." />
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
                  {configured_departments.map((dept) => (
                    <SelectItem 
                      key={`company-dept:${dept.name}`} 
                      value={`company-dept:${dept.name}`}
                      className="pl-6 bg-[rgba(212,168,67,0.08)] border-l-2 border-l-[#d4a843] hover:bg-[rgba(212,168,67,0.15)]"
                    >
                      <div className="flex items-center gap-2">
                        <Building2 size={14} className="text-[#d4a843]" />
                        <span className="font-medium">{dept.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                  <SelectSeparator className="my-2" />
                </>
              )}
              
              {/* ALL DEPARTMENTS Section */}
              <SelectGroup>
                <SelectLabel className="text-[10px] font-bold tracking-[2px] text-gray-500 uppercase px-3 py-2">
                  ── ALL DEPARTMENTS ──
                </SelectLabel>
              </SelectGroup>
              {ALL_DEPARTMENTS.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
              <SelectItem value="custom">➕ Add Custom Department</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Custom Department Input */}
        {showCustomDepartment && (
          <div className="flex gap-2 p-3 bg-blue-50 rounded border border-blue-200">
            <Input
              value={customDepartmentName}
              onChange={(e) => setCustomDepartmentName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustomDepartment()}
              placeholder="Enter custom department name"
              className="flex-1"
              autoFocus
            />
            <Button onClick={handleAddCustomDepartment} size="sm">Add</Button>
            <Button onClick={() => {
              setShowCustomDepartment(false);
              setCustomDepartmentName("");
              setSelectedDepartment("");
            }} variant="outline" size="sm">Cancel</Button>
          </div>
        )}

        {/* Level 2: Skills (for company departments) */}
        {isCompanyDepartment && availableSkills.length > 0 && (
          <div>
            <Label className="text-xs font-semibold mb-2 block">2. Select Skill</Label>
            <Select onValueChange={(value) => {
              if (value === "custom") {
                setShowCustomSkill(true);
              } else {
                handleAddSkill(value);
              }
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a skill..." />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {availableSkills.filter(skill => !selectedSkills.some(s => s.name === skill)).map((skill) => (
                  <SelectItem key={skill} value={skill}>
                    {skill}
                  </SelectItem>
                ))}
                <SelectItem value="custom">➕ Add Custom Skill</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Level 2: Sub-Category (for general departments) */}
        {selectedDepartment && selectedDepartment !== "custom" && !isCompanyDepartment && availableSubCategories.length > 0 && (
          <div>
            <Label className="text-xs font-semibold mb-2 block">2. Select Sub-Category</Label>
            <Select value={selectedSubCategory} onValueChange={setSelectedSubCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a sub-category..." />
              </SelectTrigger>
              <SelectContent>
                {availableSubCategories.map((subCat) => (
                  <SelectItem key={subCat.name} value={subCat.name}>
                    {subCat.name}
                  </SelectItem>
                ))}
                <SelectItem value="custom">➕ Add Custom Sub-Category</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Custom Sub-Category Input */}
        {showCustomSubCategory && (
          <div className="flex gap-2 p-3 bg-blue-50 rounded border border-blue-200">
            <Input
              value={customSubCategoryName}
              onChange={(e) => setCustomSubCategoryName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSubCategory()}
              placeholder="Enter custom sub-category name"
              className="flex-1"
              autoFocus
            />
            <Button onClick={handleAddCustomSubCategory} size="sm">Add</Button>
            <Button onClick={() => {
              setShowCustomSubCategory(false);
              setCustomSubCategoryName("");
              setSelectedSubCategory("");
            }} variant="outline" size="sm">Cancel</Button>
          </div>
        )}

        {/* Level 3: Skill (for general departments with sub-category) */}
        {selectedSubCategory && selectedSubCategory !== "custom" && !isCompanyDepartment && (
          <div>
            <Label className="text-xs font-semibold mb-2 block">3. Select Skill</Label>
            <Select onValueChange={(value) => {
              if (value === "custom") {
                setShowCustomSkill(true);
              } else {
                handleAddSkill(value);
              }
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a skill..." />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {availableSkills.filter(skill => !selectedSkills.some(s => s.name === skill)).map((skill) => (
                  <SelectItem key={skill} value={skill}>
                    {skill}
                  </SelectItem>
                ))}
                <SelectItem value="custom">➕ Add Custom Skill</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Custom Skill Input */}
        {showCustomSkill && (
          <div className="flex gap-2 p-3 bg-blue-50 rounded border border-blue-200">
            <Input
              value={customSkillName}
              onChange={(e) => setCustomSkillName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSkill()}
              placeholder="Enter custom skill name"
              className="flex-1"
              autoFocus
            />
            <Button onClick={handleAddCustomSkill} size="sm">Add</Button>
            <Button onClick={() => {
              setShowCustomSkill(false);
              setCustomSkillName("");
            }} variant="outline" size="sm">Cancel</Button>
          </div>
        )}
      </div>

      {/* Proficiency Selection Modal */}
      {showProficiencySelect && pendingSkill && (
        <div className="space-y-3 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
          <div>
            <Label className="text-sm font-semibold mb-2 block">
              Select proficiency level for: <span className="text-blue-700">{pendingSkill}</span>
            </Label>
            <div className="grid grid-cols-1 gap-2">
              {PROFICIENCY_LEVELS.map((level) => (
                <Button
                  key={level.value}
                  onClick={() => handleAddSkillWithProficiency(level.value)}
                  variant="outline"
                  className="h-auto p-3 text-left flex justify-between items-center hover:bg-blue-100 hover:border-blue-400"
                >
                  <div className="flex flex-col items-start">
                    <span className="font-semibold text-sm">{level.label}</span>
                    <span className="text-xs text-gray-600 mt-1">{level.description}</span>
                  </div>

                </Button>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <Button 
                onClick={() => {
                  setShowProficiencySelect(false);
                  setPendingSkill("");
                }} 
                variant="outline" 
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Skills Display */}
      {selectedSkills.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs font-semibold">Selected Skills ({selectedSkills.length})</Label>
          <div className="flex flex-wrap gap-2">
            {selectedSkills.map((skill) => (
              <Badge
                key={`${skill.name}-${skill.proficiency}`}
                variant="secondary"
                className="px-3 py-1.5 flex items-center gap-2 text-sm"
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">{skill.name}</span>
                  <span className="text-xs text-gray-600">{skill.proficiency}</span>
                </div>
                <button
                  onClick={() => handleRemoveSkill(skill.name)}
                  className="hover:text-red-600 transition-colors ml-2"
                >
                  <X size={14} />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
