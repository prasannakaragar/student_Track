# ScholarTrack — Student Progress Tracker & Marks Analytics Dashboard

A clean, minimal, and responsive Student Progress Tracking & Marks Analytics application structured with a React + Vite + Tailwind CSS frontend and a lightweight Node.js + Express backend. All student records are persisted locally in the browser using `localStorage` (no MongoDB or external database required).

## Features

- **Dashboard Overview**: Total students, class average, highest scorer, needs-improvement count, subject-wise average line & bar charts, recently added students, and top 5 students.
- **Student Management**: Add, view, edit, search (by name, Student ID, or class), filter by performance status, and delete student records with confirmation dialogs.
- **Six Fixed Subjects**: Science, Mathematics, English, Hindi, Kannada, and Social Studies with customizable maximum marks (default: `100`), strict validation (no negative marks, no marks above maximum, empty marks never auto-treated as zero), and explicit incomplete-profile tracking.
- **Individual Student Profile**: Detailed academic summary, class rank, subject-wise progress bars, radar chart, and automatically generated performance insights.
- **Performance Analysis**: Subject-wise average marks, grade distribution pie chart, percentage bracket distribution, comparative highest/average/lowest subject chart, and class summary metrics.
- **Top Performers Leaderboard**: Subtle podium presentation for the top 3 positions, tie-aware competition ranking, and exclusion of incomplete profiles from official topper rankings.
- **Settings & Data Portability**: Application name customization, JSON export, CSV marks export, validated JSON import (prevents duplicate IDs and never silently overwrites existing records), optional sample demo data loader, and explicit-confirmation data clearing.

## Technologies Used

- **Frontend**: React 18, Vite, JavaScript, Tailwind CSS, React Router, Recharts, Lucide React
- **Backend**: Node.js, Express.js, CORS, dotenv
- **Persistence**: Browser `localStorage` (`student_progress_tracker_students`)

## Project Structure

```text
student_Track/
├── client/
│   ├── src/
│   │   ├── components/     # Sidebar, Header, StatCard, StudentTable, StudentForm, SubjectMarks, etc.
│   │   ├── context/        # StudentContext for reactive state + localStorage sync
│   │   ├── hooks/          # useStudents hook
│   │   ├── pages/          # Dashboard, Students, StudentProfile, Analytics, TopPerformers, Settings
│   │   └── utils/          # calculations.js, validation.js, storage.js, exportUtils.js, demoData.js
│   └── package.json
├── server/
│   ├── src/
│   │   ├── controllers/    # healthController.js, infoController.js
│   │   ├── middleware/     # errorHandler.js
│   │   ├── routes/         # healthRoutes.js, infoRoutes.js
│   │   ├── utils/          # appMeta.js
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── package.json
└── README.md
```

## Installation

Install dependencies for the root workspace, client, and server:

```bash
npm run install:all
```

## Running the Application

### Run Frontend Only

From the project root:

```bash
npm run dev
```

Or from `client/`:

```bash
cd client
npm run dev
```

Frontend runs at `http://localhost:5173`.

### Run Backend Only

From the project root:

```bash
npm run server
```

Or from `server/`:

```bash
cd server
npm start
```

Backend runs at `http://localhost:5000` with endpoints:
- `GET /api/health`
- `GET /api/info`

### Run Both Frontend and Backend Together

From the project root:

```bash
npm run dev:all
```

## How Data Is Stored

Student records are stored locally in the current browser's `localStorage` under the key `student_progress_tracker_students` (and app settings under `student_progress_tracker_settings`).
- Records persist across page refreshes and browser restarts.
- No login, authentication, or external database connection is used.
- Data is private to the browser profile on the current device.

## Exporting and Importing Records

Open **Settings** from the left navigation sidebar:
- **Export JSON**: Downloads a full structured backup (`student-records-YYYY-MM-DD.json`) of all student profiles and marks.
- **Export CSV**: Downloads a spreadsheet-compatible CSV (`student-marks-YYYY-MM-DD.csv`) containing student details, all six subject marks, totals, percentages, grades, and statuses.
- **Import JSON**: Validates the JSON schema, checks all six subjects and numeric bounds, prevents duplicate Student IDs, and reports clear errors without overwriting existing records.

## Deploying the Frontend on Vercel

This repository is preconfigured with [vercel.json](./vercel.json) and [client/vercel.json](./client/vercel.json) so you can deploy directly from GitHub:

1. Import `prasannakaragar/student_Track` in Vercel.
2. Leave the **Root Directory** as `.` (default) — Vercel will automatically install `client/`, run `npm run build --prefix client`, serve `client/dist`, and handle React Router SPA routes.
   - *(Alternatively, if you set Root Directory to `client`, Vercel uses Vite preset + `client/vercel.json`.)*
3. Click **Deploy**. Since student records are persisted in browser `localStorage`, the deployed frontend works standalone with zero database setup.

