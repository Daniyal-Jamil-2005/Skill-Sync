# SkillSync Company Frontend (Admin Dashboard)

Admin dashboard frontend for company administrators to manage employees, view analytics, and oversee task distribution.

## Stack

- React + Vite
- TypeScript
- Tailwind CSS + Radix UI
- MUI Icons and components
- Vitest for testing

## Run Locally

1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev`
3. Run tests: `npm test`
4. Build for production: `npm run build`

## Structure

- `src/` — React components and pages
- `src/services/` — API client libraries
- `src/app/` — core business logic components
- `guidelines/` — UI/UX design guidelines
- `index.html` — main HTML template
- `vite.config.ts` — Vite configuration

## Notes

- This is the main management interface for company administrators
- Integrates with the company backend APIs for employee and task management
- Keep components modular and reusable
- Do not commit node_modules, build outputs, or secrets
  