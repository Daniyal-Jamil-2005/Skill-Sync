# SkillSync Project Setup Guide

## Project Structure

This project consists of three main components:

### 1. **Employee Side Frontend** (`.kiro/specs/skillsync-employee-side-frontend/`)
- **Purpose**: Landing page, authentication, and employee portal
- **Port**: `5173` (default Vite port)
- **Features**:
  - Landing page with company/employee choice
  - Company signup/login (CompanyAuth component)
  - Employee login and authentication
  - Employee job board (Dashboard, Company Wide Job Board, AI Manager, My Tasks)
  - Redirects to company frontend after successful company auth

### 2. **Company Frontend** (`.kiro/specs/skill sync - company front end/`)
- **Purpose**: Company admin dashboard (post-authentication)
- **Port**: `5174` (configure in vite.config.ts)
- **Features**:
  - Admin dashboard
  - Task management
  - Team/workforce management
  - AI operations
  - Settings
  - **Note**: No login page here - authentication happens in employee frontend

### 3. **Auth Backend** (`.kiro/specs/skillsync-auth-backend/`)
- **Purpose**: Authentication API
- **Features**:
  - Company login/signup endpoints
  - Employee login endpoints
  - AWS Cognito integration
  - DynamoDB for company data

## Running the Applications

### Employee Frontend
```bash
cd ".kiro/specs/skillsync-employee-side-frontend/Landing page"
npm install
npm run dev
# Runs on http://localhost:5173
```

### Company Frontend
```bash
cd ".kiro/specs/skill sync - company front end"
npm install
npm run dev -- --port 5174
# Runs on http://localhost:5174
```

### Backend (Lambda Functions)
Deploy to AWS Lambda or run locally with AWS SAM/Serverless

## Authentication Flow

### Company Flow:
1. User visits landing page (`http://localhost:5173`)
2. Clicks "Company Login / Sign Up" button
3. Redirected to CompanyAuth page (`http://localhost:5173/company-auth`)
4. User signs up or logs in
5. **After successful auth**, backend assigns org code
6. User is automatically redirected to company frontend dashboard (`http://localhost:5174`)
7. Org code is stored in localStorage and carried over

### Employee Flow:
1. User visits landing page (`http://localhost:5173`)
2. Clicks "Log In To Company Portal"
3. Redirected to employee login (`http://localhost:5173/employee-login`)
4. After login, accesses employee job board

## API Endpoints

### Company Auth:
- `POST /api/auth/company/login` - Company login
- `POST /api/auth/company/signup` - Company signup (returns org code)

### Employee Auth:
- `POST /api/auth/employee/login` - Employee login

## What Was Changed

1. ✅ **CompanyAuth stays in employee frontend** (where it already was)
2. ✅ **Updated redirect after login/signup** to go to `http://localhost:5174`
3. ✅ **Landing page button** redirects to `/company-auth` (not external URL)
4. ✅ **Removed auth from company frontend** - it's purely a dashboard app
5. ✅ **Org code flows automatically** via localStorage from auth to dashboard

## Port Configuration

Add this to `.kiro/specs/skill sync - company front end/vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174
  }
})
```

## Flow Diagram

```
Landing Page (localhost:5173)
    ↓
    [Company clicks "Get Started"]
    ↓
CompanyAuth Page (localhost:5173/company-auth)
    ↓
    [Signup/Login with backend]
    ↓
    [Backend assigns org code]
    ↓
    [Org code stored in localStorage]
    ↓
Company Dashboard (localhost:5174)
    [Org code available from localStorage]
```

## Next Steps

1. **Company Frontend**:
   - [ ] Configure vite to run on port 5174
   - [ ] Add auth guard to check localStorage for token
   - [ ] Redirect to employee frontend if not authenticated
   - [ ] Add logout functionality

2. **Employee Frontend**:
   - [ ] Already configured and working
   - [ ] CompanyAuth already redirects to company frontend

3. **Testing**:
   - [ ] Test company signup → org code → redirect to dashboard
   - [ ] Test company login → redirect to dashboard
   - [ ] Verify org code persists in localStorage
   - [ ] Test dashboard access with/without auth

## Notes

- ✅ All authentication happens in employee frontend
- ✅ Company frontend is a pure dashboard app (no auth UI)
- ✅ Org code flows automatically via localStorage
- ✅ Using existing authentication backend
- The employee frontend serves as the authentication gateway
- Company frontend should check for auth token on load

