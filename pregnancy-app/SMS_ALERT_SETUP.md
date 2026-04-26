# 📱 SMS Alert System — Setup Guide

## How It Works

When the **Emergency Alert** button is pressed, the backend:
1. Loads the patient's ASHA worker phone (from profile) + all emergency contacts
2. Formats a structured SMS message with patient name, blood group, due date, and GPS location
3. Sends SMS instantly via Twilio to all recipients simultaneously
4. Returns delivery status per recipient
5. Logs the alert (viewable in the UI)

---

## Quick Start (Free Twilio Trial)

### Step 1 — Create a free Twilio account
Go to: https://www.twilio.com/try-twilio  
You get **$15 free credit** — enough for ~1,000 SMS messages.

### Step 2 — Get your credentials
From the [Twilio Console](https://console.twilio.com):
- Copy **Account SID**
- Copy **Auth Token**
- Get a **Twilio phone number** (free with trial)

### Step 3 — Configure the backend
Edit `pregnancy-app/backend/.env`:

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1XXXXXXXXXX
```

### Step 4 — Restart the backend
```bash
cd pregnancy-app/backend
npm run dev
```

---

## Dev Mode (No Twilio Needed)

If Twilio is **not configured**, the system runs in **Dev Mode**:
- Alerts are logged to the console
- The UI shows "Dev mode" badge
- No real SMS is sent
- Everything else works normally

---

## Alert Types

| Type | Trigger | Message |
|------|---------|---------|
| 🚨 Emergency | Manual button press | "Immediate assistance required" |
| ⚠️ Risk | High-risk health data | "High-risk health data detected" |
| 📅 Reminder | Missed checkup | "Scheduled checkup reminder" |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sms-alert/send` | Send alert to all contacts for a profile |
| POST | `/api/sms-alert/send-custom` | Send to a specific phone number |
| GET | `/api/sms-alert/logs/:profileId` | Get alert history |
| GET | `/api/sms-alert/status` | Check if Twilio is configured |

### POST `/api/sms-alert/send` body:
```json
{
  "profileId": "MCH-2025-XXXX",
  "alertType": "emergency",
  "latitude": 13.0827,
  "longitude": 80.2707,
  "extraInfo": "Optional extra message"
}
```

---

## Safety Features

- **Rate limiting**: 60-second cooldown per phone number (prevents spam)
- **Phone normalisation**: Handles Indian 10-digit numbers automatically
- **Phone masking**: Logs show masked numbers (e.g. `+91******1234`)
- **Graceful fallback**: Network failures don't crash the app
- **Duplicate prevention**: Cooldown timer shown in UI
- **Secure credentials**: API keys in `.env`, never in code

---

## Adding ASHA Worker Phone

In the app: **Profile → ASHA Worker Details → ASHA Phone**

The phone number is stored per profile and automatically included in all alerts.
