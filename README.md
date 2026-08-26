# SkillSync: Intelligent Workforce Orchestration Platform

![SkillSync Logo](Landing%20page/skillsync_White.png)

**SkillSync is an AI-powered workforce operating system that intelligently matches employees to tasks, balances workloads, and maximizes productivity across your organization.**

*****************      A DEMO VERSION OF SKILL SYNC IS NOW LIVE AT https://daniyal-jamil-2005.github.io/Skill-Sync/  BE SURE TO CHECK IT OUT !!!!!!      **********************************************



## 🎯 What is SkillSync?

SkillSync is an end-to-end platform designed to solve the critical workforce challenges:

- **Inefficient Task Assignment** — Employees struggle to find relevant work; managers waste time manually assigning tasks
- **Skill-Task Misalignment** — Tasks get assigned to wrong people, reducing quality and efficiency  
- **Workload Imbalance** — Some employees are overloaded while others lack meaningful work
- **Skill Discovery & Development** — Organizations lack visibility into employee capabilities and growth areas

### The Solution

SkillSync combines an **agentic AI system** with **intuitive user interfaces** to create a dynamic internal project marketplace where:

✅ **Employees** can browse and claim micro-tasks and projects aligned with their skills  
✅ **Managers** have real-time visibility into skill inventories and workload distribution  
✅ **The Platform** automatically routes unclaimed work to optimal candidates based on skills, availability, and performance  
✅ **Organizations** get intelligence on skill gaps, workforce capabilities, and training needs  

---
<img width="1908" height="1064" alt="Benefits" src="https://github.com/user-attachments/assets/0fb724c8-b4c8-423d-8fb3-9def1dadc7a8" />

## 🏗️ Architecture Overview

### Tech Stack
- **Frontend**: React + Vite + Tailwind CSS (TypeScript, Radix UI, MUI)
- **Backend**: AWS Lambda (Node.js ESM) + API Gateway
- **Database**: Amazon DynamoDB with industry-specific schemas
- **Auth**: Amazon Cognito (JWT tokens, multi-tenant)
- **Deployment**: AWS CloudFormation, PowerShell scripts, Archiver for cross-platform builds

### Project Structure

```
SkillSync/
├── Landing page/                              # Public marketing & onboarding UI
├── skill sync - company front end/            # Admin dashboard (Vite + React)
├── skill sync company dashboard back end/     # Admin APIs (Lambda)
├── skillsync-employee-side-frontend/          # Employee portal (Vite + React)
├── skillsync-auth-backend/                    # Cognito integration & auth flows
├── lambda-functions/                          # 5 core microservices
│   ├── admin-employee-api/
│   ├── employee-login/
│   ├── employee-onboarding-api/
│   ├── employee-profile-api/
│   ├── pulse-card-api/                        # Feedback & coaching delivery
│   └── shared/                                # Cognito, DynamoDB, utilities
├── industry-aware-onboarding/                 # Multi-step tenant provisioning
├── profile-management/                        # Profile APIs & preferences
├── department-skill-mapping-restructure/      # 15 industry skill taxonomies
└── database-performance-optimization/         # Tuning & optimization guides
```

---

## 🚀 Key Features

### For Employees
- 🎯 **Skill-Based Task Discovery** — Find work that matches your expertise and interests
- 📈 **Skill Profile Management** — Document and grow your capabilities
- 💼 **Project Marketplace** — Browse, claim, and manage assignments
- 🔄 **Pulse Cards** — Receive real-time feedback and coaching from managers
- 📊 **Personal Dashboard** — Track assignments, skills, and progress
<img width="1345" height="1196" alt="Employee Ai " src="https://github.com/user-attachments/assets/6e76d432-84b6-44f4-9987-486139a6770b" />

### For Managers & Admins
- 👥 **Workforce Analytics** — Real-time visibility into skills, availability, and workload
- 📋 **Task Management** — Create, assign, and monitor project delivery
- 🎓 **Skill Inventory** — Comprehensive employee capability mapping
- 🏢 **Industry Templates** — Pre-built skill taxonomies for 15+ industries
- 🔐 **Multi-Tenant Setup** — Isolate companies and manage deployments
<img width="1234" height="1110" alt="insights" src="https://github.com/user-attachments/assets/5e30f98e-3553-4cf5-b6a2-b916397a8e64" />

### For the Organization
- 🤖 **AI-Driven Routing** — Automatic task-to-employee matching when work goes unclaimed
- ⚡ **Workload Balancing** — Prevent bottlenecks and ensure fair distribution
- 🎯 **Skill Gap Analysis** — Identify training and hiring needs
- 📊 **Productivity Insights** — Track task completion rates and team performance
- 🔄 **Scalable Architecture** — Lambda-based microservices handle variable load

---

## 📊 Visual Overview



![Workload Distribution](Landing%20page/public/image3.png)

---

## 🛠️ Getting Started

### Prerequisites
- Node.js 18+
- AWS Account with Lambda, DynamoDB, Cognito, API Gateway access
- PowerShell 5.1+ (for deployment scripts)
- Git

### Clone & Setup

```bash
git clone https://github.com/Daniyal-Jamil-2005/Skill-Sync.git
cd Skill-Sync
```

### Frontend Development

```bash
# Landing Page
cd "Landing page"
npm install && npm run dev  # http://localhost:5173

# Employee Portal
cd "skillsync-employee-side-frontend/skillsync-frontend"
npm install && npm run dev  # http://localhost:5174

# Admin Dashboard
cd "skill sync - company front end"
npm install && npm run dev  # http://localhost:5175
```

### Lambda Deployment

Each Lambda service has its own build and deploy process:

```bash
cd lambda-functions/admin-employee-api
npm install
npm run build    # Creates deployment archive
npm run deploy   # Deploys to AWS (requires AWS credentials)
```

Refer to individual service READMEs for configuration details.

---
<img width="1908" height="1200" alt="Landing Page" src="https://github.com/user-attachments/assets/4a5c2778-e099-4b3c-bc69-04410abad066" />

## 📁 Service Catalog

| Service | Purpose | Tech |
|---------|---------|------|
| **Landing Page** | Public marketing & company onboarding | React + Vite |
| **Admin Dashboard** | Employee & analytics management | React + Vite |
| **Employee Portal** | Task browsing & skill management | React + Vite |
| **Auth Backend** | Cognito integration & token flows | Lambda (Node.js) |
| **Admin APIs** | Employee CRUD & analytics endpoints | Lambda (Node.js) |
| **Employee APIs** | Task, profile, pulse-card operations | Lambda (Node.js) |
| **Onboarding Flow** | Multi-step tenant setup & provisioning | Lambda (Node.js) |
| **Industry Templates** | 15 skill taxonomies (finance, healthcare, tech, etc.) | JSON + SQL seeds |

---

## 🔐 Security

✅ **Zero exposed credentials** — All AWS keys, tokens, and secrets isolated in `.gitignore`  
✅ **Cognito-managed auth** — Industry-standard JWT token flows  
✅ **Multi-tenant isolation** — Companies and employees securely separated in DynamoDB  
✅ **API Gateway CORS** — Configured for secure cross-origin requests  
✅ **Environment-based config** — Sensitive values in Lambda env vars, never in code  

---

## 📚 Documentation

Each service folder contains:
- **README.md** — Overview, stack, and usage instructions
- **design.md** — Architecture and technical decisions
- **requirements.md** — Feature specifications
- **tasks.md** — Implementation checklist

---

## 🚢 Deployment

### Production Checklist

1. **Configure AWS Environment**
   - Create DynamoDB tables (companies, employees, tasks, skills, industry-templates)
   - Set up Cognito user pools
   - Create API Gateway endpoints
   - Configure IAM roles and policies

2. **Deploy Lambda Functions**
   ```bash
   cd lambda-functions
   for dir in */; do cd "$dir" && npm run deploy && cd ..; done
   ```

3. **Deploy Frontend Applications**
   - Build and deploy Landing Page to S3 + CloudFront
   - Deploy Employee Portal and Admin Dashboard similarly

4. **Seed Industry Data**
   ```bash
   cd department-skill-mapping-restructure
   ./seed-all-industries.ps1
   ```

Detailed deployment guides are in each service folder.

---

## 🌟 Key Highlights

- **Microservices Architecture** — Each Lambda is independent, scalable, and maintainable
- **Cross-Platform Builds** — Archiver-based packaging handles Windows → Linux path normalization
- **DynamoDB Optimization** — GSI mappings for efficient querying by company, employee, task
- **No Vendor Lock-in** — RESTful API contracts; easy to migrate or extend
- **Comprehensive Testing** — Unit, integration, and deployment validation scripts included

---


## 👥 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Keep node_modules and build artifacts out of git
3. Add READMEs for new services
4. Follow the existing folder structure and naming conventions
5. Submit a pull request with a clear description

---

## 📞 Support

For questions or issues:
- Review individual service READMEs and design docs
- Check deployment guides in respective folders
- Open an issue on GitHub with detailed context

---

## 📄 License

Proprietary — All rights reserved. Contact for licensing inquiries.

---

**Ready to transform how your organization manages workforce talent? Deploy SkillSync today! 🚀**
