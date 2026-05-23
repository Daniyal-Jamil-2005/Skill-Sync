// Industry-specific taxonomy for departments and skills

export interface DepartmentGroup {
  category: string;
  departments: string[];
}

export interface SkillCategory {
  name: string;
  skills: string[];
}

export interface IndustryTaxonomy {
  industry_id: string;
  industry_name: string;
  department_groups: DepartmentGroup[];
  skill_categories: string[];
  skills_by_category: Record<string, string[]>;
}

// Complete industry taxonomy
export const INDUSTRY_TAXONOMY: Record<string, IndustryTaxonomy> = {
  'technology': {
    industry_id: 'technology',
    industry_name: 'Technology & Software',
    department_groups: [
      {
        category: 'Engineering',
        departments: [
          'Frontend Engineering',
          'Backend Engineering',
          'Full Stack Engineering',
          'DevOps & Infrastructure',
          'QA & Testing',
          'Data Engineering',
          'Machine Learning & AI',
          'Security & Compliance',
          'Mobile Development',
          'Platform Engineering'
        ]
      },
      {
        category: 'Product',
        departments: [
          'Product Management',
          'Product Design',
          'UX Research',
          'Technical Program Management'
        ]
      },
      {
        category: 'Business',
        departments: [
          'HR & People',
          'Finance & Accounting',
          'Marketing',
          'Legal & Compliance',
          'Sales & Partnerships',
          'Customer Success',
          'Operations'
        ]
      }
    ],
    skill_categories: [
      'Technical',
      'Design & Creative',
      'Business & Management',
      'Professional Skills',
      'Marketing & Sales',
      'DevOps & Cloud',
      'Data & Analytics',
      'Security'
    ],
    skills_by_category: {
      'Technical': [
        'React', 'Vue.js', 'Angular', 'Next.js', 'TypeScript', 'JavaScript',
        'Node.js', 'Python', 'Java', 'Go', 'Rust', 'C++', 'PHP', 'Ruby',
        'REST APIs', 'GraphQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis'
      ],
      'DevOps & Cloud': [
        'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform',
        'CI/CD Pipelines', 'Jenkins', 'GitHub Actions', 'Linux',
        'Nginx', 'Monitoring & Alerting', 'Site Reliability'
      ],
      'Data & Analytics': [
        'SQL', 'Python', 'R', 'Tableau', 'Power BI', 'Looker',
        'Apache Spark', 'dbt', 'Airflow', 'BigQuery', 'Snowflake',
        'Machine Learning', 'TensorFlow', 'PyTorch'
      ],
      'Design & Creative': [
        'Figma', 'Adobe XD', 'Sketch', 'Illustrator', 'Photoshop',
        'After Effects', 'Premiere Pro', 'InDesign', 'Canva',
        'UI Design', 'UX Research', 'Prototyping', 'Brand Design',
        'Motion Graphics', 'Video Editing', 'Photography'
      ],
      'Business & Management': [
        'Agile', 'Scrum', 'JIRA', 'Confluence', 'Product Roadmapping',
        'OKRs', 'Stakeholder Management', 'Strategic Planning',
        'Business Analysis', 'Change Management', 'Six Sigma'
      ],
      'Marketing & Sales': [
        'Google Ads', 'Meta Ads', 'SEO', 'SEM', 'Email Marketing',
        'HubSpot', 'Salesforce', 'CRM Management', 'Copywriting',
        'Social Media Strategy', 'Content Marketing', 'A/B Testing',
        'Market Research', 'Lead Generation', 'Sales Strategy'
      ],
      'Security': [
        'Penetration Testing', 'Security Audits', 'Vulnerability Assessment',
        'OWASP', 'Encryption', 'Identity & Access Management',
        'Security Compliance', 'Incident Response'
      ],
      'Professional Skills': [
        'Communication', 'Leadership', 'Critical Thinking',
        'Problem Solving', 'Time Management', 'Negotiation',
        'Presentation Skills', 'Emotional Intelligence',
        'Conflict Resolution', 'Decision Making', 'Mentoring'
      ]
    }
  },
  'healthcare': {
    industry_id: 'healthcare',
    industry_name: 'Healthcare & Medical',
    department_groups: [
      {
        category: 'Clinical',
        departments: [
          'Nursing',
          'Emergency Medicine',
          'Surgery',
          'Radiology & Imaging',
          'Pharmacy',
          'Laboratory & Pathology',
          'Physiotherapy & Rehabilitation',
          'Mental Health & Psychiatry'
        ]
      },
      {
        category: 'Administration',
        departments: [
          'Patient Administration',
          'Medical Billing & Coding',
          'Health Records Management',
          'Scheduling & Appointments'
        ]
      },
      {
        category: 'Support',
        departments: [
          'HR & Staffing',
          'Compliance & Regulatory',
          'IT & Systems',
          'Facilities & Maintenance'
        ]
      }
    ],
    skill_categories: [
      'Clinical & Medical',
      'Administration & Records',
      'Compliance & Regulatory',
      'HR & Staffing',
      'IT & Health Systems',
      'Professional Skills'
    ],
    skills_by_category: {
      'Clinical & Medical': [
        'Patient Assessment', 'Triage', 'Medication Administration',
        'Wound Care', 'Medical Documentation', 'Clinical Procedures',
        'Infection Control', 'Patient Education', 'Emergency Response'
      ],
      'IT & Health Systems': [
        'EMR Systems', 'Epic', 'Cerner', 'HL7', 'FHIR',
        'Healthcare IT Support', 'Telehealth Systems',
        'Medical Billing Software', 'Health Data Analytics'
      ],
      'Administration & Records': [
        'Medical Records Management', 'Patient Scheduling',
        'Insurance Verification', 'Medical Coding', 'HIPAA Compliance',
        'Patient Registration', 'Appointment Coordination'
      ],
      'Compliance & Regulatory': [
        'HIPAA', 'Healthcare Compliance', 'Quality Assurance',
        'Regulatory Reporting', 'Accreditation Standards',
        'Risk Management', 'Policy Development'
      ],
      'HR & Staffing': [
        'Recruitment & Talent Acquisition', 'Onboarding',
        'Performance Management', 'Employee Relations',
        'Compensation & Benefits', 'HRIS Systems', 'Training Design',
        'Workforce Planning', 'Payroll Management'
      ],
      'Professional Skills': [
        'Communication', 'Leadership', 'Critical Thinking',
        'Problem Solving', 'Time Management', 'Negotiation',
        'Presentation Skills', 'Emotional Intelligence',
        'Conflict Resolution', 'Decision Making', 'Mentoring'
      ]
    }
  },
  'food-beverage': {
    industry_id: 'food-beverage',
    industry_name: 'Food & Beverage',
    department_groups: [
      {
        category: 'Kitchen Operations',
        departments: [
          'Head Chef & Sous Chef',
          'Line Cooking',
          'Pastry & Baking',
          'Food Preparation',
          'Kitchen Hygiene & Safety'
        ]
      },
      {
        category: 'Front of House',
        departments: [
          'Customer Service',
          'Waitstaff & Hosting',
          'Bartending & Drinks',
          'Cashier & POS Operations'
        ]
      },
      {
        category: 'Management',
        departments: [
          'Store Management',
          'Regional Management',
          'Shift Supervision'
        ]
      },
      {
        category: 'Support',
        departments: [
          'Inventory & Procurement',
          'Training & Development',
          'Health & Safety Compliance',
          'Catering & Events'
        ]
      }
    ],
    skill_categories: [
      'Kitchen & Culinary',
      'Customer Service',
      'Operations & Logistics',
      'Health & Safety',
      'Business & Management',
      'Training & Development'
    ],
    skills_by_category: {
      'Kitchen & Culinary': [
        'Food Preparation', 'Menu Planning', 'HACCP Compliance',
        'Food Hygiene & Safety', 'Pastry & Baking', 'Butchery',
        'Catering Operations', 'Kitchen Management', 'Food Costing'
      ],
      'Customer Service': [
        'Customer Relations', 'Complaint Handling', 'CRM Systems',
        'POS Systems', 'Upselling & Cross-selling', 'Live Chat Support',
        'Call Centre Operations', 'Customer Retention'
      ],
      'Operations & Logistics': [
        'Inventory Management', 'Supply Chain', 'Procurement',
        'Warehouse Management', 'WMS Systems', 'Route Planning',
        'Customs & Import/Export', 'Lean Operations', 'ERP Systems'
      ],
      'Health & Safety': [
        'Risk Assessment', 'OSHA Standards', 'Fire Safety',
        'Manual Handling', 'First Aid', 'Incident Reporting',
        'Safety Audits', 'PPE Management', 'COSHH'
      ],
      'Business & Management': [
        'Agile', 'Scrum', 'JIRA', 'Confluence', 'Product Roadmapping',
        'OKRs', 'Stakeholder Management', 'Strategic Planning',
        'Business Analysis', 'Change Management', 'Six Sigma'
      ],
      'Training & Development': [
        'Training Design', 'Onboarding Programs', 'Skills Assessment',
        'Learning Management Systems', 'Coaching & Mentoring',
        'Performance Improvement', 'Compliance Training'
      ]
    }
  },
  'other': {
    industry_id: 'other',
    industry_name: 'Other',
    department_groups: [
      {
        category: 'Operations',
        departments: [
          'General Operations',
          'Administration',
          'Office Management'
        ]
      },
      {
        category: 'People',
        departments: [
          'HR & Recruitment',
          'Training & Development',
          'Health & Safety'
        ]
      },
      {
        category: 'Finance',
        departments: [
          'Finance & Accounting',
          'Payroll',
          'Procurement'
        ]
      },
      {
        category: 'Customer Facing',
        departments: [
          'Customer Service',
          'Sales',
          'Marketing & Communications'
        ]
      },
      {
        category: 'Technology',
        departments: [
          'IT Support',
          'Data & Reporting',
          'Digital & E-commerce'
        ]
      }
    ],
    skill_categories: [
      'Operations & Admin',
      'Finance & Accounting',
      'Customer Service & Sales',
      'IT & Technology',
      'HR & People',
      'Marketing & Communications'
    ],
    skills_by_category: {
      'Operations & Admin': [
        'Office Management', 'Process Improvement', 'Documentation',
        'Scheduling', 'Vendor Management', 'Facilities Management',
        'Project Coordination', 'Data Entry', 'Record Keeping'
      ],
      'Finance & Accounting': [
        'Financial Modeling', 'Excel', 'QuickBooks', 'SAP', 'Oracle',
        'Budgeting & Forecasting', 'Financial Reporting',
        'Accounts Payable', 'Accounts Receivable', 'Tax Compliance',
        'Audit', 'Cost Accounting', 'Bloomberg Terminal'
      ],
      'Customer Service & Sales': [
        'Customer Relations', 'Sales Strategy', 'CRM Management',
        'Lead Generation', 'Negotiation', 'Account Management',
        'Customer Retention', 'Complaint Resolution'
      ],
      'IT & Technology': [
        'IT Support', 'Network Administration', 'System Maintenance',
        'Software Installation', 'Troubleshooting', 'Help Desk',
        'Data Analysis', 'Reporting Tools', 'Database Management'
      ],
      'HR & People': [
        'Recruitment', 'Onboarding', 'Performance Management',
        'Employee Relations', 'Benefits Administration',
        'Training Coordination', 'Payroll Processing'
      ],
      'Marketing & Communications': [
        'Content Creation', 'Social Media', 'Email Marketing',
        'Brand Management', 'Public Relations', 'Event Planning',
        'Market Research', 'Copywriting'
      ]
    }
  }
};

// Helper function to get taxonomy by industry ID
export function getIndustryTaxonomy(industryId: string): IndustryTaxonomy {
  return INDUSTRY_TAXONOMY[industryId] || INDUSTRY_TAXONOMY['other'];
}
