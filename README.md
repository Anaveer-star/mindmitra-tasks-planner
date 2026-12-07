# 🌿 MindMitra – Guided Task Planner

![Status](https://img.shields.io/badge/Status-Standalone%20Module-2d6a4f?style=flat-square)
![Tech](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-1b4332?style=flat-square)
![Storage](https://img.shields.io/badge/Persistence-localStorage-40916c?style=flat-square)

A lightweight, standalone web module for **MindMitra (Well-Being AI Companion)**. It maps a user's overall assessment score (`1.0 – 10.0`) to a condition-based self-care plan and opens the corresponding task list and progress tracker in a **new browser tab**.

> **Disclaimer:** MindMitra supports emotional self-reflection and daily self-care habits. It does not diagnose clinical conditions or replace a counsellor or psychologist.

---

## ✨ How It Works

1. Open `index.html` and enter an **Overall Assessment Score (`1.0 – 10.0`)** using the input box, slider, or Quick Test presets (`2.5`, `5.5`, `8.5`).
2. Click **Apply Score**.
3. The summary panel updates with the matched plan rules, and **`tasks.html?score=<value>`** automatically opens in a **new browser tab** containing only that score's tasks, progress bar, and check-in tracker.

---

## 📊 Condition Score Bands

| Score Range | Condition | Login Frequency | Duration | Focus |
| :--- | :--- | :--- | :--- | :--- |
| `1.0 – 3.5` | 🔴 **Severe Condition** | Daily login required | 2 Months (`60 days`) | Gentle daily grounding, mood check-in & emotional support *(includes Tele-MANAS `14416` / Kiran `1800-599-0019` helpline note)* |
| `3.6 – 7.0` | 🟠 **Moderate Condition** | 3 times login per week | 2 Months (`24 sessions`) | Stress management, guided reflection & steady balance |
| `7.1 – 10.0` | 🟢 **Above 7 – 10 (Healthy)** | 3 times login per week | 1 Month (`12 sessions`) | Positive habit maintenance, gratitude & personal growth |

---

## 🚀 Key Features

- **Two-Page Flow (`index.html` → `tasks.html`):** Keeps score selection separate from task execution by opening a dedicated tab per applied score.
- **Single-Condition Isolation:** Only the task card matching the applied score is displayed in `tasks.html`; the other two bands stay hidden.
- **Same-Day Smart Reset:** Checkmarks are cleared only when a *different* condition band is applied on the same day. Previewing presets without applying, or re-applying within the same band, preserves existing checkmarks.
- **Check-Ins & Progress Bar:** Tracks completed tasks (`0 / 5`) and daily/weekly check-ins (`days` or `sessions`) with `localStorage` persistence and cross-tab sync via the `storage` event.
- **Pop-Up Fallback:** Includes an `Open Tasks in New Tab ↗` button in the summary box in case browser pop-ups are blocked.

---

## 📁 Project Structure

```text
MindMitra-Task-Planner/
├── index.html   # Assessment score input & condition summary page
├── tasks.html   # New-tab page displaying only the score-matched tasks
├── style.css    # Responsive UI styles for both pages
├── app.js       # Score mapping, task rendering, check-ins & localStorage sync
└── README.md    # Documentation
```

---

## 🛠️ Run Locally

### Option 1: VS Code Live Server
1. Clone or download this repository and open the folder in **VS Code**.
2. Right-click `index.html` → **Open with Live Server**.

### Option 2: Python HTTP Server
```bash
cd MindMitra-Task-Planner
python -m http.server 5500
```
Then open `http://localhost:5500` in your browser.

---

## 🔗 Linking to the MindMitra Major Project

You can link directly from the main **MindMitra** dashboard or assessment result page to this module:
- Open `index.html` for manual score entry, **or**
- Open `tasks.html?score=<assessmentScore>` directly in a new tab to jump straight into the user's matched task plan.
