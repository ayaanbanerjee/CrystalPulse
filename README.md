
CrystalPulse is an AI-powered employee performance management system designed to simplify monthly performance reviews, track employee progress, and provide meaningful performance insights.

It provides separate dashboards for managers and employees. Managers can evaluate team members using structured performance scores and written feedback, while employees can monitor their performance history, review feedback, and understand areas for improvement.

## ✨ Features

### 👨‍💼 Manager Dashboard
- Overview of team performance with real-time statistics.
- View and manage all employees.
- Search, filter, and sort employee records.
- Track completed and pending monthly reviews.
- Submit monthly employee performance reviews.
- Evaluate employees across three performance dimensions:
  - Output Quality
  - Attendance
  - Teamwork
- Add written feedback for each employee.
- Prevent duplicate reviews for the same employee and month.
- View individual employee review history.

### 👨‍💻 Employee Dashboard
- Personalized employee dashboard.
- View average performance score and total reviews.
- Track latest performance scores and performance trends.
- Visualize monthly performance through interactive charts.
- View manager feedback in a chronological review timeline.
- Access AI-generated performance insights.
- Identify strengths and areas that need improvement.

### 🤖 AI-Powered Features
- AI Feedback Assistant helps managers improve written review feedback.
- AI Performance Summary analyzes recent reviews.
- Identifies performance trends and strengths.
- Highlights improvement areas.
- Provides actionable suggestions for employee development.

AI features are powered by Google Gemini through Supabase Edge Functions.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| Tailwind CSS | UI styling |
| React Router DOM | Navigation and role-based routes |
| Supabase | Backend and database |
| PostgreSQL | Relational database |
| Supabase Edge Functions | Server-side AI integration |
| Google Gemini API | AI-powered feedback and insights |
| Recharts | Performance visualization |
| Lucide React | Icons |

## 🏗️ Application Architecture

The application follows a service-based structure:

- **Frontend:** React components provide separate manager and employee experiences.
- **Database:** Supabase PostgreSQL stores employee information and monthly reviews.
- **Services:** Dedicated service files handle employee queries, review operations, dashboard statistics, and AI requests.
- **AI Layer:** Supabase Edge Functions securely communicate with the Gemini API.

## 🗄️ Database Structure

### Employees Table

| Column | Description |
|---|---|
| id | Unique employee UUID |
| name | Employee name |
| email | Employee email |
| role | Manager or employee |
| created_at | Record creation timestamp |

### Reviews Table

| Column | Description |
|---|---|
| id | Unique review UUID |
| employee_id | Reference to employee |
| manager_id | Reference to manager |
| review_month | Month of performance review |
| output_quality | Output quality score (1–5) |
| attendance | Attendance score (1–5) |
| teamwork | Teamwork score (1–5) |
| comment | Manager feedback |
| created_at | Review submission timestamp |

A unique database constraint on `employee_id` and `review_month` prevents duplicate monthly reviews for the same employee.

## 📁 Project Structure

The project uses a modular structure to separate UI components, application logic, and database operations.

```text
crystal-pulse/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   │   ├── manager/
│   │   └── employee/
│   │
│   ├── services/
│   │   ├── supabase.js
│   │   ├── employeeService.js
│   │   ├── reviewService.js
│   │   └── aiService.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── supabase/
│   └── functions/
│       ├── ai-feedback/
│       │   └── index.ts
│       └── ai-summary/
│           └── index.ts
│
├── .env
├── .gitignore
├── package.json
└── README.md
```

*Note: The structure above is a reference. Adjust it to match the actual folders and filenames in your repository.*

## 🚀 Getting Started

Follow these steps to run CrystalPulse locally.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/crystal-pulse.git
```

```bash
cd crystal-pulse
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Create a project in [Supabase](https://supabase.com/).

Get your project URL and publishable key from your Supabase project dashboard.

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

### 4. Configure the database

Open the Supabase SQL Editor and execute the database schema and seed SQL scripts.

The database should contain:
- `employees` table
- `reviews` table
- Required constraints and relationships
- Required Row Level Security policies
- Sample manager and employee records

### 5. Configure Gemini AI

Create a Gemini API key using [Google AI Studio](https://aistudio.google.com/).

Store the key as a Supabase Edge Function secret. Do not put it in your frontend `.env` file.

### 6. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 🔐 Demo Credentials

The current prototype uses hardcoded demo login credentials.

**Manager Account**

```text
Email: manager@crystal.com
Password: manager123
```

**Employee Account**

```text
Email: employee1@crystal.com
Password: emp123
```

Additional sample employee accounts are available in the seeded database.

## 🔒 Security Considerations

- Gemini API credentials are stored as Supabase secrets and accessed through Edge Functions.
- The Supabase service-role key must never be exposed in frontend code.
- The current hardcoded login is intended for demonstration purposes only.
- Frontend role checks are not a substitute for secure authentication.
- The current broad demo database policies must not be used with real employee information.
- Production deployment requires Supabase Auth and properly configured role-based Row Level Security policies.

## 🎯 Project Objective

CrystalPulse aims to make employee performance tracking more transparent, structured, and useful by combining monthly performance reviews, visual analytics, and AI-assisted feedback in one platform.

## 👨‍💻 Author

**Ayan Banerjee**

- GitHub: [ayaanbanerjee](https://github.com/ayaanbanerjee)
- LinkedIn: [ayanbanerjee444](https://www.linkedin.com/in/ayanbanerjee444/)

---

⭐ If you find this project interesting, consider giving the repository a star!
