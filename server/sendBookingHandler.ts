import type { IncomingMessage, ServerResponse } from 'node:http';
import { Resend } from 'resend';

interface BookingPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  eventDate?: unknown;
  city?: unknown;
  venue?: unknown;
  budget?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot field
}

const BOOKING_RECIPIENT = 'hershemixes@gmail.com';
const BOOKING_SENDER = 'DJ Hershe Booking <onboarding@resend.dev>';
const EMAIL_REGEX = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,63}$/;
const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const ipBuckets = new Map<string, number[]>();

function sendJson(
  res: ServerResponse,
  statusCode: number,
  body: Record<string, unknown>,
) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanSingleLine(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\0]+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function cleanMultiLine(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0+/g, '').trim().slice(0, maxLength);
}

function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string, now: number): boolean {
  const timestamps = (ipBuckets.get(ip) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipBuckets.set(ip, timestamps);
  return false;
}

function isOriginAllowed(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function readJsonBody(req: IncomingMessage): Promise<BookingPayload> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(raw) as BookingPayload;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new Error('INVALID_JSON'));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', () => reject(new Error('READ_ERROR')));
  });
}

export async function handleSendBooking(
  req: IncomingMessage,
  res: ServerResponse,
  apiKeyOverride?: string,
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  if (!isOriginAllowed(req)) {
    sendJson(res, 403, { ok: false, error: 'Forbidden origin.' });
    return;
  }

  const contentType = req.headers['content-type'] || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    sendJson(res, 415, {
      ok: false,
      error: 'Content-Type must be application/json.',
    });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp, Date.now())) {
    sendJson(res, 429, {
      ok: false,
      error: 'Too many booking requests. Please wait a few minutes or email directly.',
    });
    return;
  }

  let body: BookingPayload;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err instanceof Error ? err.message : 'INVALID_JSON';
    if (code === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { ok: false, error: 'Inquiry payload is too large.' });
      return;
    }
    sendJson(res, 400, { ok: false, error: 'Invalid booking payload.' });
    return;
  }

  // Silently accept honeypot traps without sending email
  if (cleanSingleLine(body.website, 100)) {
    sendJson(res, 200, { ok: true });
    return;
  }

  const name = cleanSingleLine(body.name, 120);
  const email = cleanSingleLine(body.email, 254);
  const phone = cleanSingleLine(body.phone, 80);
  const eventDate = cleanSingleLine(body.eventDate, 80);
  const city = cleanSingleLine(body.city, 120);
  const venue = cleanSingleLine(body.venue, 160);
  const budget = cleanSingleLine(body.budget, 120);
  const message = cleanMultiLine(body.message, 4000);

  if (!name || !EMAIL_REGEX.test(email) || !message) {
    sendJson(res, 400, {
      ok: false,
      error: 'Please provide your name, a valid email address, and message.',
    });
    return;
  }

  const apiKey = (apiKeyOverride || process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    sendJson(res, 503, {
      ok: false,
      error:
        'Booking email service is not configured yet. Please email hershemixes@gmail.com directly.',
    });
    return;
  }

  const detailRows = [
    ['Name', name],
    ['Email', email],
    ['Phone / WhatsApp', phone || 'Not provided'],
    ['Event Date', eventDate || 'Not provided'],
    ['City / Country', city || 'Not provided'],
    ['Venue or Festival', venue || 'Not provided'],
    ['Budget & Currency', budget || 'Not provided'],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;font-weight:600;color:#111;width:180px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;color:#222;">${escapeHtml(value)}</td></tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:Helvetica,Arial,sans-serif;max-width:640px;margin:0 auto;color:#111;">
      <h2 style="margin:0 0 12px;font-size:20px;">New DJ Hershe Booking Inquiry</h2>
      <p style="margin:0 0 16px;color:#444;">Submitted via djhershe portfolio booking form.</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">
        ${detailRows}
      </table>
      <div style="padding:14px 16px;background:#f5f4ee;border-radius:6px;">
        <p style="margin:0 0 6px;font-weight:700;font-size:13px;text-transform:uppercase;">Message &amp; Musical Vibe</p>
        <p style="margin:0;white-space:pre-wrap;line-height:1.5;font-size:14px;">${escapeHtml(message)}</p>
      </div>
    </div>
  `;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: BOOKING_SENDER,
      to: BOOKING_RECIPIENT,
      replyTo: email,
      subject: `DJ Hershe Booking Inquiry — ${name}${eventDate ? ` (${eventDate})` : ''}`,
      html,
    });

    if (error) {
      sendJson(res, 502, {
        ok: false,
        error:
          'Unable to send your booking email right now. Please try emailing hershemixes@gmail.com directly.',
      });
      return;
    }

    sendJson(res, 200, { ok: true });
  } catch {
    sendJson(res, 502, {
      ok: false,
      error:
        'Unable to send your booking email right now. Please try emailing hershemixes@gmail.com directly.',
    });
  }
}
