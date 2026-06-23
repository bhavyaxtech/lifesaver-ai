# LifeSaver AI — Last-Minute Productivity Companion

> Built for **Vibe2Ship Hackathon** by Coding Ninjas

## 🚀 Problem Statement

Students, professionals, and entrepreneurs frequently miss deadlines, assignments, meetings, and important commitments. Existing productivity tools rely on passive reminders that are easy to ignore.

## 💡 Solution

**LifeSaver AI** is an AI-powered productivity companion that proactively helps users plan, prioritize, and complete tasks before deadlines are missed — going far beyond passive reminders.

## ✨ Features

- **🧠 AI-Powered Dashboard** — Live insights that analyze your tasks and tell you exactly what to tackle first
- **📋 Intelligent Task Manager** — Priority-based sorting (Urgent/High/Medium/Low) with real-time countdown timers
- **💬 AI Chat Assistant** — Powered by Claude (Anthropic); knows your tasks and gives personalized action plans
- **🔁 Habit Tracker** — 7-day visual streak tracking with completion progress
- **📅 Calendar View** — Monthly overview with task density indicators
- **⏱️ Focus Mode (Pomodoro)** — 25/45/60 min sessions with session counter

## 🛠 Tech Stack

- **Frontend**: React 18
- **AI**: Anthropic Claude API (claude-sonnet-4-6)
- **Styling**: Pure CSS with responsive design
- **Icons**: Tabler Icons

## 🏃 Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/lifesaver-ai
cd lifesaver-ai

# Install dependencies
npm install

# Add your API key
cp .env.example .env
# Edit .env and add your Anthropic API key

# Run locally
npm start
```

## 🌐 Deploy to Vercel

1. Push this repo to GitHub (make it **public**)
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Add environment variable: `REACT_APP_ANTHROPIC_API_KEY` = your key
4. Click Deploy

## 📁 Project Structure

```
src/
  App.js        — All components (Dashboard, Tasks, AI Chat, Habits, Calendar, Focus)
  App.css       — Full styles
  index.js      — Entry point
public/
  index.html    — HTML shell
```

## 🎯 How AI Improves Productivity

1. **Context-aware prioritization** — AI analyzes deadlines + priority to recommend what to work on right now
2. **Proactive warnings** — Detects overdue/near-due tasks and surfaces them prominently
3. **Conversational planning** — Ask the AI to break down tasks, reschedule, or create a plan
4. **Habit intelligence** — Streak tracking encourages consistent daily routines

---

Made with ❤️ for Vibe2Ship 2026
