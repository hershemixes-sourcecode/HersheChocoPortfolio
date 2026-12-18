import fs from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { requireAdminSession, type AdminEnvConfig } from './adminAuth.js';
import {
  isOriginAllowed,
  readJsonBody,
  readRawBody,
  sendJson,
} from './httpUtils.js';

export interface AdminUploadEnvConfig extends AdminEnvConfig {
  blobReadWriteToken?: string;
}

const IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALL_ALLOWED_TYPES = new Set([...IMAGE_TYPES, ...VIDEO_TYPES]);
const MAX_LOCAL_UPLOAD_BYTES = 100 * 1024 * 1024;
const MAX_BLOB_UPLOAD_BYTES = 150 * 1024 * 1024;

const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'public/uploads');

function sanitizeFilename(raw: string): string {
  const base = path.basename(raw || 'upload').toLowerCase();
  const safe = base.replace(/[^a-z0-9._-]/g, '-').replace(/-+/g, '-');
  return safe || `media-${Date.now()}`;
}

export async function handleAdminUpload(
  req: IncomingMessage,
  res: ServerResponse,
  env?: AdminUploadEnvConfig,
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

  if (!requireAdminSession(req, res, env)) {
    return;
  }

  const blobToken = (
    env?.blobReadWriteToken ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    ''
  ).trim();
  const contentType = (req.headers['content-type'] || '').toLowerCase();

  // Mode 1: Issue a constrained Vercel Blob client upload token
  if (contentType.includes('application/json')) {
    let body: { filename?: unknown; kind?: unknown; folder?: unknown };
    try {
      body = await readJsonBody(req, 16 * 1024);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid token request payload.' });
      return;
    }

    if (!blobToken) {
      sendJson(res, 200, { ok: true, mode: 'local-required' });
      return;
    }

    const safeName = sanitizeFilename(
      typeof body.filename === 'string' ? body.filename : 'upload.bin',
    );
    const kind = body.kind === 'video' ? 'video' : 'image';
    const folder =
      typeof body.folder === 'string' &&
      /^[a-z0-9-]+$/.test(body.folder.trim())
        ? body.folder.trim()
        : 'media';

    const pathname = `${folder}/${safeName}`;
    try {
      const clientToken = await generateClientTokenFromReadWriteToken({
        token: blobToken,
        pathname,
        allowedContentTypes: kind === 'video' ? VIDEO_TYPES : IMAGE_TYPES,
        maximumSizeInBytes: MAX_BLOB_UPLOAD_BYTES,
        addRandomSuffix: true,
        validUntil: Date.now() + 10 * 60 * 1000,
      });
      sendJson(res, 200, {
        ok: true,
        mode: 'blob',
        clientToken,
        pathname,
      });
    } catch {
      sendJson(res, 500, {
        ok: false,
        error: 'Unable to issue Vercel Blob upload token.',
      });
    }
    return;
  }

  // Mode 2: Direct local binary upload fallback for local development
  if (blobToken) {
    sendJson(res, 400, {
      ok: false,
      error: 'Direct binary upload is disabled when Vercel Blob is configured.',
    });
    return;
  }

  const mimeBase = contentType.split(';')[0]?.trim() || '';
  if (!ALL_ALLOWED_TYPES.has(mimeBase)) {
    sendJson(res, 415, {
      ok: false,
      error:
        'Unsupported file type. Upload JPG, PNG, WebP, GIF, AVIF, MP4, WebM, or MOV.',
    });
    return;
  }

  const rawNameHeader = req.headers['x-upload-filename'];
  const rawName = Array.isArray(rawNameHeader)
    ? rawNameHeader[0] || 'media'
    : rawNameHeader || 'media';
  const safeName = sanitizeFilename(decodeURIComponent(rawName));
  const finalName = `${Date.now()}-${safeName}`;

  try {
    const buf = await readRawBody(req, MAX_LOCAL_UPLOAD_BYTES);
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, finalName), buf);
    sendJson(res, 200, {
      ok: true,
      mode: 'local',
      url: `/uploads/${finalName}`,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'UPLOAD_ERROR';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { ok: false, error: 'File exceeds 100 MB limit.' });
      return;
    }
    sendJson(res, 500, { ok: false, error: 'Unable to save uploaded file.' });
  }
}
