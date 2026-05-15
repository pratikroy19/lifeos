# LifeOS — Daily Management System

A full-featured React single-page application for managing your daily life across five modules: **Tasks**, **Leads**, **Diet**, **Finance**, and **Insights**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)

---

## Features

| Module | Description |
|--------|-------------|
| **Tasks** | Kanban board (To Do / In Progress / Done), priority badges, due dates, filters |
| **Leads** | CRM tracker with pipeline stages, contact cards, follow-up date sorting |
| **Diet** | Meal logging, macro rings, calorie progress bar, date navigation |
| **Finance** | Income/expense tracking, monthly bar charts (Recharts), category filters |
| **Insights** | Cross-module dashboard with Daily Score, donut/line/bar charts |

### Additional Features
- 🌗 Dark / Light mode toggle (persisted)
- 🔍 Global search across tasks, leads, and transactions (⌘K)
- ⚙️ Settings panel — name, calorie goal, monthly budget
- 💾 All data persisted to `localStorage`
- 📦 Export / Import data as JSON backup
- 📱 Fully responsive — bottom tab bar on mobile, sidebar on desktop

---

## Tech Stack

- **React 19** — UI framework
- **Vite 8** — Build tool & dev server
- **Tailwind CSS v4** — Utility-first styling
- **Recharts** — Charts (bar, line, pie/donut)
- **localStorage** — Client-side persistence (no backend)

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Installation

```bash
# Clone the repo
git clone https://github.com/pratikroy19/LifeOS.git
cd LifeOS

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will be available at `http://localhost:5173/`.

### Production Build

```bash
npm run build
```

Output is in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

---

## Deployment (Netlify)

### Option A: Git-based deploy (recommended)

1. Push this repo to GitHub
2. Go to [app.netlify.com](https://app.netlify.com)
3. Click **"Add new site" → "Import an existing project"**
4. Connect your GitHub repo
5. Netlify auto-detects settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
6. Click **Deploy site**

### Option B: CLI deploy

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Build the project
npm run build

# Deploy (draft URL for preview)
netlify deploy --dir=dist

# Deploy to production
netlify deploy --dir=dist --prod
```

---

## Project Structure

```
LifeOS/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.jsx        # Top bar with greeting, search, settings
│   │   ├── Sidebar.jsx       # Desktop sidebar + mobile bottom tabs
│   │   ├── Tasks.jsx         # Kanban task manager
│   │   ├── Leads.jsx         # CRM lead tracker
│   │   ├── Diet.jsx          # Nutrition & meal logger
│   │   ├── Finance.jsx       # Income/expense tracker
│   │   ├── Insights.jsx      # Cross-module dashboard
│   │   ├── Settings.jsx      # Settings panel + data export/import
│   │   └── SearchOverlay.jsx # Global search (⌘K)
│   ├── hooks/
│   │   └── useLocalStorage.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── netlify.toml
├── vite.config.js
└── package.json
```

---

## localStorage Keys

| Key | Data |
|-----|------|
| `lifeos_tasks` | Array of task objects |
| `lifeos_leads` | Array of lead objects |
| `lifeos_diet` | Array of meal entries |
| `lifeos_diet_goal` | Daily calorie goal (number) |
| `lifeos_finance` | Array of transactions |
| `lifeos_settings` | User settings (name, goals) |
| `lifeos_darkMode` | Theme preference (boolean) |

---

## License

MIT
