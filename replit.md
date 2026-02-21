# TheCodingAcademy.us

## Overview
A full-stack web application for TheCodingAcademy.us - a coding academy platform with student enrollment, admin management, and a public-facing landing page.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + wouter routing + TanStack Query
- **Backend**: Express.js with session-based auth (connect-pg-simple)
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Username/password with scrypt hashing, express-session

## Key Features
- Public landing page with GSAP scroll animations (motherboard hero)
- User registration and login system
- Student portal with enrollment flow: Setup -> Pending -> Payment -> Active
- Admin console with applicant management, finances, content management, and broadcast notices
- Real-time stats derived from actual student data

## Data Model
- **users**: id, username, password, role (student/admin), status (setup/pending/payment/active/rejected), name, age, interest, reason, appliedAt
- **scheduleItems**: id, time, event, type
- **assignments**: id, title, dueDate, progress
- **notices**: id, message, createdAt

## Admin Credentials
- Username: admin
- Password: admin123

## Project Structure
- `client/src/pages/` - Home, Auth, Portal, Admin pages
- `client/src/components/` - Navbar, Hero, UI components
- `client/src/lib/` - Auth context, query client, utils
- `server/` - Express routes, storage, db connection
- `shared/schema.ts` - Drizzle schema definitions

## Recent Changes
- 2026-02-21: Converted from mockup to full-stack app with real database, auth, and API routes
