# TheCodingAcademy.us

## Overview
A full-stack web application for TheCodingAcademy.us - a coding academy platform with student enrollment, admin management, group chat, private messaging, video/voice channels, weekly subscription timer, and a public-facing landing page.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + wouter routing + TanStack Query
- **Backend**: Express.js with session-based auth (connect-pg-simple)
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Username/password with scrypt hashing, express-session

## Key Features
- Public landing page with GSAP scroll animations (motherboard hero)
- User registration with validation (3-20 chars, alphanumeric+underscore, 6+ char passwords)
- Student portal with enrollment flow: Setup -> Pending -> Payment (with code verification) -> Active
- Admin console with applicant management, payment verification, finances, content management, channels, chat, and broadcast notices
- Group chat system (real-time polling, admin + students)
- Private messaging (admin clicks student to open 1-on-1 chat, student can reply)
- Admin-managed video/voice channels (Zoom, Google Meet, Discord links)
- Payment verification system (student submits confirmation code, admin verifies)
- Weekly subscription timer: accounts activate for 7 days after payment verification, auto-expire
- Parent/child accounts: users can register on behalf of their child, collecting parent contact info
- Student profile display on dashboard with subscription countdown

## Data Model
- **users**: id, username, password, role (student/admin), status (setup/pending/payment/active/rejected), name, age, interest, reason, appliedAt, paymentConfirmed, paymentCode, paymentDate, activeUntil, accountFor (self/child), parentName, parentContact, childName, childAge
- **scheduleItems**: id, time, event, type
- **assignments**: id, title, dueDate, progress
- **notices**: id, message, createdAt
- **chatMessages**: id, userId, username, role, message, imageUrl, channelId, replyToId, replyToUsername, createdAt
- **channels**: id, name, type (video/voice), url, active, createdAt
- **privateMessages**: id, senderId, receiverId, senderUsername, senderRole, message, imageUrl, replyToId, replyToUsername, read, createdAt
- **textChannels**: id, name, visibility (public/private), allowedRoles[], allowedUserIds[], createdAt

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
- 2026-02-23: Added message reply functionality (reply-to context display, reply button on hover), copy-to-clipboard for messages, and Ctrl+V image paste support in all chat interfaces (group chat, admin chat, student DM, admin DM)
- 2026-02-22: Added image upload support in chat and DMs via Replit Object Storage with ObjectUploader component
- 2026-02-22: Added Discord-style left/right sidebars to both student and admin chat with channels list, member list grouped by role, and admin role assignment (Cadet, Senior Cadet, Instructor, Mentor, Moderator, VIP)
- 2026-02-21: Added private messaging, weekly subscription timer, parent/child account registration
- 2026-02-21: Added group chat, video/voice channels, payment verification, username validation, student profile display, admin student management (drop/view details)
- 2026-02-21: Converted from mockup to full-stack app with real database, auth, and API routes
