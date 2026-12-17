# DemogAlx

**Real-time age and gender analytics from a webcam.**

DemogAlx is an end-to-end computer vision project that turns a live camera feed into a clean analytics dashboard. A TensorFlow model estimates the age and gender of detected faces, the results are stored in SQLite, and a React dashboard visualises the data with live charts and downloadable PDF reports.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![MUI](https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white)](https://mui.com/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2-FF6F00?logo=tensorflow&logoColor=white)](https://www.tensorflow.org/)
[![Flask](https://img.shields.io/badge/Flask-3-000000?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F2F2F)](DemogAlx/LICENSE.md)

![DemogAlx dashboard](docs/dashboard.png)

![DemogAlx login page](docs/login.png)

---

## Overview

DemogAlx was built as a practical demo of an on-premise audience analytics pipeline. Everything runs locally — no cloud services, external accounts, or remote storage are required.

- The **detector** opens the webcam, finds faces with OpenCV, and classifies them with a Keras model.
- The **API** stores detections in SQLite, authenticates users with signed session cookies, and aggregates detections into age brackets and gender totals.
- The **dashboard** polls the API with backoff-friendly chained timers, renders KPIs and charts, and exports a one-page PDF report generated on demand in the browser.

Typical use cases include retail footfall demos, event analytics, and computer-vision coursework.

## Features

- **Live dashboard** — total visits, men / women split, and report count with automatic refresh every 5 seconds (paused in hidden tabs, with a stale-data banner if a later poll fails).
- **Age-group distribution** — grouped bar chart across `0-10` through `61+` brackets.
- **Gender split** — donut chart with counts, percentages, and a total.
- **One-page PDF reports** — a concise A4 report built natively with `@react-pdf/renderer` (vector text and bars, no screenshots), loaded only when you click **Download report**. It includes men-to-women ratios overall and per age bracket, age-group shares, and key takeaways.
- **Stable predictions** — per-face tracking with majority-vote gender smoothing, median age smoothing, and a throttled write policy (at most one record per 10 seconds).
- **Resilient UI** — skeleton loading states, offline/error state with retry, empty state before the first detection, error boundary, and a 404 page.
- **Colourful responsive design** — mesh-gradient surfaces, vivid hero banner, tinted KPI cards, Inter for UI text, Source Serif 4 headings, and a purple `#5428D8` primary accent.
- **Real authentication** — session-based sign-in backed by a `users` table with hashed passwords, protected API endpoints, route guards, and rate-limited login.
- **Offline-friendly icons** — Tabler icons are bundled with the app through `@iconify/react/offline`, so no runtime icon API requests are made.

## How it works

```
 Webcam (OpenCV)
      │
      ▼
 Haar cascade face detection
      │
      ▼
 128 × 128 grayscale crop (float32)
      │
      ▼
 TensorFlow / Keras model
 (gender classification + age regression)
      │
      ▼
 Per-face tracking + smoothing  ──►  SQLite (predictions.db)
                                         │
                                         ▼
                              Flask REST API (:5000)
                              session auth + rate limiting
                                         │
                                         ▼
                          React dashboard (:3030, Vite proxy)
                                         │
                                         ▼
                           On-demand one-page PDF report
```

Gender is mapped as `0 → Male`, `1 → Female`. Age is clamped to `0–120`, stored as an integer, and grouped into brackets by the API. The detector writes at most one prediction every 10 seconds per running session to keep the dataset meaningful.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 4, Material UI 5, ApexCharts |
| Reporting | `@react-pdf/renderer`, `file-saver` (loaded dynamically on demand) |
| HTTP client | Axios (`withCredentials`, timeout, 401 handling) |
| Backend | Python 3.11, Flask 3, Flask-CORS, Flask-Limiter |
| Machine learning | TensorFlow / Keras, NumPy |
| Vision | OpenCV (Haar cascade, video capture) |
| Storage | SQLite (WAL mode) |

## Project structure

```
project/
├── setup_project.py                # One-command environment setup
├── run_project.txt                 # Quick run reference
├── age_gender_detection_model.h5   # Trained Keras model (~58 MB)
├── age_gen_detect/                 # Python backend
│   ├── backapi.py                  # Flask API on port 5000
│   ├── db.py                       # Shared SQLite helpers and migrations
│   ├── seed_users.py               # Creates/updates the admin password hash
│   ├── p1.py                       # Webcam detection loop
│   ├── requirements.txt            # Pinned Python dependencies
│   └── predictions.db              # Auto-created at runtime (git-ignored)
├── DemogAlx/                       # React frontend
│   ├── index.html
│   ├── vite.config.js              # Dev server on port 3030 + /api proxy
│   ├── .env.example                # VITE_API_URL example
│   └── src/
│       ├── apiService.js           # Axios instance + API helpers
│       ├── auth/                   # AuthProvider, guards, useAuth
│       ├── routes/                 # Route table, lazy pages, guards
│       ├── hooks/                  # usePolling, useResponsive, scroll-to-top
│       ├── sections/overview/      # Dashboard page, KPI cards, charts, PDF
│       ├── sections/login/         # Sign-in screen
│       ├── layouts/dashboard/      # Top navigation, header, content shell
│       ├── components/             # Logo, icons, charts, error boundary, loader
│       └── theme/                  # Palette, typography, overrides
└── docs/
    ├── dashboard.png               # README dashboard screenshot
    └── login.png                   # README login screenshot
```

## Getting started

### Prerequisites

- **Python 3.11** (TensorFlow supports 3.9–3.12; 3.13+ is not supported)
- **Node.js 18+** with npm
- A working **webcam**
- Windows, macOS, or Linux

### Automated setup (recommended)

From the repository root:

```bash
python setup_project.py
```

The script verifies Python and the model file, creates a `.venv` virtual environment, installs the pinned Python packages with `python -m pip`, seeds the default admin account, and installs frontend packages with `npm ci` when a lockfile exists. The first run can take several minutes because TensorFlow is a large download.

### Manual setup

```bash
python -m venv .venv
```

Activate the environment:

```bash
# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate
```

Install the backend and frontend dependencies, then seed the admin account:

```bash
pip install -r age_gen_detect/requirements.txt
python age_gen_detect/seed_users.py
cd DemogAlx
npm ci
```

## Running the app

Use three terminals.

**Terminal 1 — backend API**

```bash
# Activate the virtual environment first
cd age_gen_detect
python backapi.py
```

The API listens on `http://127.0.0.1:5000`.

**Terminal 2 — webcam detection**

```bash
cd age_gen_detect
python p1.py
```

A camera window opens with bounding boxes and predicted labels. Press `Q` to stop.

**Terminal 3 — dashboard**

```bash
cd DemogAlx
npm run dev
```

Open **http://localhost:3030**.

> The database defaults to `age_gen_detect/predictions.db` regardless of your current working directory. Set `DEMOGALX_DB_PATH` to use another location; make sure the backend and detector share the same path. Vite proxies `/api` to `http://127.0.0.1:5000` during development.

### Demo login

`seed_users.py` creates the following account by default:

```
Email:    admin@demogalx.local
Password: DemogAlx#2026
```

To seed different credentials, set `DEMOGALX_ADMIN_EMAIL`, `DEMOGALX_ADMIN_PASSWORD`, and optionally `DEMOGALX_ADMIN_NAME` before running `python age_gen_detect/seed_users.py`. Re-running the script updates the existing account's name and password hash.

## API reference

All responses are JSON. Errors use the shape `{ "error": "..." }`.

### `POST /api/auth/login`

Accepts `{ "email": "...", "password": "..." }`. Emails are trimmed and lowercased. On success, sets an `HttpOnly`, `SameSite=Lax` session cookie and returns `{ "user": { "id", "email", "displayName" } }`. Invalid credentials return `401` with the single generic message `Invalid email or password`. Limited to 5 requests per minute per IP; exceeding it returns `429`.

### `POST /api/auth/logout`

Clears the session cookie and returns `{ "message": "Logged out" }`.

### `GET /api/auth/me`

Returns the signed-in user, or `401` when there is no valid session. Used by the frontend to restore auth state on load.

### `GET /api/predictions/aggregated` (authenticated)

Returns detection counts grouped by gender and age bracket. Requires a valid session cookie.

```json
{
  "Male": {
    "11-20": 24,
    "21-30": 51,
    "31-40": 18
  },
  "Female": {
    "0-10": 3,
    "11-20": 19,
    "21-30": 34
  }
}
```

- Optional filters: `from` and `to` (ISO 8601 date `YYYY-MM-DD` or date-time). A date-only `to` includes the whole day. Invalid or reversed ranges return `400`.
- Empty database → `{}`.
- Age buckets: `0-10`, `11-20`, `21-30`, `31-40`, `41-50`, `51-60`, `61+`. Negative or out-of-range ages fall into `0-10`; ages 61+ fall into `61+`.

## Configuration

| Setting | Location | Default |
| --- | --- | --- |
| Backend port / host | `DEMOGALX_PORT`, `DEMOGALX_HOST` | `5000`, `127.0.0.1` |
| Flask debug mode | `FLASK_DEBUG` | off |
| Session secret key | `DEMOGALX_SECRET_KEY` | ephemeral per process (set in production) |
| Secure cookie flag | `DEMOGALX_COOKIE_SECURE` | off (enable behind HTTPS) |
| Allowed CORS origins | `DEMOGALX_CORS_ORIGINS` (comma-separated) | `http://localhost:3030,http://127.0.0.1:3030` |
| Login rate-limit storage | `DEMOGALX_RATELIMIT_STORAGE_URI` | `memory://` |
| Database path | `DEMOGALX_DB_PATH` | `age_gen_detect/predictions.db` |
| Camera index | `DEMOGALX_CAMERA_INDEX` | `0` |
| Camera backend | `DEMOGALX_CAMERA_BACKEND` (`dshow`, `msmf`, `v4l2`, `any`) | `dshow` then `any` on Windows; `any` elsewhere |
| Model path (detector) | `DEMOGALX_MODEL_PATH` | `../age_gender_detection_model.h5` |
| Admin seed credentials | `DEMOGALX_ADMIN_EMAIL`, `DEMOGALX_ADMIN_PASSWORD`, `DEMOGALX_ADMIN_NAME` | demo account above |
| Frontend API base | `VITE_API_URL` in `DemogAlx/.env` | `/api` |
| Dev API proxy target | `VITE_API_PROXY_TARGET` | `http://127.0.0.1:5000` |
| Dashboard port | `DemogAlx/vite.config.js` | `3030` |
| Dashboard refresh | `DemogAlx/src/sections/overview/view/app-view.jsx` | 5 seconds |
| Detection write interval | `age_gen_detect/p1.py` | 10 seconds |
| Smoothing window | `age_gen_detect/p1.py` | 100 predictions per face track |

## Notes and limitations

- Age and gender predictions are **estimates** and can be inaccurate under poor lighting, occlusion, or unusual camera angles. This project is not suitable for identity verification or medical use.
- The Haar cascade and model are optimised for a single frontal face; group scenes may be noisy. Each tracked face keeps its own smoothing buffers, which reset when the face leaves the frame.
- Detection data stays on the machine in `age_gen_detect/predictions.db`. Delete that file to reset the dashboard statistics.
- The default demo credentials are for local use only. Set `DEMOGALX_SECRET_KEY`, change the seeded password, use a persistent rate-limit storage URI, and enable `DEMOGALX_COOKIE_SECURE` when deploying behind HTTPS.
- The model file is stored directly in the repository. If you fork the project and retrain, consider [Git LFS](https://git-lfs.github.com/) for model artefacts.

## Quality checks

```bash
cd DemogAlx
npm run lint
npm run build
```

The dashboard also handles backend outages gracefully with a stale-data banner and retry actions, and redirects to the sign-in screen when the session expires.

## Acknowledgements

- Dashboard scaffolding based on [Minimal UI](https://minimals.cc/) (MIT).
- Typography: [Inter](https://fonts.google.com/specimen/Inter) and [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4) via Google Fonts.
- Icons by [Tabler Icons](https://tabler.io/icons) via Iconify.
- Charts by [ApexCharts](https://apexcharts.com/), UI by [MUI](https://mui.com/), reports by [React-PDF](https://react-pdf.org/).

## License

Released under the MIT License. See [DemogAlx/LICENSE.md](DemogAlx/LICENSE.md) for details.
