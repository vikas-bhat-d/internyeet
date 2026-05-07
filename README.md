# VTU Diary TUI

A professional, interactive terminal UI for automating VTU InternYet internship diary submissions and analytics.

Built with **TypeScript** + **React** + **[Ink](https://github.com/vadimdemedes/ink)** (Terminal UI framework).

---

## Features

| Feature | Details |
|---|---|
| 🔐 Credentials | Saved to `credentials.json` once — edit or delete from inside the TUI |
| ⚙ Configurable API URL | Change the base URL at runtime without editing code |
| 🎓 Internship selector | Fetches your internships from the API after login |
| 📂 Data file picker | Load diary entries from any `.json` file with validation |
| 🛠 Skill search & multi-select | Live search + space-bar toggle over all available skills |
| ✅ Confirmation screen | Review internship, file, entries, and skills before submission |
| ▶ Batch submission | Creates or updates diary entries with real-time progress bar |
| 📊 Diary stats | View analytics: total entries, hours, mood avg, missing dates, and export |
| 📤 Multi-format export | Export stats + full entries as `.txt` or `.json` files |
| ♻ Session auto re-login | Auto re-logs in on 401/419 — no manual restarts needed |
| 💾 Session persistence | Saves internship, data path, and selected skills for quick workflows |

---

## Requirements

- **Node.js** 18+ (for development)
- **Windows / macOS / Linux** terminal with UTF-8 support

---

## Installation & Quick Start

```bash
# Clone / copy the folder
cd vtu-diary-tui

# Install dependencies
npm install

# Run in dev mode (with file watching)
npm run dev

# Or build the bundled exe for distribution
npm run build
# Produces: internyeet.exe (Windows standalone binary)
```

---

## Data file format

The diary entries JSON file must be an array like:

```json
[
  {
    "date": "2024-06-01",
    "description": "What I worked on today…",
    "learnings": "What I learned today…",
    "blockers": "Any challenges faced",
    "links": "Reference URLs or resources",
    "hours": 8,
    "mood_slider": 4
  },
  {
    "date": "2024-06-02",
    "description": "…",
    "learnings": "…",
    "blockers": "…",
    "links": "…",
    "hours": 9,
    "mood_slider": 5
  }
]
```

**Required fields:** `date`, `description`, `learnings`  
**Optional fields:** `blockers`, `links`, `hours`, `mood_slider`

---

## Keyboard shortcuts

| Key | Action |
|---|---|
| `↑` / `Ctrl+P` | Move up |
| `↓` / `Ctrl+N` | Move down |
| `Enter` | Confirm / select |
| `Space` | Toggle (skill select) |
| `Esc` | Go back / cancel |

### Main Menu
- `1` or `↓` + `Enter` → Submit Diary Entry
- `2` → Get Stats
- `3` → Configure
- `4` → Quit

### Diary Submission Flow
1. **Internship Select** — Pick which internship to log entries for
2. **Data Path** — Enter path to your `.json` diary file
3. **Skills Select** — Search & toggle skills (Space = toggle, Enter = confirm)
4. **Confirmation** — Review all details (`y` = proceed, `n` = back)
5. **Submit** — Batch upload with progress bar

### Stats Flow
1. **Internship Select** — Pick which internship to analyze
2. **Stats Screen** — View analytics, missing weekdays, export options (`t` = txt, `j` = json)

---

## Config & credential files

Files are stored in `~/.internyeet/`:

| File | Purpose |
|---|---|
| `credentials.json` | Email + password (persisted after first login) |
| `config.json` | API base URL |
| `session.json` | Last used internship, data path, selected skills (auto-updated) |

**Location:**
- Windows: `C:\Users\{username}\.internyeet\`
- macOS/Linux: `~/.internyeet/`

---

## Project layout

```
vtu-diary-tui/
├── src/
│   ├── index.tsx                  # Entry point
│   ├── App.tsx                    # Root component + screen routing
│   ├── api.ts                     # HTTP client (login, skills, internships, diary)
│   ├── config.ts                  # Credentials & config persistence
│   ├── types.ts                   # TypeScript interfaces
│   ├── components.tsx             # Shared UI components (Logo, Spinner, ProgressBar, etc.)
│   ├── ink-compat.tsx             # Ink wrapper for compatibility
│   ├── ink-augment.d.ts           # TypeScript types for Ink
│   └── screens/
│       ├── LoginScreen.tsx        # Email/password entry
│       ├── MainMenuScreen.tsx     # 4-item menu (Submit/Stats/Config/Quit)
│       ├── ConfigScreen.tsx       # Settings menu
│       ├── CredentialsScreen.tsx  # Edit credentials & API URL
│       ├── InternshipScreen.tsx   # Select internship
│       ├── DataPathScreen.tsx     # File path input & validation
│       ├── SkillsScreen.tsx       # Skill search & multi-select
│       ├── ConfirmScreen.tsx      # Pre-submission review
│       ├── SubmitScreen.tsx       # Batch upload with progress
│       └── StatsScreen.tsx        # Analytics & export
├── package.json
├── tsconfig.json
├── README.md
└── credentials.json               # (generated after first login)
```

---

## API Integration

The app connects to the VTU InternYet API at `https://vtuapi.internyet.in` (configurable).

### Key endpoints used:

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/auth/login` | User authentication |
| `GET /api/v1/student/internship-applys?page=1&status=6` | Fetch approved internships (paginated) |
| `GET /api/v1/skills` | Fetch available skills |
| `GET /api/v1/student/internship-diaries?internship_id={id}&page={n}` | Fetch diary entries (paginated, for stats) |
| `GET /api/v1/student/internship-diaries/show?internship_id={id}&date={date}` | Check if entry exists |
| `POST /api/v1/student/internship-diaries/store` | Create/update diary entry |

**Auth:** Cookie-based with `axios` + `tough-cookie`. Auto re-login on 401/419.

---

## Development

```bash
# Install dependencies
npm install

# Run type checker
npx tsc --noEmit

# Run dev server (with hot reload)
npm run dev

# Bundle to CJS
npm run bundle

# Build Windows exe
npm run build
```

---

## Build output

- `dist/bundle.cjs` — Bundled JavaScript (via esbuild)
- `internyeet.exe` — Standalone Windows binary (via pkg)

The exe includes Node.js 18 runtime and runs without any external dependencies.

---

## License

MIT

