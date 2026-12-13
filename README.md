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

---

## Overview

DemogAlx was built as a practical demo of an on-premise audience analytics pipeline. Everything runs locally — no cloud services, accounts, or external storage are required.

- The **detector** opens the webcam, finds faces with OpenCV, and classifies them with a Keras model.
- The **API** aggregates detections into age brackets and gender totals.
- The **dashboard** polls the API, renders KPIs and charts, and exports a branded PDF report.

Typical use cases include retail footfall demos, event analytics, and computer-vision coursework.

## Features

- **Live dashboard** — total visits, men / women split, and report count with automatic refresh every 5 seconds.
- **Age-group distribution** — grouped bar chart across `0-10` through `61+` brackets.
- **Gender split** — donut chart with counts, percentages, and a total.
- **PDF reports** — charts are captured in the browser and composed into an A4 report with `@react-pdf/renderer`.
- **Stable predictions** — majority-vote smoothing over recent frames and a throttled write policy (one record per 10 seconds).
- **Resilient UI** — skeleton loading states, a clear offline/error state, and an empty state before the first detection.
- **Responsive design** — editorial serif headings, Inter for UI text, white surfaces, hairline borders, pastel accents, and a purple `#5428D8` primary action colour.
- **Demo authentication** — sample accounts are defined in the login view.

## How it works

```
 Webcam (OpenCV)
      │
      ▼
 Haar cascade face detection
      │
      ▼
 128 × 128 grayscale crop
      │
      ▼
 TensorFlow / Keras model
 (gender classification + age regression)
      │
      ▼
 Majority-vote smoothing  ──►  SQLite (predictions.db)
                                    │
                                    ▼
                         Flask REST API (:5000)
                                    │
                                    ▼
                     React dashboard (:3030)
                                    │
                                    ▼
                           PDF report download
```

Gender is mapped as `0 → Male`, `1 → Female`. Age is stored as an integer and grouped into brackets by the API. The detector writes at most one prediction every 10 seconds to keep the dataset meaningful.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 4, Material UI 5, ApexCharts |
| Reporting | `@react-pdf/renderer`, `html-to-image` |
| HTTP client | Axios |
| Backend | Python 3.11, Flask 3, Flask-CORS |
| Machine learning | TensorFlow / Keras, NumPy |
| Vision | OpenCV (Haar cascade, video capture) |
| Storage | SQLite |

## Project structure

```
project/
├── setup_project.py                # One-command environment setup
├── run_project.txt                 # Quick run reference
├── age_gender_detection_model.h5   # Trained Keras model (~58 MB)
├── age_gen_detect/                 # Python backend
│   ├── backapi.py                  # Flask API on port 5000
│   ├── p1.py                       # Webcam detection loop
│   ├── requirements.txt            # Pinned Python dependencies
│   └── predictions.db              # Auto-created at runtime (git-ignored)
├── DemogAlx/                       # React frontend
│   ├── index.html
│   ├── vite.config.js              # Dev server on port 3030
│   └── src/
│       ├── apiService.js           # API client
│       ├── sections/overview/      # Dashboard page, KPI cards, charts, PDF
│       ├── sections/login/         # Sign-in screen
│       ├── layouts/dashboard/      # Top navigation, header, content shell
│       ├── components/             # Logo, icons, charts
│       └── theme/                  # Palette, typography, overrides
└── docs/
    └── dashboard.png               # README screenshot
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

The script creates a `.venv311` virtual environment, installs the Python packages (Flask, TensorFlow, OpenCV, NumPy), installs the frontend packages, and prints the run instructions. The first run can take several minutes because TensorFlow is a large download.

### Manual setup

```bash
python -m venv .venv311
```

Activate the environment:

```bash
# Windows
.venv311\Scripts\activate

# macOS / Linux
source .venv311/bin/activate
```

Install the backend and frontend dependencies:

```bash
pip install -r age_gen_detect/requirements.txt
cd DemogAlx
npm install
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

> The database is created in the working directory of the backend process. Always run `backapi.py` and `p1.py` from inside `age_gen_detect/` so both use the same `predictions.db`.

### Demo login

The sign-in screen accepts the sample accounts defined in `DemogAlx/src/sections/login/login-view.jsx`, for example:

```
Email:    admin@example.com
Password: admin
```

## API reference

### `GET /api/predictions/aggregated`

Returns detection counts grouped by gender and age bracket.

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

- Empty database → `{}`.
- CORS is enabled so the Vite dev server can call the API directly.
- Age buckets: `0-10`, `11-20`, `21-30`, `31-40`, `41-50`, `51-60`, `61+`.

## Configuration

| Setting | Location | Default |
| --- | --- | --- |
| API port | `age_gen_detect/backapi.py` | `5000` |
| Dashboard port | `DemogAlx/vite.config.js` | `3030` |
| API URL | `DemogAlx/src/apiService.js` | `http://127.0.0.1:5000/api/predictions/aggregated` |
| Dashboard refresh | `DemogAlx/src/sections/overview/view/app-view.jsx` | 5 seconds |
| Detection write interval | `age_gen_detect/p1.py` | 10 seconds |
| Smoothing window | `age_gen_detect/p1.py` | 100 predictions |

## Notes and limitations

- Age and gender predictions are **estimates** and can be inaccurate under poor lighting, occlusion, or unusual camera angles. This project is not suitable for identity verification or medical use.
- The Haar cascade and model are optimised for a single frontal face; group scenes may be noisy.
- Detection data stays on the machine in `age_gen_detect/predictions.db`. Delete that file to reset the dashboard statistics.
- The smoothing buffers are shared across faces in a frame, which is intentional for this demo but should be per-track in a production system.
- The model file is stored directly in the repository. If you fork the project and retrain, consider [Git LFS](https://git-lfs.github.com/) for model artefacts.
- PDF chart capture may log a non-fatal Google Fonts CORS warning in the browser console when `html-to-image` serialises the page.

## Quality checks

```bash
cd DemogAlx
npm run lint
npm run build
```

The dashboard also handles backend outages gracefully with a retry action.

## Acknowledgements

- Dashboard scaffolding based on [Minimal UI](https://minimals.cc/) (MIT).
- Typography: [Inter](https://fonts.google.com/specimen/Inter) and [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4) via Google Fonts.
- Charts by [ApexCharts](https://apexcharts.com/), UI by [MUI](https://mui.com/), reports by [React-PDF](https://react-pdf.org/).

## License

Released under the MIT License. See [DemogAlx/LICENSE.md](DemogAlx/LICENSE.md) for details.
