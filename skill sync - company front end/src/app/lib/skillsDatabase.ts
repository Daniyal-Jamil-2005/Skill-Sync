// Comprehensive 3-level skills hierarchy for SkillSync

export interface SkillItem {
  name: string;
}

export interface SubCategory {
  name: string;
  skills: string[];
}

export interface MainCategory {
  id: string;
  name: string;
  sub_categories: SubCategory[];
}

export const SKILLS_HIERARCHY: MainCategory[] = [
  {
    id: "tech_01",
    name: "Technical",
    sub_categories: [
      {
        name: "Frontend Development",
        skills: [
          "React", "Vue.js", "Angular", "Svelte", "Next.js", "Nuxt.js",
          "JavaScript", "TypeScript", "HTML5", "CSS3", "SASS", "Tailwind CSS",
          "Bootstrap", "Material-UI", "Redux", "React Query", "Webpack", "Vite"
        ]
      },
      {
        name: "Backend Development",
        skills: [
          "Node.js", "Express.js", "NestJS", "Python", "Django", "Flask",
          "FastAPI", "Java", "Spring Boot", "C#", ".NET Core", "Go",
          "Ruby", "Ruby on Rails", "PHP", "Laravel", "Rust", "Elixir"
        ]
      },
      {
        name: "Mobile Development",
        skills: [
          "React Native", "Flutter", "Swift", "SwiftUI", "Kotlin",
          "Android SDK", "iOS Development", "Xamarin", "Ionic", "Expo"
        ]
      },
      {
        name: "Database & Data",
        skills: [
          "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch",
          "DynamoDB", "Cassandra", "Oracle", "SQL Server", "Firebase",
          "Prisma", "TypeORM", "GraphQL", "REST API"
        ]
      },
      {
        name: "DevOps & Cloud",
        skills: [
          "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes",
          "Terraform", "Ansible", "Jenkins", "GitHub Actions", "GitLab CI/CD",
          "Nginx", "Linux", "Bash", "CloudFormation", "Serverless"
        ]
      },
      {
        name: "Data Science & ML",
        skills: [
          "Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas",
          "NumPy", "Jupyter", "Keras", "OpenCV", "NLP", "Deep Learning",
          "Machine Learning", "Data Analysis", "Apache Spark"
        ]
      },
      {
        name: "QA & Testing",
        skills: [
          "Selenium", "Cypress", "Jest", "Mocha", "Playwright",
          "Puppeteer", "JUnit", "PyTest", "Postman", "API Testing",
          "Test Automation", "Manual Testing", "Performance Testing"
        ]
      },
      {
        name: "Security",
        skills: [
          "Penetration Testing", "Security Auditing", "OWASP", "Cryptography",
          "Network Security", "Application Security", "IAM", "SIEM",
          "Vulnerability Assessment", "Incident Response"
        ]
      }
    ]
  },
  {
    id: "design_01",
    name: "Design & Creative",
    sub_categories: [
      {
        name: "UI/UX Design",
        skills: [
          "Figma", "Sketch", "Adobe XD", "InVision", "Prototyping",
          "Wireframing", "User Research", "Usability Testing",
          "Design Systems", "Responsive Design", "Accessibility"
        ]
      },
      {
        name: "Graphic Design",
        skills: [
          "Adobe Photoshop", "Adobe Illustrator", "Adobe InDesign",
          "CorelDRAW", "Canva", "Brand Identity", "Logo Design",
          "Typography", "Print Design", "Digital Illustration"
        ]
      },
      {
        name: "Video & Motion",
        skills: [
          "Adobe After Effects", "Adobe Premiere Pro", "Final Cut Pro",
          "DaVinci Resolve", "Motion Graphics", "Video Editing",
          "3D Animation", "Blender", "Cinema 4D"
        ]
      }
    ]
  },
  {
    id: "business_01",
    name: "Business & Management",
    sub_categories: [
      {
        name: "Project Management",
        skills: [
          "Agile", "Scrum", "Kanban", "Jira", "Asana", "Trello",
          "Microsoft Project", "Stakeholder Management", "Risk Management",
          "Budget Management", "Sprint Planning", "Roadmap Planning"
        ]
      },
      {
        name: "Product Management",
        skills: [
          "Product Strategy", "Product Roadmap", "User Stories",
          "Market Research", "A/B Testing", "Product Analytics",
          "Mixpanel", "Amplitude", "Go-to-Market Strategy",
          "Feature Prioritization", "Product-Market Fit"
        ]
      },
      {
        name: "Business Analysis",
        skills: [
          "Requirements Gathering", "Process Mapping", "Data Analysis",
          "SQL", "Excel", "Power BI", "Tableau", "Business Intelligence",
          "Gap Analysis", "SWOT Analysis", "UAT"
        ]
      },
      {
        name: "Strategy & Consulting",
        skills: [
          "Strategic Planning", "Business Strategy", "Market Analysis",
          "Competitive Analysis", "Financial Modeling", "Change Management",
          "Organizational Design", "Process Improvement"
        ]
      }
    ]
  },
  {
    id: "professional_01",
    name: "Professional Skills",
    sub_categories: [
      {
        name: "Leadership",
        skills: [
          "Team Leadership", "Mentoring", "Coaching", "Decision Making",
          "Strategic Thinking", "Change Management", "Performance Management",
          "Delegation", "Conflict Resolution", "Emotional Intelligence"
        ]
      },
      {
        name: "Communication",
        skills: [
          "Written Communication", "Verbal Communication", "Presentation Skills",
          "Public Speaking", "Technical Writing", "Documentation",
          "Cross-functional Collaboration", "Negotiation", "Active Listening"
        ]
      },
      {
        name: "Problem Solving",
        skills: [
          "Critical Thinking", "Analytical Thinking", "Creative Problem Solving",
          "Root Cause Analysis", "Decision Making", "Innovation",
          "Troubleshooting", "Research Skills"
        ]
      }
    ]
  },
  {
    id: "marketing_01",
    name: "Marketing & Sales",
    sub_categories: [
      {
        name: "Digital Marketing",
        skills: [
          "SEO", "SEM", "Content Marketing", "Social Media Marketing",
          "Email Marketing", "Google Ads", "Facebook Ads", "LinkedIn Marketing",
          "Marketing Automation", "Analytics", "Conversion Optimization"
        ]
      },
      {
        name: "Sales",
        skills: [
          "Sales Strategy", "Lead Generation", "CRM", "Salesforce",
          "HubSpot", "B2B Sales", "B2C Sales", "Account Management",
          "Sales Forecasting", "Pipeline Management", "Negotiation"
        ]
      },
      {
        name: "Brand & Content",
        skills: [
          "Brand Strategy", "Brand Management", "Copywriting",
          "Content Strategy", "Storytelling", "Creative Direction",
          "Campaign Management", "Market Positioning"
        ]
      }
    ]
  },
  {
    id: "finance_01",
    name: "Finance & Accounting",
    sub_categories: [
      {
        name: "Financial Analysis",
        skills: [
          "Financial Modeling", "Budgeting", "Forecasting", "Valuation",
          "Investment Analysis", "Risk Assessment", "Excel", "Financial Reporting"
        ]
      },
      {
        name: "Accounting",
        skills: [
          "GAAP", "IFRS", "Tax Accounting", "Audit", "Cost Accounting",
          "QuickBooks", "SAP", "Oracle Financials", "Accounts Payable",
          "Accounts Receivable", "General Ledger"
        ]
      }
    ]
  },
  {
    id: "hr_01",
    name: "Human Resources",
    sub_categories: [
      {
        name: "Talent Acquisition",
        skills: [
          "Recruiting", "Sourcing", "Interviewing", "Candidate Assessment",
          "Employer Branding", "ATS", "Greenhouse", "Lever", "LinkedIn Recruiter"
        ]
      },
      {
        name: "HR Operations",
        skills: [
          "Onboarding", "Performance Management", "Employee Relations",
          "Compensation & Benefits", "HR Policies", "HRIS", "Workday",
          "BambooHR", "Compliance", "Learning & Development"
        ]
      }
    ]
  },
  {
    id: "legal_01",
    name: "Legal & Compliance",
    sub_categories: [
      {
        name: "Corporate Law",
        skills: [
          "Contract Law", "Corporate Governance", "M&A", "Securities Law",
          "Intellectual Property", "Contract Negotiation", "Legal Research"
        ]
      },
      {
        name: "Compliance",
        skills: [
          "Regulatory Compliance", "Risk Management", "GDPR", "HIPAA",
          "SOX", "Data Privacy", "Audit", "Policy Development"
        ]
      }
    ]
  },
  {
    id: "healthcare_01",
    name: "Healthcare",
    sub_categories: [
      {
        name: "Clinical",
        skills: [
          "Patient Care", "Clinical Research", "Medical Coding",
          "Healthcare IT", "EMR/EHR", "Epic", "Cerner", "Telemedicine"
        ]
      },
      {
        name: "Healthcare Administration",
        skills: [
          "Healthcare Management", "HIPAA Compliance", "Healthcare Analytics",
          "Revenue Cycle Management", "Quality Assurance", "Healthcare Policy"
        ]
      }
    ]
  }
];

export const CUSTOM_OPTION = "➕ Add Custom";

