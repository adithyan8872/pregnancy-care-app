import twilio from 'twilio';

// ── Config ────────────────────────────────────────────────────────────────────
const ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || '';
const AUTH_TOKEN  = process.env.TWILIO_AUTH_TOKEN  || '';
const FROM_NUMBER = process.env.TWILIO_PHONE_NUMBER || '';

// Rate-limit map: phone → last sent timestamp (ms)
const lastSentAt = new Map<string, number>();
const RATE_LIMIT_MS = parseInt(process.env.ALERT_RATE_LIMIT_SECONDS || '60') * 1000;

export type AlertType = 'emergency' | 'reminder' | 'risk';

export interface SmsPayload {
  to: string;
  patientName: string;
  alertType: AlertType;
  location?: string;
  extraInfo?: string;
}

export interface SmsResult {
  success: boolean;
  sid?: string;
  error?: string;
  rateLimited?: boolean;
}

// ── Phone normaliser ──────────────────────────────────────────────────────────
export function normalisePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  // Indian numbers: 10 digits → prepend +91
  if (digits.length === 10) return `+91${digits}`;
  // Already has country code
  if (digits.length > 10) return `+${digits}`;
  return '';
}

// ── Message builder ───────────────────────────────────────────────────────────
function buildMessage(payload: SmsPayload): string {
  const { patientName, alertType, location, extraInfo } = payload;
  const time = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  if (alertType === 'emergency') {
    return [
      '🚨 EMERGENCY ALERT — MamaCare',
      `Patient: ${patientName}`,
      location ? `Location: ${location}` : '',
      'Status: Immediate assistance required.',
      extraInfo ? extraInfo : '',
      `Time: ${time}`,
      'Please respond immediately.',
    ].filter(Boolean).join('\n');
  }

  if (alertType === 'risk') {
    return [
      '⚠️ HEALTH RISK ALERT — MamaCare',
      `Patient: ${patientName}`,
      extraInfo ? `Details: ${extraInfo}` : '',
      `Time: ${time}`,
      'Please follow up with the patient.',
    ].filter(Boolean).join('\n');
  }

  // reminder
  return [
    '📅 REMINDER — MamaCare',
    `Patient: ${patientName}`,
    extraInfo ? extraInfo : 'Scheduled checkup reminder.',
    `Time: ${time}`,
  ].filter(Boolean).join('\n');
}

// ── isTwilioConfigured ────────────────────────────────────────────────────────
export function isTwilioConfigured(): boolean {
  return !!(
    ACCOUNT_SID &&
    ACCOUNT_SID !== 'your_twilio_account_sid_here' &&
    AUTH_TOKEN &&
    AUTH_TOKEN !== 'your_twilio_auth_token_here' &&
    FROM_NUMBER
  );
}

// ── sendSms ───────────────────────────────────────────────────────────────────
export async function sendSms(payload: SmsPayload): Promise<SmsResult> {
  const phone = normalisePhone(payload.to);

  if (!phone) {
    return { success: false, error: 'Invalid phone number' };
  }

  // Rate limiting
  const now = Date.now();
  const last = lastSentAt.get(phone) || 0;
  if (now - last < RATE_LIMIT_MS) {
    const waitSec = Math.ceil((RATE_LIMIT_MS - (now - last)) / 1000);
    return { success: false, rateLimited: true, error: `Rate limited. Try again in ${waitSec}s.` };
  }

  const body = buildMessage(payload);

  // If Twilio not configured → log and return simulated success (dev mode)
  if (!isTwilioConfigured()) {
    console.log('[SMS-DEV] Would send to', phone);
    console.log('[SMS-DEV]', body);
    lastSentAt.set(phone, now);
    return { success: true, sid: 'DEV_MODE_NO_SID' };
  }

  try {
    const client = twilio(ACCOUNT_SID, AUTH_TOKEN);
    const msg = await client.messages.create({ body, from: FROM_NUMBER, to: phone });
    lastSentAt.set(phone, now);
    console.log(`[SMS] Sent to ${phone} — SID: ${msg.sid}`);
    return { success: true, sid: msg.sid };
  } catch (err: any) {
    console.error('[SMS] Error:', err.message);
    return { success: false, error: err.message || 'SMS delivery failed' };
  }
}

// ── sendBulkAlerts ────────────────────────────────────────────────────────────
export async function sendBulkAlerts(
  recipients: { phone: string; name: string }[],
  patientName: string,
  alertType: AlertType,
  location?: string,
  extraInfo?: string,
): Promise<{ phone: string; result: SmsResult }[]> {
  const results = await Promise.allSettled(
    recipients.map(r =>
      sendSms({ to: r.phone, patientName, alertType, location, extraInfo }),
    ),
  );

  return recipients.map((r, i) => ({
    phone: r.phone,
    result: results[i].status === 'fulfilled'
      ? results[i].value
      : { success: false, error: 'Unexpected error' },
  }));
}
