// Industry-specific taxonomy for departments and skills
// CRITICAL: During onboarding, ONLY show data from the company's selected industry
// No mixing, no cross-industry content, no general categories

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

// Complete industry taxonomy - 14 industries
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
      'DevOps & Cloud',
      'Data & Analytics',
      'Design & Creative',
      'Business & Management',
      'Security',
      'Professional Skills'
    ],
    skills_by_category: {
      'Technical': [
        'React', 'Vue.js', 'Angular', 'Next.js', 'TypeScript', 'JavaScript',
        'Node.js', 'Python', 'Java', 'Go', 'Rust', 'C++', 'PHP', 'Ruby',
        'REST APIs', 'GraphQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
        'Swift', 'Kotlin', 'Flutter', 'React Native'
      ],
      'DevOps & Cloud': [
        'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform',
        'CI/CD Pipelines', 'Jenkins', 'GitHub Actions', 'Linux',
        'Nginx', 'Site Reliability Engineering', 'Monitoring & Alerting',
        'Ansible', 'Helm', 'Infrastructure as Code'
      ],
      'Data & Analytics': [
        'SQL', 'Python', 'R', 'Tableau', 'Power BI', 'Looker',
        'Apache Spark', 'dbt', 'Airflow', 'BigQuery', 'Snowflake',
        'Machine Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
        'Data Warehousing', 'ETL Pipelines'
      ],
      'Design & Creative': [
        'Figma', 'Adobe XD', 'Sketch', 'Illustrator', 'Photoshop',
        'UI Design', 'UX Research', 'Prototyping', 'Brand Design',
        'Motion Graphics', 'User Testing', 'Accessibility Design',
        'Design Systems', 'Wireframing'
      ],
      'Business & Management': [
        'Agile', 'Scrum', 'JIRA', 'Confluence', 'Product Roadmapping',
        'OKRs', 'Stakeholder Management', 'Strategic Planning',
        'Business Analysis', 'Change Management', 'Six Sigma',
        'Sprint Planning', 'Backlog Grooming'
      ],
      'Security': [
        'Penetration Testing', 'SIEM Tools', 'Vulnerability Assessment',
        'Network Security', 'OWASP', 'ISO 27001', 'SOC 2',
        'Identity & Access Management', 'Cloud Security', 'Incident Response'
      ],
      'Professional Skills': [
        'Communication', 'Leadership', 'Critical Thinking',
        'Problem Solving', 'Time Management', 'Negotiation',
        'Presentation Skills', 'Mentoring', 'Decision Making'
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
          'General Medicine',
          'Nursing & Patient Care',
          'Emergency Medicine',
          'Surgery & Theatre',
          'Radiology & Imaging',
          'Pharmacy & Dispensing',
          'Laboratory & Pathology',
          'Physiotherapy & Rehabilitation',
          'Mental Health & Psychiatry',
          'Paediatrics',
          'Oncology',
          'Cardiology',
          'Intensive Care Unit'
        ]
      },
      {
        category: 'Administration',
        departments: [
          'Patient Administration',
          'Medical Billing & Coding',
          'Health Records Management',
          'Scheduling & Appointments',
          'Reception & Front Desk'
        ]
      },
      {
        category: 'Support',
        departments: [
          'HR & Staffing',
          'Compliance & Regulatory',
          'IT & Health Systems',
          'Facilities & Maintenance',
          'Catering & Nutrition',
          'Portering & Transport',
          'Infection Control'
        ]
      }
    ],
    skill_categories: [
      'Clinical & Medical',
      'Administration & Records',
      'IT & Health Systems',
      'Compliance & Regulatory',
      'HR & Staffing',
      'Professional Skills'
    ],
    skills_by_category: {
      'Clinical & Medical': [
        'Patient Assessment & Triage', 'Medication Administration',
        'Wound Care & Dressing', 'IV Cannulation', 'Blood Sampling',
        'ECG Interpretation', 'Vital Signs Monitoring',
        'Medical Documentation', 'Clinical Procedures',
        'Infection Control', 'Patient Education',
        'Emergency Response & BLS', 'Advanced Life Support',
        'Catheterisation', 'Surgical Assistance'
      ],
      'Administration & Records': [
        'Medical Coding (ICD-10)', 'Medical Billing',
        'Electronic Health Records', 'Patient Scheduling',
        'Health Records Management', 'Insurance Verification',
        'Prior Authorization', 'Medical Transcription'
      ],
      'IT & Health Systems': [
        'EMR Systems', 'Epic', 'Cerner', 'Meditech',
        'HL7 & FHIR Standards', 'Telehealth Platforms',
        'Healthcare IT Support', 'PACS Systems',
        'Health Data Analytics', 'Medical Imaging Software'
      ],
      'Compliance & Regulatory': [
        'HIPAA Compliance', 'CQC Standards', 'NHS Governance',
        'Clinical Audit', 'Risk Management', 'Policy Writing',
        'Incident Reporting', 'Safeguarding', 'Data Protection'
      ],
      'HR & Staffing': [
        'Healthcare Recruitment', 'Rota Management',
        'Staff Training & Development', 'Performance Management',
        'Workforce Planning', 'Occupational Health'
      ],
      'Professional Skills': [
        'Communication', 'Empathy & Patient Care',
        'Critical Thinking', 'Team Collaboration',
        'Time Management', 'Conflict Resolution',
        'Leadership', 'Stress Management'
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
          'Line Cooking & Grilling',
          'Pastry & Baking',
          'Cold Kitchen & Prep',
          'Food Preparation & Mise en Place',
          'Kitchen Porter & Dishwashing',
          'Kitchen Hygiene & Cleaning',
          'Butchery & Meat Prep',
          'Dietary & Allergen Management'
        ]
      },
      {
        category: 'Front of House',
        departments: [
          'Waitstaff & Table Service',
          'Hosting & Seating Management',
          'Bartending & Cocktails',
          'Barista & Coffee Service',
          'Cashier & Till Operation',
          'Delivery & Takeaway Coordination',
          'Customer Complaint Handling'
        ]
      },
      {
        category: 'Management',
        departments: [
          'Restaurant Manager',
          'General Manager',
          'Shift Supervisor',
          'Floor Manager',
          'Regional Operations Manager'
        ]
      },
      {
        category: 'Support',
        departments: [
          'Inventory & Stock Control',
          'Procurement & Supplier Relations',
          'Training & Development',
          'Health & Safety Compliance',
          'Catering & Events Coordination',
          'Marketing & Social Media',
          'Finance & Payroll'
        ]
      }
    ],
    skill_categories: [
      'Kitchen & Culinary',
      'Front of House & Customer Service',
      'Operations & Logistics',
      'Health & Safety',
      'Business & Management',
      'Training & Development'
    ],
    skills_by_category: {
      'Kitchen & Culinary': [
        'Food Preparation & Knife Skills', 'Menu Planning & Development',
        'HACCP Compliance', 'Food Hygiene & Safety (Level 2/3)',
        'Pastry & Baking Techniques', 'Butchery & Portioning',
        'Allergen Awareness & Management', 'Dietary Requirements',
        'Kitchen Equipment Operation', 'Food Costing & Portion Control',
        'Cold Kitchen & Garde Manger', 'Sauce & Stock Production',
        'Catering for Large Events', 'Plating & Presentation'
      ],
      'Front of House & Customer Service': [
        'Table Service & Fine Dining Etiquette',
        'POS Systems & Till Operation', 'Upselling Techniques',
        'Complaint Handling & Resolution', 'Customer Relations',
        'Reservation Management', 'Wine & Beverage Knowledge',
        'Barista Skills & Coffee Art', 'Cocktail Making & Bar Service',
        'Cash Handling & End of Day Reconciliation'
      ],
      'Operations & Logistics': [
        'Stock Taking & Inventory Management',
        'Order Placement & Supplier Coordination',
        'Delivery Receiving & Quality Checks',
        'Waste Management & Reduction', 'FIFO Stock Rotation',
        'Cold Chain Management', 'Equipment Maintenance Checks'
      ],
      'Health & Safety': [
        'Food Safety Management (HACCP)', 'Fire Safety & Evacuation',
        'Manual Handling', 'Allergen Control Procedures',
        'Cleaning & Sanitisation Schedules', 'First Aid',
        'Personal Protective Equipment', 'Accident & Incident Reporting',
        'COSHH Awareness', 'Temperature Monitoring & Logging'
      ],
      'Business & Management': [
        'Shift Scheduling & Rota Management',
        'Staff Training & Induction', 'Budget Management',
        'Food Cost & Gross Profit Analysis', 'KPI Monitoring',
        'Supplier Negotiation', 'Marketing & Social Media for F&B',
        'Event Planning & Catering Coordination'
      ],
      'Training & Development': [
        'New Staff Induction', 'On-the-Job Coaching',
        'Food Hygiene Training Delivery', 'Customer Service Training',
        'Health & Safety Briefings', 'Performance Feedback'
      ]
    }
  },
  'retail': {
    industry_id: 'retail',
    industry_name: 'Retail & E-commerce',
    department_groups: [
      {
        category: 'Store Operations',
        departments: [
          'Sales Floor & Customer Assistance',
          'Cashier & Checkout Operations',
          'Customer Service Desk',
          'Visual Merchandising & Display',
          'Loss Prevention & Security',
          'Click & Collect Operations',
          'Fitting Room Management'
        ]
      },
      {
        category: 'Inventory & Warehouse',
        departments: [
          'Stock Room Management',
          'Receiving & Goods In',
          'Stock Replenishment',
          'Warehouse Picking & Packing',
          'Returns & Refunds Processing',
          'Inventory Counting & Audits'
        ]
      },
      {
        category: 'Management',
        departments: [
          'Store Manager',
          'Department Manager',
          'Assistant Manager',
          'Regional Operations',
          'Shift Supervisor'
        ]
      },
      {
        category: 'Support',
        departments: [
          'HR & Recruitment',
          'Finance & Reporting',
          'Marketing & Promotions',
          'E-commerce & Digital Operations',
          'IT & Systems Support',
          'Training & Development'
        ]
      }
    ],
    skill_categories: [
      'Sales & Customer Service',
      'Inventory & Logistics',
      'Visual & Marketing',
      'Finance & Reporting',
      'IT & E-commerce',
      'Business & Management'
    ],
    skills_by_category: {
      'Sales & Customer Service': [
        'Customer Service & Assistance', 'Complaint Handling',
        'Upselling & Cross-selling', 'Product Knowledge',
        'POS Systems & Till Operation', 'Cash Handling',
        'Loyalty Programme Management', 'Returns & Refunds Processing',
        'Gift Wrapping & Packaging', 'Queue Management'
      ],
      'Inventory & Logistics': [
        'Stock Management & FIFO', 'Stockroom Organisation',
        'Goods Receiving & Checking', 'Inventory Counting',
        'Barcode Scanning & RFID', 'Warehouse Management Systems',
        'Order Picking & Packing', 'Dispatch & Courier Coordination',
        'Shrinkage Reduction', 'Planogram Compliance'
      ],
      'Visual & Marketing': [
        'Visual Merchandising', 'Window Display Design',
        'Promotional Setup & Signage', 'Brand Standards Compliance',
        'Product Photography', 'Social Media Content Creation',
        'Email Marketing', 'Promotional Campaign Planning'
      ],
      'Finance & Reporting': [
        'Daily Sales Reporting', 'Cash Reconciliation',
        'Budget Monitoring', 'Shrinkage Reporting',
        'Payroll Administration', 'KPI Tracking & Analysis'
      ],
      'IT & E-commerce': [
        'E-commerce Platform Management (Shopify, Magento)',
        'Order Management Systems', 'CRM Tools',
        'Digital Marketing & SEO', 'Analytics & Reporting',
        'IT Support & POS Maintenance'
      ],
      'Business & Management': [
        'Rota & Scheduling', 'Staff Training & Induction',
        'Performance Management', 'Loss Prevention Strategy',
        'Store Standards & Compliance', 'Recruitment & Onboarding'
      ]
    }
  },
  'finance': {
    industry_id: 'finance',
    industry_name: 'Finance & Banking',
    department_groups: [
      {
        category: 'Core Banking',
        departments: [
          'Retail Banking & Branch Operations',
          'Corporate & Business Banking',
          'Investment Banking',
          'Wealth Management & Private Banking',
          'Mortgage & Lending',
          'Credit & Underwriting',
          'Trade Finance'
        ]
      },
      {
        category: 'Risk & Compliance',
        departments: [
          'Risk Management',
          'Regulatory Compliance',
          'Anti-Money Laundering (AML)',
          'Know Your Customer (KYC)',
          'Internal Audit',
          'Legal & Governance',
          'Fraud Prevention & Investigation'
        ]
      },
      {
        category: 'Operations',
        departments: [
          'Payments & Settlements',
          'Trade Operations & Custody',
          'Data & Analytics',
          'IT & Cybersecurity',
          'Digital Banking & Fintech'
        ]
      },
      {
        category: 'Support',
        departments: [
          'HR & Talent Management',
          'Finance & Accounting',
          'Marketing & Communications',
          'Customer Service & Relationship Management',
          'Project Management Office'
        ]
      }
    ],
    skill_categories: [
      'Finance & Accounting',
      'Risk & Compliance',
      'Data & Analytics',
      'IT & Cybersecurity',
      'Business & Management',
      'Legal & Governance'
    ],
    skills_by_category: {
      'Finance & Accounting': [
        'Financial Modeling & Valuation', 'Excel & VBA',
        'Financial Reporting & Analysis', 'Budgeting & Forecasting',
        'Accounts Payable & Receivable', 'Tax Compliance & Planning',
        'Management Accounting', 'Cost Accounting',
        'Bloomberg Terminal', 'Reuters Eikon', 'SAP', 'Oracle Financials',
        'IFRS & GAAP Standards', 'Consolidation & Close Processes'
      ],
      'Risk & Compliance': [
        'Credit Risk Assessment', 'Market Risk Analysis',
        'Operational Risk Management', 'Regulatory Reporting (Basel III)',
        'AML & CTF Procedures', 'KYC & Due Diligence',
        'GDPR & Data Privacy', 'FCA Regulations',
        'Internal Audit & Controls Testing', 'Policy Writing',
        'Stress Testing & Scenario Analysis'
      ],
      'Data & Analytics': [
        'SQL', 'Python', 'R', 'Tableau', 'Power BI',
        'Risk Modeling', 'Quantitative Analysis',
        'Data Governance', 'Financial Data Warehousing',
        'Regulatory Reporting Automation'
      ],
      'IT & Cybersecurity': [
        'Core Banking Systems', 'Payment Systems (SWIFT, SEPA)',
        'Cybersecurity Frameworks', 'Identity & Access Management',
        'IT Audit', 'Cloud Banking Platforms', 'API Banking',
        'Digital Transformation', 'Fintech Integration'
      ],
      'Business & Management': [
        'Stakeholder Management', 'Strategic Planning',
        'Project Management', 'Change Management',
        'Client Relationship Management', 'Negotiation',
        'Leadership & Team Development'
      ],
      'Legal & Governance': [
        'Contract Drafting & Review', 'Corporate Law',
        'Employment Law', 'Regulatory Filing',
        'Compliance Monitoring', 'Legal Research',
        'Board Governance & Secretariat'
      ]
    }
  },
  'construction': {
    industry_id: 'construction',
    industry_name: 'Construction & Engineering',
    department_groups: [
      {
        category: 'Site Operations',
        departments: [
          'Site Management & Supervision',
          'General Labour & Groundwork',
          'Carpentry & Joinery',
          'Bricklaying & Masonry',
          'Plastering & Rendering',
          'Plumbing & Pipefitting',
          'Electrical Installation',
          'HVAC & Mechanical Services',
          'Roofing & Cladding',
          'Painting & Decorating',
          'Scaffolding & Access',
          'Plant & Machinery Operation',
          'Demolition & Site Clearance'
        ]
      },
      {
        category: 'Engineering & Design',
        departments: [
          'Civil Engineering',
          'Structural Engineering',
          'Quantity Surveying & Estimating',
          'Architectural Design',
          'Building Services Engineering',
          'CAD & Technical Drawing',
          'Project Planning & Scheduling'
        ]
      },
      {
        category: 'Management & Support',
        departments: [
          'Project Management',
          'Contract Management',
          'Health & Safety Management',
          'Quality Assurance & Inspection',
          'Procurement & Supply Chain',
          'HR & Workforce Planning',
          'Finance & Cost Control'
        ]
      }
    ],
    skill_categories: [
      'Trade Skills',
      'Engineering & Design',
      'Project Management',
      'Health & Safety',
      'Technical & IT',
      'Business & Administration'
    ],
    skills_by_category: {
      'Trade Skills': [
        'Carpentry & Joinery', 'Bricklaying', 'Plastering',
        'Plumbing & Pipefitting', 'Electrical Installation',
        'HVAC Installation', 'Roofing', 'Painting & Decorating',
        'Scaffolding Erection', 'Plant Operation (Excavator, Crane)',
        'Concrete Pouring & Finishing', 'Welding & Fabrication',
        'Tiling & Flooring', 'Groundwork & Drainage'
      ],
      'Engineering & Design': [
        'AutoCAD', 'Revit', 'BIM (Building Information Modeling)',
        'Structural Analysis', 'Civil 3D', 'Quantity Surveying',
        'Cost Estimation', 'Technical Drawing', 'Site Surveying',
        'Geotechnical Engineering', 'MEP Design'
      ],
      'Project Management': [
        'Project Planning & Scheduling', 'Primavera P6', 'MS Project',
        'Contract Administration', 'Risk Management',
        'Stakeholder Management', 'Budget Control',
        'Resource Allocation', 'Progress Reporting'
      ],
      'Health & Safety': [
        'CSCS Card', 'SMSTS (Site Management Safety Training)',
        'SSSTS (Site Supervisor Safety Training)',
        'First Aid at Work', 'Risk Assessment & Method Statements',
        'CDM Regulations', 'Asbestos Awareness', 'Working at Height',
        'Manual Handling', 'PPE Management', 'Accident Investigation'
      ],
      'Technical & IT': [
        'Construction Software', 'Site Management Apps',
        'Drone Surveying', '3D Scanning', 'Digital Documentation',
        'Cloud Collaboration Tools'
      ],
      'Business & Administration': [
        'Procurement & Tendering', 'Supply Chain Management',
        'Invoice Processing', 'Payroll Administration',
        'HR & Recruitment', 'Quality Control & Inspection'
      ]
    }
  },
  'education': {
    industry_id: 'education',
    industry_name: 'Education & Training',
    department_groups: [
      {
        category: 'Teaching & Learning',
        departments: [
          'Primary Teaching',
          'Secondary Teaching',
          'Special Educational Needs (SEN)',
          'Early Years & Nursery',
          'Higher Education & Lecturing',
          'Vocational Training & Apprenticeships',
          'Online Learning & E-Learning',
          'Private Tutoring',
          'Language Teaching (TEFL/TESOL)',
          'Adult Education'
        ]
      },
      {
        category: 'Support & Administration',
        departments: [
          'Teaching Assistants',
          'Learning Support',
          'Admissions & Enrolment',
          'Student Services & Welfare',
          'Examinations & Assessment',
          'Library & Resources',
          'IT & Digital Learning Support'
        ]
      },
      {
        category: 'Leadership & Management',
        departments: [
          'Headteacher & Senior Leadership',
          'Department Heads & Coordinators',
          'Curriculum Development',
          'Quality Assurance & Inspection',
          'HR & Staff Development',
          'Finance & Operations',
          'Marketing & Recruitment'
        ]
      }
    ],
    skill_categories: [
      'Teaching & Pedagogy',
      'Curriculum & Assessment',
      'Student Support & Welfare',
      'Technology & Digital Learning',
      'Administration & Operations',
      'Leadership & Management'
    ],
    skills_by_category: {
      'Teaching & Pedagogy': [
        'Lesson Planning & Delivery', 'Differentiation',
        'Classroom Management', 'Behaviour Management',
        'Assessment for Learning', 'Formative & Summative Assessment',
        'Inclusive Teaching', 'SEN Support Strategies',
        'Early Years Foundation Stage (EYFS)', 'Phonics Teaching',
        'Numeracy & Literacy Instruction', 'Practical Demonstrations'
      ],
      'Curriculum & Assessment': [
        'National Curriculum Knowledge', 'Exam Board Specifications',
        'Marking & Grading', 'Moderation', 'Report Writing',
        'Progress Tracking', 'Data Analysis', 'Target Setting',
        'Curriculum Design', 'Scheme of Work Development'
      ],
      'Student Support & Welfare': [
        'Safeguarding & Child Protection', 'Pastoral Care',
        'Mental Health Awareness', 'Behaviour Intervention',
        'Parent Communication', 'Individual Education Plans (IEPs)',
        'Counselling Skills', 'Conflict Resolution'
      ],
      'Technology & Digital Learning': [
        'Learning Management Systems (Moodle, Google Classroom)',
        'Interactive Whiteboards', 'Educational Apps & Software',
        'Video Conferencing (Zoom, Teams)', 'Online Assessment Tools',
        'Digital Content Creation', 'E-Learning Design',
        'Assistive Technology for SEN'
      ],
      'Administration & Operations': [
        'Student Information Systems (SIMS, Arbor)',
        'Timetabling', 'Attendance Monitoring',
        'Admissions Processing', 'Data Protection & GDPR',
        'Budget Management', 'Facilities Management'
      ],
      'Leadership & Management': [
        'Strategic Planning', 'Performance Management',
        'Staff Appraisal & Development', 'Ofsted Preparation',
        'Quality Assurance', 'Stakeholder Engagement',
        'Change Management', 'Policy Development'
      ]
    }
  },
  'marketing': {
    industry_id: 'marketing',
    industry_name: 'Marketing & Creative Agency',
    department_groups: [
      {
        category: 'Creative',
        departments: [
          'Graphic Design',
          'Copywriting & Content Creation',
          'Video Production & Editing',
          'Photography & Imaging',
          'Brand Strategy & Identity',
          'Art Direction',
          'Motion Graphics & Animation',
          'UX/UI Design'
        ]
      },
      {
        category: 'Digital Marketing',
        departments: [
          'Social Media Management',
          'SEO & SEM',
          'Paid Advertising (PPC)',
          'Email Marketing & Automation',
          'Content Marketing',
          'Influencer Marketing',
          'Affiliate Marketing',
          'Analytics & Performance Marketing'
        ]
      },
      {
        category: 'Strategy & Account Management',
        departments: [
          'Account Management & Client Services',
          'Marketing Strategy & Planning',
          'Market Research & Insights',
          'Brand Management',
          'Public Relations & Communications',
          'Event Marketing & Activations'
        ]
      },
      {
        category: 'Support',
        departments: [
          'Project Management',
          'Traffic & Resource Management',
          'Finance & Billing',
          'HR & Talent',
          'IT & Marketing Technology'
        ]
      }
    ],
    skill_categories: [
      'Creative & Design',
      'Digital Marketing',
      'Content & Copywriting',
      'Strategy & Planning',
      'Analytics & Data',
      'Technology & Tools'
    ],
    skills_by_category: {
      'Creative & Design': [
        'Adobe Creative Suite (Photoshop, Illustrator, InDesign)',
        'Figma', 'Sketch', 'Canva', 'Brand Identity Design',
        'Logo Design', 'Typography', 'Layout & Composition',
        'Print Design', 'Packaging Design', 'Illustration',
        'Motion Graphics', 'Video Editing (Premiere Pro, Final Cut)',
        'After Effects', 'Photography', 'Retouching'
      ],
      'Digital Marketing': [
        'Google Ads', 'Facebook Ads Manager', 'LinkedIn Ads',
        'SEO (On-page & Off-page)', 'Keyword Research',
        'Google Analytics', 'Google Tag Manager',
        'Social Media Strategy', 'Community Management',
        'Influencer Outreach', 'Email Marketing (Mailchimp, HubSpot)',
        'Marketing Automation', 'A/B Testing', 'Conversion Rate Optimization'
      ],
      'Content & Copywriting': [
        'Copywriting', 'Content Strategy', 'Blogging',
        'Scriptwriting', 'Storytelling', 'Tone of Voice Development',
        'Proofreading & Editing', 'SEO Copywriting',
        'Social Media Content', 'Long-form Content',
        'Technical Writing', 'UX Writing'
      ],
      'Strategy & Planning': [
        'Marketing Strategy Development', 'Campaign Planning',
        'Market Research', 'Competitor Analysis',
        'Customer Segmentation', 'Persona Development',
        'Brand Positioning', 'Go-to-Market Strategy',
        'Budget Planning & Allocation', 'Media Planning'
      ],
      'Analytics & Data': [
        'Google Analytics', 'Data Studio', 'Tableau',
        'Excel & Data Analysis', 'Performance Reporting',
        'Attribution Modeling', 'Customer Journey Mapping',
        'KPI Tracking', 'ROI Analysis', 'Predictive Analytics'
      ],
      'Technology & Tools': [
        'CMS (WordPress, Webflow)', 'CRM (HubSpot, Salesforce)',
        'Project Management (Asana, Monday.com)',
        'Social Media Management Tools (Hootsuite, Buffer)',
        'Marketing Automation Platforms', 'HTML/CSS Basics',
        'API Integrations', 'Tag Management'
      ]
    }
  },
  'logistics': {
    industry_id: 'logistics',
    industry_name: 'Logistics & Supply Chain',
    department_groups: [
      {
        category: 'Warehouse Operations',
        departments: [
          'Warehouse Management',
          'Goods Receiving & Inbound',
          'Order Picking & Packing',
          'Dispatch & Outbound',
          'Inventory Control & Stock Management',
          'Returns & Reverse Logistics',
          'Forklift & Material Handling',
          'Quality Control & Inspection'
        ]
      },
      {
        category: 'Transportation',
        departments: [
          'Fleet Management',
          'Delivery Drivers & Couriers',
          'Route Planning & Optimization',
          'Vehicle Maintenance',
          'Freight Forwarding',
          'International Shipping & Customs'
        ]
      },
      {
        category: 'Planning & Coordination',
        departments: [
          'Supply Chain Planning',
          'Demand Forecasting',
          'Procurement & Sourcing',
          'Supplier Relationship Management',
          'Logistics Coordination',
          'Customer Service & Order Management'
        ]
      },
      {
        category: 'Support',
        departments: [
          'Health & Safety',
          'HR & Training',
          'Finance & Billing',
          'IT & Systems Support',
          'Compliance & Regulatory'
        ]
      }
    ],
    skill_categories: [
      'Warehouse & Operations',
      'Transportation & Delivery',
      'Supply Chain Management',
      'Technology & Systems',
      'Health & Safety',
      'Business & Administration'
    ],
    skills_by_category: {
      'Warehouse & Operations': [
        'Warehouse Management Systems (WMS)', 'Inventory Management',
        'Order Picking (Pick-by-Voice, RF Scanning)', 'Packing & Labeling',
        'Goods Receiving & Quality Checks', 'Stock Counting & Cycle Counts',
        'FIFO & FEFO Stock Rotation', 'Barcode & RFID Systems',
        'Forklift Operation (Counterbalance, Reach, Pallet Truck)',
        'Material Handling Equipment', 'Warehouse Layout Optimization',
        'Slotting & Space Management'
      ],
      'Transportation & Delivery': [
        'Route Planning & Optimization', 'Fleet Management Software',
        'Driver CPC (Certificate of Professional Competence)',
        'Tachograph Compliance', 'Vehicle Inspection & Maintenance',
        'Delivery Scheduling', 'POD (Proof of Delivery) Systems',
        'GPS & Telematics', 'Freight Documentation',
        'Customs & Border Procedures', 'Dangerous Goods (ADR)'
      ],
      'Supply Chain Management': [
        'Demand Planning & Forecasting', 'Procurement & Sourcing',
        'Supplier Negotiation', 'Contract Management',
        'ERP Systems (SAP, Oracle)', 'S&OP (Sales & Operations Planning)',
        'Lean & Six Sigma', 'Supply Chain Analytics',
        'Risk Management', 'Vendor Management'
      ],
      'Technology & Systems': [
        'WMS (Manhattan, SAP EWM)', 'TMS (Transportation Management)',
        'ERP Integration', 'EDI (Electronic Data Interchange)',
        'API Integrations', 'Data Analysis & Reporting',
        'Excel & Advanced Formulas', 'Power BI & Tableau'
      ],
      'Health & Safety': [
        'Manual Handling', 'Risk Assessment',
        'Forklift Safety & Licensing', 'Fire Safety',
        'PPE Management', 'Accident Investigation',
        'COSHH Awareness', 'Working at Height'
      ],
      'Business & Administration': [
        'Order Management', 'Customer Service',
        'Invoice Processing', 'KPI Tracking & Reporting',
        'Budget Management', 'Process Improvement',
        'Training & Development'
      ]
    }
  },
  'manufacturing': {
    industry_id: 'manufacturing',
    industry_name: 'Manufacturing',
    department_groups: [
      {
        category: 'Production',
        departments: [
          'Production Line Operations',
          'Assembly & Fabrication',
          'Machine Operation & CNC',
          'Welding & Metal Work',
          'Quality Control & Inspection',
          'Packaging & Finishing',
          'Maintenance & Engineering',
          'Tool Room & Die Making'
        ]
      },
      {
        category: 'Planning & Engineering',
        departments: [
          'Production Planning & Scheduling',
          'Process Engineering',
          'Industrial Engineering',
          'Product Design & Development',
          'CAD/CAM Engineering',
          'Continuous Improvement & Lean'
        ]
      },
      {
        category: 'Supply Chain & Logistics',
        departments: [
          'Procurement & Purchasing',
          'Inventory & Materials Management',
          'Warehouse & Logistics',
          'Supplier Quality Management'
        ]
      },
      {
        category: 'Support',
        departments: [
          'Health & Safety',
          'Quality Assurance & Compliance',
          'HR & Training',
          'Finance & Cost Accounting',
          'IT & Systems Support'
        ]
      }
    ],
    skill_categories: [
      'Production & Operations',
      'Engineering & Technical',
      'Quality & Compliance',
      'Planning & Optimization',
      'Maintenance & Reliability',
      'Business & Management'
    ],
    skills_by_category: {
      'Production & Operations': [
        'Machine Operation', 'CNC Programming & Operation',
        'Assembly Line Work', 'Welding (MIG, TIG, Arc)',
        'Metal Fabrication', 'Injection Molding',
        'Extrusion & Forming', 'Packaging & Labeling',
        'Material Handling', 'Production Monitoring',
        'Batch Processing', 'Changeover & Setup Reduction'
      ],
      'Engineering & Technical': [
        'CAD (AutoCAD, SolidWorks, CATIA)', 'CAM Programming',
        'GD&T (Geometric Dimensioning & Tolerancing)',
        'Process Engineering', 'Industrial Automation',
        'PLC Programming', 'Robotics & Automation',
        'Electrical & Mechanical Maintenance',
        'Hydraulics & Pneumatics', 'Tool Design'
      ],
      'Quality & Compliance': [
        'Quality Control & Inspection', 'Statistical Process Control (SPC)',
        'Root Cause Analysis (5 Why, Fishbone)',
        'ISO 9001 Quality Management', 'ISO 14001 Environmental',
        'ISO 45001 Health & Safety', 'PPAP & APQP',
        'First Article Inspection', 'Measurement & Calibration',
        'Non-Destructive Testing (NDT)'
      ],
      'Planning & Optimization': [
        'Production Planning & Scheduling', 'MRP/ERP Systems (SAP, Oracle)',
        'Capacity Planning', 'Demand Forecasting',
        'Lean Manufacturing', 'Six Sigma', 'Kaizen',
        'Value Stream Mapping', '5S Methodology',
        'OEE (Overall Equipment Effectiveness)', 'SMED (Quick Changeover)'
      ],
      'Maintenance & Reliability': [
        'Preventive & Predictive Maintenance', 'TPM (Total Productive Maintenance)',
        'Breakdown Maintenance', 'Condition Monitoring',
        'Vibration Analysis', 'Thermography',
        'CMMS (Computerized Maintenance Management)',
        'Spare Parts Management'
      ],
      'Business & Management': [
        'Cost Accounting & Analysis', 'Budget Management',
        'Procurement & Supplier Management', 'Inventory Control',
        'Project Management', 'Team Leadership',
        'Performance Management', 'Training & Development'
      ]
    }
  },
  'hospitality': {
    industry_id: 'hospitality',
    industry_name: 'Hospitality & Tourism',
    department_groups: [
      {
        category: 'Front of House',
        departments: [
          'Reception & Front Desk',
          'Concierge & Guest Services',
          'Reservations & Booking',
          'Guest Relations & VIP Services',
          'Bell Desk & Porter Services',
          'Valet & Parking Services'
        ]
      },
      {
        category: 'Accommodation',
        departments: [
          'Housekeeping & Room Attendants',
          'Laundry & Linen Services',
          'Maintenance & Engineering',
          'Night Audit & Security'
        ]
      },
      {
        category: 'Food & Beverage',
        departments: [
          'Restaurant Service',
          'Bar & Lounge Service',
          'Room Service',
          'Banqueting & Events',
          'Kitchen & Culinary',
          'Catering & Conference Services'
        ]
      },
      {
        category: 'Management & Support',
        departments: [
          'General Management',
          'Revenue & Yield Management',
          'Sales & Marketing',
          'HR & Training',
          'Finance & Accounting',
          'Procurement & Purchasing'
        ]
      }
    ],
    skill_categories: [
      'Guest Services & Front Office',
      'Housekeeping & Facilities',
      'Food & Beverage Service',
      'Sales & Revenue Management',
      'Operations & Management',
      'Technology & Systems'
    ],
    skills_by_category: {
      'Guest Services & Front Office': [
        'Check-in & Check-out Procedures', 'PMS (Property Management Systems)',
        'Reservation Management', 'Guest Communication',
        'Complaint Handling & Service Recovery',
        'Upselling & Cross-selling', 'Concierge Services',
        'Local Area Knowledge', 'Multi-lingual Communication',
        'VIP & High-Profile Guest Handling'
      ],
      'Housekeeping & Facilities': [
        'Room Cleaning & Turndown Service', 'Linen & Laundry Management',
        'Inventory Control (Amenities, Supplies)',
        'Deep Cleaning & Sanitization', 'Lost & Found Management',
        'Maintenance Reporting', 'Health & Safety Standards',
        'COSHH Compliance', 'Quality Inspection'
      ],
      'Food & Beverage Service': [
        'Table Service & Fine Dining', 'Bar Service & Mixology',
        'Wine Knowledge & Sommelier Skills', 'Menu Knowledge',
        'POS Systems', 'Cash Handling', 'Upselling Techniques',
        'Banqueting & Event Service', 'Room Service Coordination',
        'Food Hygiene & Safety', 'Allergen Awareness'
      ],
      'Sales & Revenue Management': [
        'Revenue Management & Yield Optimization',
        'Channel Management (OTAs, Direct Booking)',
        'Sales & Business Development', 'Corporate Sales',
        'Event & Conference Sales', 'Pricing Strategy',
        'Market Analysis & Forecasting', 'CRM Systems'
      ],
      'Operations & Management': [
        'Hotel Operations Management', 'Budget & Cost Control',
        'Staff Scheduling & Rota Management',
        'Performance Management', 'Training & Development',
        'Quality Assurance', 'Health & Safety Compliance',
        'Licensing & Regulatory Compliance'
      ],
      'Technology & Systems': [
        'PMS (Opera, Protel, Mews)', 'Channel Manager',
        'Booking Engine', 'POS Systems', 'Revenue Management Systems',
        'CRM & Guest Profiling', 'Reporting & Analytics',
        'Online Reputation Management'
      ]
    }
  },
  'legal': {
    industry_id: 'legal',
    industry_name: 'Legal & Professional Services',
    department_groups: [
      {
        category: 'Legal Practice',
        departments: [
          'Corporate & Commercial Law',
          'Litigation & Dispute Resolution',
          'Employment Law',
          'Property & Conveyancing',
          'Family Law',
          'Criminal Law',
          'Intellectual Property',
          'Tax & Financial Services',
          'Immigration Law',
          'Wills, Trusts & Probate'
        ]
      },
      {
        category: 'Support Services',
        departments: [
          'Paralegals & Legal Assistants',
          'Legal Secretaries',
          'Document Management & Filing',
          'Reception & Client Services',
          'Billing & Finance',
          'Compliance & Risk Management'
        ]
      },
      {
        category: 'Management',
        departments: [
          'Practice Management',
          'Business Development & Marketing',
          'HR & Talent Management',
          'IT & Legal Technology',
          'Finance & Accounting'
        ]
      }
    ],
    skill_categories: [
      'Legal Practice & Advisory',
      'Litigation & Court Work',
      'Legal Research & Writing',
      'Client Management',
      'Technology & Systems',
      'Business & Administration'
    ],
    skills_by_category: {
      'Legal Practice & Advisory': [
        'Contract Drafting & Review', 'Legal Research',
        'Client Advisory & Consultation', 'Due Diligence',
        'Negotiation & Mediation', 'Regulatory Compliance',
        'Corporate Governance', 'Mergers & Acquisitions',
        'Employment Contracts & Disputes', 'Property Transactions',
        'Intellectual Property Protection', 'Tax Planning & Advisory'
      ],
      'Litigation & Court Work': [
        'Court Procedure & Practice', 'Pleadings & Court Documents',
        'Case Management', 'Evidence Gathering & Disclosure',
        'Witness Preparation', 'Advocacy & Oral Submissions',
        'Settlement Negotiation', 'Arbitration & ADR',
        'Tribunal Representation'
      ],
      'Legal Research & Writing': [
        'Legal Research (Westlaw, LexisNexis)', 'Case Law Analysis',
        'Statutory Interpretation', 'Legal Memoranda',
        'Opinion Writing', 'Briefing & Submissions',
        'Proofreading & Editing', 'Technical Legal Writing'
      ],
      'Client Management': [
        'Client Relationship Management', 'Client Interviewing',
        'Conflict Checking', 'Matter Management',
        'Billing & Time Recording', 'Client Communication',
        'Expectation Management', 'Complaint Handling'
      ],
      'Technology & Systems': [
        'Case Management Software (Clio, PracticePanther)',
        'Document Management Systems', 'E-Discovery Tools',
        'Legal Research Databases', 'Time & Billing Software',
        'Contract Lifecycle Management', 'Legal AI Tools',
        'Data Protection & Cybersecurity'
      ],
      'Business & Administration': [
        'Practice Management', 'Business Development',
        'Marketing & Client Acquisition', 'Financial Management',
        'HR & Recruitment', 'Compliance & Risk Management',
        'Quality Assurance', 'Project Management'
      ]
    }
  },
  'nonprofit': {
    industry_id: 'nonprofit',
    industry_name: 'Non-profit & Government',
    department_groups: [
      {
        category: 'Programme Delivery',
        departments: [
          'Community Outreach & Engagement',
          'Service Delivery & Case Management',
          'Youth & Education Programmes',
          'Health & Wellbeing Services',
          'Advocacy & Campaigning',
          'Research & Policy Development',
          'Volunteer Coordination'
        ]
      },
      {
        category: 'Fundraising & Development',
        departments: [
          'Individual Giving & Donations',
          'Corporate Partnerships',
          'Grant Writing & Applications',
          'Events & Fundraising Campaigns',
          'Donor Relations & Stewardship',
          'Legacy & Major Gifts'
        ]
      },
      {
        category: 'Operations & Support',
        departments: [
          'Finance & Accounting',
          'HR & People Management',
          'IT & Digital Services',
          'Communications & Marketing',
          'Governance & Compliance',
          'Facilities & Administration'
        ]
      }
    ],
    skill_categories: [
      'Programme Management',
      'Fundraising & Development',
      'Communications & Advocacy',
      'Finance & Compliance',
      'Community Engagement',
      'Technology & Data'
    ],
    skills_by_category: {
      'Programme Management': [
        'Project Planning & Delivery', 'Case Management',
        'Needs Assessment', 'Monitoring & Evaluation',
        'Impact Measurement', 'Stakeholder Engagement',
        'Partnership Development', 'Volunteer Management',
        'Safeguarding & Child Protection', 'Service User Engagement'
      ],
      'Fundraising & Development': [
        'Grant Writing & Applications', 'Donor Prospecting',
        'Fundraising Strategy', 'Corporate Partnerships',
        'Individual Giving Campaigns', 'Event Planning & Management',
        'Donor Stewardship & Retention', 'Legacy Marketing',
        'Crowdfunding', 'Fundraising CRM (Raiser\'s Edge, Salesforce NPSP)'
      ],
      'Communications & Advocacy': [
        'Content Writing & Storytelling', 'Social Media Management',
        'Public Relations', 'Campaign Development',
        'Advocacy & Lobbying', 'Media Relations',
        'Brand Management', 'Newsletter & Email Marketing',
        'Video Production', 'Graphic Design'
      ],
      'Finance & Compliance': [
        'Charity Accounting', 'Budget Management',
        'Financial Reporting', 'Grant Management',
        'Audit & Compliance', 'Charity Commission Reporting',
        'Gift Aid Administration', 'Risk Management',
        'Governance & Trustee Support', 'Policy Development'
      ],
      'Community Engagement': [
        'Community Outreach', 'Stakeholder Consultation',
        'Participatory Approaches', 'Co-production',
        'Cultural Competency', 'Conflict Resolution',
        'Facilitation & Workshop Delivery', 'Public Speaking'
      ],
      'Technology & Data': [
        'CRM Systems (Salesforce, Raiser\'s Edge)',
        'Data Analysis & Reporting', 'Database Management',
        'Website Management (WordPress)', 'Email Marketing Tools',
        'Survey Tools (SurveyMonkey, Typeform)',
        'Data Protection & GDPR', 'Digital Fundraising Platforms'
      ]
    }
  },
  'other': {
    industry_id: 'other',
    industry_name: 'Other',
    department_groups: [
      {
        category: 'General',
        departments: [
          'Operations',
          'Administration',
          'Customer Service',
          'Sales',
          'Marketing',
          'Finance',
          'HR',
          'IT Support',
          'Management'
        ]
      }
    ],
    skill_categories: [
      'General Business',
      'Technical',
      'Professional Skills'
    ],
    skills_by_category: {
      'General Business': [
        'Customer Service', 'Sales', 'Marketing',
        'Administration', 'Data Entry', 'Project Management',
        'Budget Management', 'Reporting'
      ],
      'Technical': [
        'Microsoft Office', 'Excel', 'Data Analysis',
        'CRM Systems', 'Basic IT Support'
      ],
      'Professional Skills': [
        'Communication', 'Time Management', 'Problem Solving',
        'Team Collaboration', 'Leadership', 'Organization'
      ]
    }
  }
};

// Helper function to get taxonomy for a specific industry
export function getIndustryTaxonomy(industryId: string): IndustryTaxonomy {
  return INDUSTRY_TAXONOMY[industryId] || INDUSTRY_TAXONOMY['other'];
}
