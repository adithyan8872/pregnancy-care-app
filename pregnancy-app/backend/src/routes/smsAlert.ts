import { Request, Response, Router } from 'express';
import { store } from '../models/store';
import {
  sendSms,
  sendBulkAlerts,
  normalisePhone,
  isTwilioConfigured,
  AlertType,
} from '../services/smsService';

const router = Router();

// ── In-memory alert log (per profile) ────────────────────────────────────────
interface AlertLog {
  id: string;
  profileId: string;
  alertType: AlertType;
  recipients: string[];
  sentAt: string;
  results: { phone: string; success: boolean; error?: string }[];
}
const alertLogs = new Map<string, AlertLog[]>();

// ── POST /api/sms-alert/send ──────────────────────────────────────────────────
// Sends SMS to ASHA worker + all emergency contacts for a profile
router.post('/send', async (req: Request, res: Response): Promise<void> => {
  try {
    const { profileId, alertType = 'emergency', extraInfo } = req.body as {
      profileId: string;
      alertType?: AlertType;
      extraInfo?: string;
    };

    if (!profileId) {
      res.status(400).json({ error: 'profileId is required' });
      return;
    }

    // Load profile
    const profile = store.profiles.get(profileId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }

    // Build recipient list
    const recipients: { phone: string; name: string }[] = [];

    // 1. ASHA worker (from profile)
    if (profile.ashaPhone) {
      recipients.push({ phone: profile.ashaPhone, name: profile.ashaName || 'ASHA Worker' });
    }

    // 2. Emergency contacts
    const contacts = store.emergency.get(profileId) || [];
    contacts.forEach(c => {
      if (c.phone) recipients.push({ phone: c.phone, name: c.name });
    });

    if (recipients.length === 0) {
      res.status(400).json({
        error: 'No recipients found. Add ASHA worker phone or emergency contacts first.',
      });
      return;
    }

    // Build location string if available
    const { latitude, longitude } = req.body as { latitude?: number; longitude?: number };
    let location: string | undefined;
    if (latitude && longitude) {
      location = `https://maps.google.com/?q=${latitude},${longitude}`;
    }

    // Send bulk SMS
    const results = await sendBulkAlerts(
      recipients,
      profile.name,
      alertType,
      location,
      extraInfo,
    );

    // Log the alert
    const log: AlertLog = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      alertType,
      recipients: recipients.map(r => r.phone),
      sentAt: new Date().toISOString(),
      results: results.map(r => ({
        phone: r.phone,
        success: r.result.success,
        error: r.result.error,
      })),
    };
    const existing = alertLogs.get(profileId) || [];
    alertLogs.set(profileId, [log, ...existing].slice(0, 50)); // keep last 50

    const successCount = results.filter(r => r.result.success).length;
    const devMode = !isTwilioConfigured();

    res.status(201).json({
      success: true,
      devMode,
      alertId: log.id,
      recipientsNotified: successCount,
      totalRecipients: recipients.length,
      results: results.map(r => ({
        phone: r.phone.replace(/(\+\d{2})\d{6}(\d{4})/, '$1******$2'), // mask middle digits
        success: r.result.success,
        rateLimited: r.result.rateLimited,
        error: r.result.error,
      })),
    });
  } catch (err: any) {
    console.error('[smsAlert] Error:', err);
    res.status(500).json({ error: 'Failed to send alert' });
  }
});

// ── POST /api/sms-alert/send-custom ──────────────────────────────────────────
// Send to a specific phone number (manual override)
router.post('/send-custom', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, patientName, alertType = 'emergency', location, extraInfo } = req.body as {
      phone: string;
      patientName: string;
      alertType?: AlertType;
      location?: string;
      extraInfo?: string;
    };

    if (!phone || !patientName) {
      res.status(400).json({ error: 'phone and patientName are required' });
      return;
    }

    const normalised = normalisePhone(phone);
    if (!normalised) {
      res.status(400).json({ error: 'Invalid phone number format' });
      return;
    }

    const result = await sendSms({ to: phone, patientName, alertType, location, extraInfo });
    const devMode = !isTwilioConfigured();

    res.status(result.success ? 201 : 400).json({ ...result, devMode });
  } catch (err: any) {
    console.error('[smsAlert] Error:', err);
    res.status(500).json({ error: 'Failed to send alert' });
  }
});

// ── GET /api/sms-alert/logs/:profileId ───────────────────────────────────────
router.get('/logs/:profileId', (req: Request, res: Response): void => {
  const logs = alertLogs.get(req.params.profileId as string) || [];
  res.json(logs);
});

// ── GET /api/sms-alert/status ─────────────────────────────────────────────────
// Returns whether Twilio is configured (for frontend to show correct UI)
router.get('/status', (_req: Request, res: Response): void => {
  res.json({ configured: isTwilioConfigured(), devMode: !isTwilioConfigured() });
});

export default router;
