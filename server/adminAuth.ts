import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getClientIp,
  isHttpsRequest,
  isOriginAllowed,
  parseCookies,
  readJsonBody,
  sendJson,
} from './httpUtils.js';

export interface AdminEnvConfig {
  adminUser?: string;
  adminPass?: string;
  sessionSecret?: string;
}

const SESSION_COOKIE_NAME = 'hershe_studio_session';
const SESSION_TTL_SECONDS = 12 * 60 * 60;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

const loginBuckets = new Map<string, number[]>();

function resolveCredentials(env?: AdminEnvConfig) {
  const adminUser = (env?.adminUser || process.env.ADMIN_USER || 'hershe')
    .trim()
    .toLowerCase();
  const adminPass = (env?.adminPass || process.env.ADMIN_PASS || '').trim();
  const sessionSecret = (
    env?.sessionSecret ||
    process.env.ADMIN_SESSION_SECRET ||
    ''
  ).trim();
  return { adminUser, adminPass, sessionSecret };
}

function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(payload: { sub: string; exp: number }, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const sig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(
  token: string,
  secret: string,
): { sub: string; exp: number } | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');

  if (!timingSafeEqualString(sig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as { sub?: unknown; exp?: unknown };
    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { sub: parsed.sub, exp: parsed.exp };
  } catch {
    return null;
  }
}

function isLoginRateLimited(ip: string, now: number): boolean {
  const attempts = (loginBuckets.get(ip) || []).filter(
    (t) => now - t < LOGIN_WINDOW_MS,
  );
  if (attempts.length >= LOGIN_MAX_ATTEMPTS) {
    loginBuckets.set(ip, attempts);
    return true;
  }
  attempts.push(now);
  loginBuckets.set(ip, attempts);
  return false;
}

function buildCookieHeader(
  value: string,
  maxAge: number,
  secure: boolean,
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function getAuthenticatedAdmin(
  req: IncomingMessage,
  env?: AdminEnvConfig,
): { user: string } | null {
  const { adminPass, sessionSecret } = resolveCredentials(env);
  if (!adminPass || !sessionSecret) return null;
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;
  const verified = verifyToken(rawToken, sessionSecret);
  if (!verified) return null;
  return { user: verified.sub };
}

export function requireAdminSession(
  req: IncomingMessage,
  res: ServerResponse,
  env?: AdminEnvConfig,
): { user: string } | null {
  const session = getAuthenticatedAdmin(req, env);
  if (!session) {
    sendJson(res, 401, {
      ok: false,
      error: 'Authentication required. Please log in again.',
    });
    return null;
  }
  return session;
}

export async function handleAdminAuth(
  req: IncomingMessage,
  res: ServerResponse,
  env?: AdminEnvConfig,
): Promise<void> {
  const { adminUser, adminPass, sessionSecret } = resolveCredentials(env);

  if (req.method === 'GET') {
    const session = getAuthenticatedAdmin(req, env);
    sendJson(res, 200, {
      ok: true,
      authenticated: Boolean(session),
      user: session?.user ?? null,
    });
    return;
  }

  if (!isOriginAllowed(req)) {
    sendJson(res, 403, { ok: false, error: 'Forbidden origin.' });
    return;
  }

  if (req.method === 'DELETE') {
    res.setHeader(
      'Set-Cookie',
      buildCookieHeader('', 0, isHttpsRequest(req)),
    );
    sendJson(res, 200, { ok: true, authenticated: false });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, DELETE');
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  if (!adminPass || !sessionSecret) {
    sendJson(res, 503, {
      ok: false,
      error:
        'Admin credentials are not configured on this server (ADMIN_PASS / ADMIN_SESSION_SECRET).',
    });
    return;
  }

  const clientIp = getClientIp(req);
  if (isLoginRateLimited(clientIp, Date.now())) {
    sendJson(res, 429, {
      ok: false,
      error: 'Too many login attempts. Please wait a few minutes.',
    });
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

  let body: { username?: unknown; password?: unknown };
  try {
    body = await readJsonBody(req, 16 * 1024);
  } catch {
    sendJson(res, 400, { ok: false, error: 'Invalid login payload.' });
    return;
  }

  const submittedUser =
    typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const submittedPass =
    typeof body.password === 'string' ? body.password : '';

  const userMatches =
    timingSafeEqualString(submittedUser, adminUser) ||
    timingSafeEqualString(submittedUser, 'hershemixes@gmail.com');
  const passMatches = timingSafeEqualString(submittedPass, adminPass);

  if (!userMatches || !passMatches) {
    sendJson(res, 401, {
      ok: false,
      error: 'Incorrect username or password.',
    });
    return;
  }

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const token = signToken({ sub: adminUser, exp }, sessionSecret);

  res.setHeader(
    'Set-Cookie',
    buildCookieHeader(token, SESSION_TTL_SECONDS, isHttpsRequest(req)),
  );
  sendJson(res, 200, { ok: true, authenticated: true, user: adminUser });
}
