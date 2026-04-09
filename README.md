<div align="center">

# ⚡ Linear-Style Project Management System

![Linear PMS Banner](./linear_pms_banner.png)

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![.NET](https://img.shields.io/badge/.NET-8-512BD4?style=for-the-badge&logo=dotnet)](https://dotnet.microsoft.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

> **A premium, production-ready project management platform — built with the elegance of Linear, the power of .NET, and the speed of Next.js.**

</div>

---

## 🌟 About the Project

**Linear-Style PMS** is a full-stack, enterprise-grade project management system inspired by the sleek design philosophy of [Linear](https://linear.app). It empowers teams to organize their work with clarity — from creating projects and tracking issues to collaborating in real time and generating insightful time reports.

Designed for developer teams who appreciate **beautiful UIs**, **smooth interactions**, and **high-performance architectures**, this system brings together a polished dark-mode frontend and a robust RESTful backend into one cohesive experience.

Whether you're managing a solo side-project or a cross-functional engineering team, this platform scales with you.

### ✨ What Makes It Stand Out

- 🎨 **Linear-inspired dark UI** — Sleek, minimal, and distraction-free
- 🧲 **Drag & Drop Kanban** — Fluid task management across customizable columns
- ⏱️ **Built-in Time Tracking** — Per-task timers with auto-pause on inactivity
- 📊 **Insightful Reports** — Visual breakdowns by project, task, and teammate
- 🔐 **JWT Authentication** — Secure, stateless auth with team-based access control
- 📧 **Email Invitations** — Invite team members directly via SMTP
- 📱 **Fully Responsive** — Optimized for mobile, tablet, and desktop

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), React, TypeScript |
| **Styling** | Tailwind CSS |
| **State Management** | Zustand |
| **Backend** | .NET 8 Web API |
| **ORM** | Entity Framework Core |
| **Auth** | JWT (JSON Web Tokens) |
| **Database** | PostgreSQL |
| **Architecture** | Repository + Service Pattern |

---

## 🚀 Core Features

### 🔐 Authentication & Teams
- Email/password signup & login with JWT
- Default team created automatically on signup
- Team page: view members, invite by email, remove members

### 📁 Projects
- Create, list, and archive projects
- Projects displayed in sidebar per team

### ✅ Tasks / Issues
- Fields: title, description, status, priority, deadline, assignee, project
- Drag & drop Kanban board (Todo → In Progress → Done → Cancelled)
- Slide-in task detail panel with status/priority controls
- Per-task comment threads

### ⏱️ Time Tracking
- Per-task start / pause / stop with 60s inactivity auto-pause
- Total time tracked per task
- **Reports page:**
  - Time per project
  - Time per task
  - Time per teammate

### 🎨 UI / UX
- Linear-style dark UI with smooth animations
- Sidebar, modals, board & hover state transitions
- Fully responsive across all screen sizes

---

## 🗂️ Project Structure

```
Linear-style-ProjectManagementSystem/
├── frontend/                        # Next.js App
│   ├── app/                         # Routes: /, /auth, /team, /reports
│   ├── components/                  # Layout, board, cards, modals, panels, UI
│   ├── lib/
│   │   ├── api.ts                   # API client for backend
│   │   └── store.ts                 # Zustand store
│   └── types/                       # Shared TypeScript types
│
└── backend/LinearApi/               # .NET Web API
    ├── Controllers/                 # Auth, Projects, Tasks, TimeEntries, Teams, Reports, Comments
    ├── Models/                      # User, Team, Project, WorkTask, Comment, TimeEntry
    ├── DTOs/                        # Data Transfer Objects
    ├── Repositories/                # Data access layer
    ├── Services/                    # Business logic layer
    └── Data/ApplicationDbContext.cs # EF Core context & mappings
```

---

## ⚙️ Getting Started

### Prerequisites
- [Node.js 18+](https://nodejs.org/)
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [PostgreSQL 14+](https://www.postgresql.org/download/)

---

### 🖥️ Running the Backend (API)

**1. Configure PostgreSQL connection**

In `backend/LinearApi/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=linear_pms;Username=postgres;Password=yourpassword"
  },
  "Jwt": {
    "Key": "your-very-strong-secret-key",
    "Issuer": "LinearApi",
    "Audience": "LinearApiClient"
  },
  "Smtp": {
    "Host": "smtp.yourprovider.com",
    "Port": 587,
    "User": "your-smtp-user-or-email",
    "Password": "your-smtp-password",
    "From": "no-reply@yourdomain.com"
  }
}
```

> 📌 SMTP is optional — if not configured, email invites will silently skip sending.

**2. Apply database schema**

- Run EF migrations **or**
- Execute the provided SQL schema script for `Users`, `Teams`, `Projects`, `Tasks`, `Comments`, `TimeEntries`

**3. Start the API**

```bash
cd backend/LinearApi
dotnet restore
dotnet run
```

> API will start at `https://localhost:5001` / `http://localhost:5021`

---

### 🌐 Running the Frontend

**1. Configure environment**

In `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5021
```

**2. Install & run**

```bash
cd frontend
npm install
npm run dev
```

> App will be available at `http://localhost:3000`

---

## 🎮 Usage Flow

| Step | Action |
|------|--------|
| 1️⃣ **Signup & Login** | Go to `/auth`, create an account — a default team is created automatically |
| 2️⃣ **Create Projects** | From the dashboard, create a new project via the sidebar |
| 3️⃣ **Manage Tasks** | Add tasks, drag between Kanban columns, update status and priority |
| 4️⃣ **Task Details** | Click any task to open the detail panel, add comments and track time |
| 5️⃣ **Invite Teammates** | Navigate to `/team`, invite members by email |
| 6️⃣ **View Reports** | Open `/reports`, select a project, view hours by task and teammate |

---

## 🔮 Future Improvements

- [ ] Full EF migration scripts & demo data seeding
- [ ] Production email provider integration (SendGrid, Mailgun)
- [ ] Role-based permissions (owner vs. member capabilities)
- [ ] Advanced reporting with date filters and CSV/PDF export
- [ ] Real-time collaboration via WebSockets
- [ ] Dark/light mode toggle

---

<div align="center">

**Built with ❤️ by [Qamer Hassan](https://github.com/QamerHassan)**

*Inspired by the elegance of [Linear](https://linear.app)*

</div>

---

### Tech Stack

- **Frontend**
  - Next.js (App Router), React, TypeScript
  - Tailwind CSS
  - Zustand (global state)
- **Backend**
  - .NET 7/8 Web API
  - EF Core, Repository + Service pattern
  - JWT Authentication
- **Database**
  - PostgreSQL (recommended)
  - Can be adapted to SQL Server

---

### Core Features

- **Authentication & Teams**
  - Email/password signup & login with JWT
  - Default team created on signup
  - Team page: view members, invite by email, remove members
- **Projects**
  - Create, list, and archive projects
  - Projects shown in sidebar per team
- **Tasks / Issues**
  - Fields: title, description, status, priority, deadline, assignee, project
  - Drag & drop Kanban board (Todo → In Progress → Done → Cancelled)
  - Slide‑in task detail panel with status/priority controls
  - Per‑task comments
- **Time Tracking**
  - Per‑task start / pause / stop, with 60s inactivity auto‑pause
  - Total time tracked per task
  - Reports page:
    - Time per project
    - Time per task
    - Time per teammate
- **UI / UX**
  - Linear‑style dark UI
  - Smooth animations (sidebar, modals, board, hover states)
  - Fully responsive (mobile / tablet / desktop)

---

### Project Structure

- `frontend/` – Next.js app
  - `app/` – routes (`/`, `/auth`, `/team`, `/reports`)
  - `components/` – layout, board, cards, modals, panels, UI
  - `lib/api.ts` – API client for backend
  - `lib/store.ts` – Zustand store (user, projects, tasks, team members)
  - `types/` – shared TypeScript types
- `backend/LinearApi/` – .NET Web API
  - `Controllers/` – `Auth`, `Projects`, `Tasks`, `TimeEntries`, `Teams`, `Reports`, `Comments`
  - `Models/` – `User`, `Team`, `Project`, `WorkTask`, `Comment`, `TimeEntry`
  - `DTOs/` – data transfer objects
  - `Repositories/`, `Services/` – business logic + data access
  - `Data/ApplicationDbContext.cs` – EF Core context & mappings

---

### Running the Backend (API)

1. **Configure PostgreSQL connection**

   In `backend/LinearApi/appsettings.json` (or `appsettings.Development.json`), set:

  
   {
     "ConnectionStrings": {
       "DefaultConnection": "Host=localhost;Port=5432;Database=linear_pms;Username=postgres;Password=yourpassword"
     },
     "Jwt": {
       "Key": "your-very-strong-secret-key",
       "Issuer": "LinearApi",
       "Audience": "LinearApiClient"
     },
     "Smtp": {
       "Host": "smtp.yourprovider.com",
       "Port": 587,
       "User": "your-smtp-user-or-email",
       "Password": "your-smtp-password",
       "From": "no-reply@yourdomain.com"
     }
   }
      > SMTP is optional; if not configured, email invites will silently skip sending.

2. **Apply schema**

   - Either run EF migrations (if added) **or**
   - Run the provided SQL schema script for `Users`, `Teams`, `Projects`, `Tasks`, `Comments`, `TimeEntries` (see `docs/sql` if present).

3. **Run the API**

  
   cd backend/LinearApi
   dotnet restore
   dotnet run
      API will start (by default on `https://localhost:5001` / `http://localhost:5021`).

---

### Running the Frontend

1. **Env config**

   In `frontend/.env.local`:

  
   NEXT_PUBLIC_API_URL=http://localhost:5021
   2. **Install & run**

  
   cd frontend
   npm install
   npm run dev
      App will be available at `http://localhost:3000`.

---

### Usage Flow (for demo)

1. **Signup & Login**
   - Go to `/auth`, create an account.
   - A default team is created automatically and you are logged in.

2. **Projects**
   - On the dashboard (`/`), create a new project from the sidebar.
   - Select a project to open the task board.

3. **Tasks & Board**
   - Create tasks, drag them between columns (Todo / In Progress / Done / Cancelled).
   - Click a task to open the detail panel, update status/priority, and add comments.

4. **Time Tracking**
   - From the task detail panel, start the timer.
   - Pause/stop; time is stored in the backend as `TimeEntries`.
   - Auto‑pause after 60 seconds of inactivity.

5. **Teams & Invites**
   - Open `/team` to view members.
   - Invite a teammate by email (user is created if not existing).
   - Remove members if needed.

6. **Reports**
   - Open `/reports`, select a project.
   - View total project hours, per‑task hours, and per‑teammate hours.

---

### Notes / Future Improvements

- Add full migration scripts and seeding for demo data.
- Plug in a production‑grade email provider (SendGrid, Mailgun, etc.).
- Add role‑based permissions (owner vs member capabilities).
- Extend reporting with date filters and export (CSV/PDF).
