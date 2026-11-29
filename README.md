# Trace

> Between the pages, see the marks of persistence.

A paper-textured journal-style habit and plan tracking app: create habits, daily check-ins, heatmap review, periodic analytics reports, to help build and sustain habits. Pure front-end application, data is stored only in the browser's local storage, no server or account required.

## Features

### Projects & Tags
- **Independent projects**: each project owns its own habit list, heatmaps, reports and tags; switch the current project at any time from the sidebar (or the top bar on mobile)
- **All projects view**: aggregate completion heatmap and reports across every project
- **Free-form tags**: add custom text tags, rename them, change colors, and manage or delete them right while picking tags for a habit
- One habit belongs to exactly one project

### Plan Management
- **Two frequencies**: Daily / Weekly
- **Three goal types**:
  - Count-based (e.g., read 1 time per day)
  - Duration-based (e.g., run 2 hours per week)
  - No goal (simple check-in recording)
- Each plan can be customized with name, emoji icon, tags, a habit note and theme color; real-time card style preview during creation

### Search & Organization
- **Global search**: search habit names, tags, notes and project names across all projects
- **Sorting**: by default order, name, streak, 30-day completion, target value or creation date
- **Filtering**: by tag, frequency and goal type in the Today and Habit list views

### Internationalization
- Full Chinese / English interface, switchable in Settings

### Habit Notes
- Attach a free-form note to a habit itself, shown on its detail page and included in global search

### Notes Wall
- Optional page (enable in Settings) for free-form sticky notes with daily reminder red dots
- Link a note to a habit; its reminder appears when you open the linked habit
- Pick a note color; notes are included in the same JSON backup as everything else

### Quick Plan (optional)
- Optional timeline workspace (enable in Settings) for laying out today’s habits in order, like building blocks
- Drag habits from the dedicated sidebar (or tap to add from the mobile drawer) and they line up automatically from the start time you choose
- The start time defaults to the current time on first use each day and cannot be earlier than now
- 25 minutes per habit by default, with an automatic 5-minute rest between work items; long breaks can be dragged in and adjusted freely
- Temporary plans can be added without creating a habit, with editable text and duration
- Click a scheduled item to change its duration (and text for temporary plans); earlier and later items shift automatically
- Mark a habit done to strike it through and open its record card; overdue items show a warning mark
- Edit mode reorders scheduled items (rest blocks and the timeline hide while dragging)
- Export the day’s plan as an `.ics` calendar file (habits and temporary plans); plans are kept for today only and clear automatically the next day

### Check-in Recording
- Enter values corresponding to plan goals (count or minutes)
- Multiple entries on the same day only update that day's value, **no accumulation**
- Supports backdating any day's record (click on a heatmap cell)
- Add notes to each record for detailed completion descriptions
- Quick +1 check-in with stamp animation feedback

### Data Visualization
- **Per-plan heatmap**: GitHub‑style annual grid, color intensity reflects daily completion; click any cell to backdate
- **Weekly / Monthly / Yearly three‑dimension reports**:
  - Heatmap and bar chart
  - Completion rate, consecutive days, cumulative statistics
  - Note review (aggregates all record notes in the period)

### Data Backup
- **JSON export**: complete data backup for cross‑device migration
- **JSON import**: one‑click restore from backup file
- **CSV export**: all detailed records (with UTF‑8 BOM, Excel opens without garbled text) for further analysis in spreadsheet software

### Others
- Mobile‑first design (bottom tab navigation), desktop responsive (sidebar navigation)
- For no‑goal plans, check‑in marks completion; weekly plans are evaluated against the whole‑week cumulative value
- Consecutive days statistics (daily plans by day, weekly plans by week)

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| Build tool | Vite 5 |
| Date handling | dayjs |
| Persistence | localStorage |
| Visualization | Hand‑drawn SVG (heatmap / bar chart, zero chart library dependencies) |
| Styling | CSS Modules + global design tokens |

## Quick Start

```bash
# Clone the repository
git clone https://github.com/<your-username>/trace.git
cd trace

# Install dependencies
npm install

# Start the development server
npm run dev

# Production build (output to dist/)
npm run build

# Preview the production build locally
npm run preview
```

## Deployment

The build output is pure static files; deploy the `dist/` directory to any static hosting:

```bash
npm run build
```

- **Nginx / Apache**: copy the contents of `dist/` to the site root
- **Vercel / Netlify**: build command `npm run build`, output directory `dist`
- **GitHub Pages**: can use tools like [gh-pages](https://www.npmjs.com/package/gh-pages) to push `dist/` (`vite.config.ts` already has `base: './'` configured for sub‑path deployment)

## Data Notes

- All data (projects + tags + habits + records + notes) is stored in browser localStorage (key: `trace-data-v2`), never uploaded to any server
- The Quick Plan is stored separately (key: `trace-rush-v1`) and only for the current day; it is not included in the JSON backup and clears automatically the next day. The Quick Plan on/off switch is part of the main data
- When switching devices or browsers, export a JSON backup via "Settings → Export JSON Backup" and import it in the new environment
- Upgrading from V1.0: if legacy data (`trace-data-v1`) is detected on startup, the app asks whether to migrate it (all habits go to the default project, old labels are not carried over) or exit the page
- Upgrading from 1.1.0-rc.1: built-in default tags are removed automatically, while tags you created yourself are kept
- Upgrading from 1.1.0-rc.3: no data changes; this release only contains refactors and display fixes
- Upgrading from 1.1.0-rc.4: no data changes; Quick Plan is off by default and can be enabled in Settings
- Upgrading from 1.1.0-rc.5: no data changes; Quick Plan gains a current-time default start, larger habit tiles and temporary plans
- "Settings → Clear All Data" deletes all plans and records (requires double confirmation; backup is recommended)

## Project Structure

```
src/
├── App.tsx              # Application entry and routing (simple state-based routing)
├── main.tsx             # React root
├── store.tsx            # Global state (Context + useReducer + localStorage persistence)
├── storage.ts           # Data parsing / validation / import / export / V1 migration
├── rush.ts              # Quick Plan model, daily persistence and schedule engine
├── types.ts             # Core type definitions (Habit / DayRecord / DB)
├── i18n.ts              # Chinese / English dictionaries
├── version.ts           # App version and release notes
├── components/          # Reusable components (heatmap, bar chart, sheets, rush picker, etc.)
├── pages/               # Pages (Today / Habits / Detail / Form / Report / Notes / Quick Plan / Settings)
├── utils/               # Utilities (dates, stats, list filtering, lookups, colors, CSV, ICS, notes)
└── styles/              # Global styles and design system
public/                  # Static assets (favicon, web manifest)
```

## License

MIT
