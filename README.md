# DemogAlx

A real-time **Age & Gender Detection** system with a **React Dashboard**. It uses your webcam to detect faces, predicts age and gender using a TensorFlow model, stores the data in a SQLite database, and displays live analytics on a modern web dashboard.

---

## Project Structure

```
project/
│
├── setup_project.py                ← RUN THIS FIRST (sets up everything)
├── age_gender_detection_model.h5   ← TensorFlow model file (DO NOT DELETE)
│
├── age_gen_detect/                 ← Python backend
│   ├── backapi.py                  ← Flask API server (serves data to the dashboard)
│   ├── p1.py                       ← Webcam face detection script (detects age & gender)
│   └── predictions.db              ← SQLite database (auto-created, stores detections)
│
└── DemogAlx/                       ← React frontend (dashboard)
    ├── src/                        ← Source code
    ├── package.json                ← Node.js dependencies
    └── vite.config.js              ← Vite dev server config
```

---

## ⚙️ First Time Setup (Do this ONCE)

### Step 1: Install Python 3.11

> ⚠️ **You MUST install Python 3.11** (NOT the latest version). TensorFlow does not work with Python 3.13+

**Download from here:**
👉 https://www.python.org/downloads/release/python-3119/

Scroll down and download **"Windows installer (64-bit)"**.

During installation:
✅ **CHECK the box "Add Python to PATH"** (at the bottom of the installer)

Then click **"Install Now"**.

---

### Step 2: Install Node.js

**Download from here:**
👉 https://nodejs.org/

Click the **LTS** button, run the installer, click Next on everything.

---

### Step 3: Run the Setup Script

Open **Command Prompt** (search "cmd" in the Start Menu), then type:

```
cd C:\path\to\project
python setup_project.py
```

Replace `C:\path\to\` with wherever you put the project folder.

This will automatically:
- Create a Python virtual environment
- Install all Python packages (Flask, TensorFlow, OpenCV, etc.)
- Install all frontend packages

**This takes a few minutes the first time** (TensorFlow is ~500 MB).

---

## ▶️ How to Run the Project

You will need **3 Command Prompt windows** open to run the full system (backend API, frontend dashboard, and webcam detection).

### Terminal 1: Start the Backend API

```
cd C:\path\to\project
.venv311\Scripts\activate
cd age_gen_detect
python backapi.py
```

You should see: `Running on http://127.0.0.1:5000`
**Keep this window open!**

---

### Terminal 2: Start the Webcam Detection

```
cd C:\path\to\project
.venv311\Scripts\activate
cd age_gen_detect
python p1.py
```

Press **Q** on the camera window to stop.

---

### Terminal 3: Start the React Dashboard

```
cd C:\path\to\project\DemogAlx
npm run dev
```

You should see: `Local: http://localhost:3030/`
**Open http://localhost:3030/ in your browser!**

---

## ⏹️ How to Stop

1. **Webcam:** Press `Q` on the camera window
2. **Backend/Frontend:** Press `Ctrl + C` in each terminal window

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| `python is not recognized` | You didn't check "Add Python to PATH" during installation. Reinstall Python and check that box. |
| `npm is not recognized` | Restart your computer after installing Node.js. |
| TensorFlow won't install | You installed the wrong Python version. Must be **Python 3.11**. |
| Dashboard shows "Loading..." | Make sure the backend (Terminal 1) is running first. |
| Webcam doesn't open | Close any other app using the webcam (Zoom, Teams, etc.) |

---

## 📌 Important Notes

- The **model file** (`age_gender_detection_model.h5`) must stay in the root folder. Do NOT move or delete it.
- The database file (`predictions.db`) is auto-created. If you delete it, it will be recreated (but previous data is lost).
- The dashboard auto-refreshes every 5 seconds to show the latest data.
