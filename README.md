# IRONLOG — Gym Tracker (Frontend-only)

A B.Tech mini-project: a gym/workout tracker built with plain HTML, CSS and JavaScript. No backend or database server is required — all data (accounts, workouts, plans) is stored in the browser via `localStorage`.

## Features
- **Sign up / Log in** — per-browser accounts stored in `localStorage`, session-based.
- **Workout logging** — record exercise, sets, reps, and weight; full history table with delete.
- **Workout plans** — 4 built-in templates (Push/Pull/Legs, Full Body, Bro Split, Beginner) that can be set as your active plan.
- **BMI calculator** — enter height/weight, get BMI value + category, saved to your profile.
- **Progress charts** — session frequency (last 14 days) and per-exercise weight progression, rendered with Chart.js.
- **Dashboard** — weekly streak ring, total workouts, active plan, recent sessions.

## How to run
No build step or server needed.
1. Unzip the project folder.
2. Open `index.html` directly in any modern browser (Chrome/Edge/Firefox).
3. Sign up for an account, then you'll land on the dashboard.

> Optional: for the cleanest experience (avoids any browser file:// restrictions), serve it locally:
> ```
> cd gym-tracker
> python -m http.server 8000
> ```
> then visit `http://localhost:8000`.

## File structure
```
gym-tracker/
├── index.html        # Login / signup page
├── dashboard.html     # Main app (overview, log, plans, BMI, progress)
├── css/
│   └── style.css      # All styling (dark theme, design tokens as CSS vars)
└── js/
    ├── store.js        # localStorage data layer + plan template data
    └── app.js           # Dashboard UI logic, charts, BMI calc
```

## Notes for your project report
- **Data persistence:** Since this is frontend-only, `localStorage` simulates a database. Each user's workouts/plan are namespaced by email (`gt_workouts_<email>`), so multiple accounts on the same machine don't collide. Passwords are stored in plain text in `localStorage` — fine for a demo, but call this out as a limitation in your report (a real deployment would hash passwords server-side).
- **Charts:** Chart.js is loaded from CDN (`cdn.jsdelivr.net`) — you'll need internet access once when the page first loads, or download the library locally if your demo environment is offline.
- **Possible extensions** if you want to go further for evaluation: export workout history to CSV, dark/light theme toggle, rest-timer between sets, exercise library with images/instructions, or migrating the data layer to a real backend (Node/Express + MongoDB) later.
