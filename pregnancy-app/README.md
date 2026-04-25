# MamaCare — Pregnancy Companion App

## Prerequisites
- Node.js 18+
- npm 9+

## Setup & Run

### Backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:4000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

## First Time Setup
1. Open http://localhost:3000
2. Complete the onboarding (5 steps)
3. For AI ChatBot: get a free API key from console.anthropic.com and add it in Profile → Settings

## Features
- Kick Counter with session tracking
- Contraction Timer with urgency alerts
- BMI & Weight Tracker with charts
- Fetal Heart Rate Monitor
- Anti-Anemia Diet Plan (Indian foods)
- Antenatal Schedule with reminders
- Emergency Alert system
- AI ChatBot (requires Anthropic API key)
- ASHA Worker contact
- Document storage
- Language: English / Hindi
- QR Scanner for reports

## API Endpoints
- GET  /health
- POST /api/profile
- GET  /api/profile/:id
- PUT  /api/profile/:id
- POST /api/kick/:profileId
- GET  /api/kick/:profileId
- POST /api/contraction/:profileId
- POST /api/bmi/:profileId
- POST /api/fhr/:profileId
- GET  /api/fhr/:profileId
- POST /api/emergency/:profileId
- GET  /api/emergency/:profileId
- GET  /api/schedule/:profileId
- PATCH /api/schedule/:profileId/:id
- POST /api/diet/:profileId
- GET  /api/diet/:profileId/today/summary
- POST /api/chat/:profileId
- GET  /api/chat/:profileId
