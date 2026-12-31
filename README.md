# Trace

> Between the pages, see the marks of persistence.

**V1.2-rc.4**

A paper-textured, journal-style habit and plan tracker. Create habits, check in daily, review heatmaps and periodic reports to build and sustain routines. It is a pure front-end app: all data stays in your browser's local storage, with no server or account required.

## Features

### Projects & Tags
- **Independent projects**: each project owns its own habit list, heatmaps, reports and tags; switch the current project at any time from the sidebar (or the top bar on mobile)
- **All projects view**: aggregate completion heatmap and reports across every project
- **Free-form tags**: add custom text tags, rename them, change colors, and manage or delete them directly from the tag picker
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
- Full Simplified Chinese / English interface, switchable in Settings

### Habit Notes
- Attach a free-form note to a habit itself, shown on its detail page and included in global search

### Notes Wall
- Optional page (enable in Settings → Extras) for free-form sticky notes with daily reminder dots
- Link a note to a habit; its reminder appears when you open the linked habit
- Pick a note color; notes are included in the same JSON backup as everything else

### Quick Plan (optional)
- Optional timeline workspace (enable in Settings → Extras) for planning today's habits in order, block by block
- Drag habits from the dedicated sidebar (or tap to add from the mobile drawer) and they line up automatically from the start time you choose
- The start time defaults to the current time on first use each day and cannot be earlier than now
- 25 minutes per habit by default, with an automatic 5-minute rest between work items; long breaks can be dragged in and adjusted freely
- Temporary plans can be added without creating a habit, with editable text and duration
- Click a scheduled item to change its duration (and text for temporary plans); earlier and later items shift automatically
- Mark a habit done to strike it through and open its record card; overdue items show a warning mark
- Edit mode lets you reorder scheduled items (rest blocks and time labels hide while dragging)
- Export the day's plan as an `.ics` calendar file (habit and temporary blocks); plans apply to today only and clear automatically the next day

### Weekly Review
- Open **Review** from the sidebar (or the bottom navigation on mobile); the top bar shows the title on the left and sliding tabs on the right: History, Start review and Trends (Start review is shown by default)
- Built-in weekly templates (Standard, Procrastination & Execution, Time & Energy, Habit Consistency) with simple rating sliders, single choice and text questions
- Add your own templates with the plus card: name, icon, color, description and a custom question list
- While filling a template, this week’s data (Monday to now) is shown automatically — habits done, completion rate and days logged
- History supports keyword search, sorting (newest, oldest, score, completion) and shows quantitative scores and weekly stats without opening each record
- Trends is organized by week: review count, average score, habit completion rate and a week-by-week breakdown
- Saved reviews and custom templates are included in JSON backups

### Check-in Recording
- Enter values corresponding to plan goals (count or minutes)
- Multiple entries on the same day only update that day's value, **no accumulation**
- Supports backdating any day's record (click on a heatmap cell)
- Add notes to each record for detailed completion descriptions
- Quick +1 check-in with stamp animation feedback
- **Complete now**: fill today's record up to the goal in one tap — daily plans jump straight to the target, weekly plans only fill the remaining difference for the week; already-met plans show a notice, and no-goal habits hide the button

### Data Visualization
- **Per-plan heatmap**: GitHub‑style annual grid, color intensity reflects daily completion; click any cell to backdate
- **Weekly, monthly and yearly reports**:
  - Heatmap and bar chart
  - Completion rate, consecutive days, cumulative statistics
  - Note review (aggregates all record notes in the period)

### Data Backup
- **JSON export**: complete data backup for cross‑device migration
- **JSON import**: one‑click restore from a backup file
- **CSV export**: all detailed records (with UTF‑8 BOM so Excel opens them without garbled text) for further analysis in spreadsheet software

### Others
- Mobile‑first design (bottom tab navigation), desktop responsive (sidebar navigation)
- For no‑goal plans, check‑in marks completion; weekly plans are evaluated against the whole‑week cumulative value
- Streak statistics (daily plans counted by day, weekly plans by week)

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

- All data (projects, tags, habits, records, notes, reviews and custom review templates) is stored in browser localStorage under `trace-data-v2`; nothing is uploaded to any server
- Quick Plan is stored separately under `trace-rush-v1` and applies to the current day only; it is not included in JSON backups and clears automatically the next day. The Quick Plan on/off switch is part of the main data
- To move to another device or browser, export a JSON backup via "Settings → Export JSON Backup" and import it there
- Data from V1.1 and V1.2 release candidates shares the same `trace-data-v2` schema and loads directly; missing review fields are initialized automatically. JSON import also accepts V1.0 backups (migrated on import)
- Upgrading from V1.0: if legacy data (`trace-data-v1`) is detected on startup, the app offers to migrate it (all habits go to the default project; old labels are not carried over) or to exit the page. Legacy data is only removed after the migrated data has been saved successfully
- If local data cannot be parsed, the original payload is kept under `trace-data-v2-recovery` before starting with a clean database
- "Settings → Clear All Data" deletes all plans and records (double confirmation required; back up first)

## Project Structure

```
src/
├── App.tsx              # Application entry and routing (simple state-based routing)
├── main.tsx             # React root
├── store.tsx            # Global state (Context + useReducer + localStorage persistence)
├── storage.ts           # Data parsing / validation / import / export / V1 migration
├── rush.ts              # Quick Plan model, daily persistence and schedule engine
├── reviewTemplates.ts   # Built-in weekly review questionnaire templates
├── types.ts             # Core type definitions (Habit / DayRecord / Review / DB)
├── i18n.ts              # Simplified Chinese / English dictionaries
├── version.ts           # App version and release notes
├── components/          # Reusable components (heatmap, bar chart, sheets, rush picker, etc.)
├── pages/               # Pages (Today / Habits / Detail / Form / Report / Review / Notes / Quick Plan / Settings)
├── utils/               # Utilities (dates, stats, review snapshots/trends, list filtering, lookups, colors, CSV, ICS, notes)
└── styles/              # Global styles and design system
public/                  # Static assets (favicon, web manifest, local subsetted font)
```

## License

MIT
