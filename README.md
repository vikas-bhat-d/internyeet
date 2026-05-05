# VTU Diary TUI

A professional, interactive terminal UI for automating VTU InternYet internship diary submissions.

Built with **Go** + **[Bubble Tea](https://github.com/charmbracelet/bubbletea)** / **[Bubbles](https://github.com/charmbracelet/bubbles)** / **[Lipgloss](https://github.com/charmbracelet/lipgloss)**.

---

## Features

| Feature | Details |
|---|---|
| 🔐 Credentials | Saved to `credentials.json` once — edit or delete from inside the TUI |
| ⚙ Configurable API URL | Change the base URL at runtime without editing code |
| 🎓 Internship selector | Fetches your internships from the API after login |
| 🛠 Skill search & multi-select | Live search + space-bar toggle over all skills returned by the API |
| 📂 Data file picker | Provide any `.json` path in the TUI; file is validated immediately |
| ▶ Batch submission | Creates or updates diary entries with a real-time progress bar and per-entry logs |
| ♻ Session refresh | Auto re-logs in on 401/403/419 — no manual restarts needed |

---

## Requirements

- Go 1.21+
- Windows / macOS / Linux terminal with UTF-8 support

---

## Quick Start

```bash
# Clone / copy this folder, then:
cd vtu-diary-tui
go build -o vtu-diary-tui .
./vtu-diary-tui          # or .\vtu-diary-tui.exe on Windows
```

---

## Data file format

The diary entries JSON file must be an array like:

```json
[
  {
    "date": "2024-06-01",
    "description": "What I worked on today…",
    "learnings": "What I learned today…"
  },
  {
    "date": "2024-06-02",
    "description": "…",
    "learnings": "…"
  }
]
```

---

## Keyboard shortcuts (global)

| Key | Action |
|---|---|
| `↑` / `k` | Move up |
| `↓` / `j` | Move down |
| `Enter` | Confirm / select |
| `Space` | Toggle (skill select screen) |
| `Esc` | Go back / cancel |
| `Ctrl+C` | Quit immediately |

---

## Config & credential files

Both files are stored **next to the compiled binary**:

| File | Purpose |
|---|---|
| `credentials.json` | Email + password (mode 0600) |
| `config.json` | API base URL |

---

## Updating the skills endpoint

When the site comes back online, open `internal/api/client.go` and update the URL in `FetchSkills()`:

```go
url := c.baseURL + "/api/v1/skills"   // ← change this path
```

---

## Project layout

```
vtu-diary-tui/
├── main.go
├── internal/
│   ├── api/
│   │   └── client.go       # HTTP client (login, skills, internships, diary store)
│   ├── config/
│   │   └── config.go       # credentials & config persistence
│   ├── models/
│   │   └── models.go       # shared data types
│   └── ui/
│       ├── app.go          # root Bubble Tea model + wiring
│       ├── components.go   # login, config, data-path, internship-select
│       ├── menu.go         # main menu + submit/progress screen
│       ├── screens.go      # screen enum
│       ├── skills.go       # skills search & multi-select
│       └── styles.go       # lipgloss styles + helpers
└── go.mod
```
